import os
import json
import asyncio
import psycopg2
from anthropic import Anthropic, APIError
from dotenv import load_dotenv
from typing import List, Dict, Any, Optional
from anthropic.types import Message
import tiktoken

# Custom Exceptions for error propagation
class AnthropicAPIError(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail

class UnknownAnthropicCallError(Exception):
    def __init__(self, detail: str):
        self.detail = detail

load_dotenv()

# Configuración del cerebro 4.5
MODELO = "claude-sonnet-4-5" # ID confirmado para tu entorno 2026
client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
MAX_OUTPUT_TOKENS = 900
MAX_OUTPUT_CHARS = 4200
CONTINUATION_NOTE = "\n\nSi quieres, te amplío por partes en el siguiente mensaje."

# Costes aproximados por millón de tokens (configurables por entorno)
INPUT_COST_PER_MILLION = float(os.getenv("ANTHROPIC_INPUT_COST_PER_MILLION", "3.0"))
OUTPUT_COST_PER_MILLION = float(os.getenv("ANTHROPIC_OUTPUT_COST_PER_MILLION", "15.0"))

def count_tokens(text: str) -> int:
    """
    Count the number of tokens in a given text using tiktoken.
    """
    try:
        # Use the appropriate tokenizer for Claude
        encoding = tiktoken.encoding_for_model("gpt-4")  # Using gpt-4 encoding as approximation
        tokens = encoding.encode(text)
        return len(tokens)
    except Exception:
        # Fallback: estimate tokens as characters/4
        return len(text) // 4


class ChatMemoryManager:
    """
    Manages chat history with sliding window to prevent excessive token usage.
    """
    def __init__(self, max_messages: int = 10):
        self.max_messages = max_messages
        self.messages = []

    def add_message(self, role: str, content: str):
        """Add a message to the chat history."""
        self.messages.append({"role": role, "content": content})

        # Maintain sliding window - keep only the most recent messages
        if len(self.messages) > self.max_messages:
            # Keep the system message if it's the first one, otherwise remove oldest
            if self.messages[0]["role"] == "system":
                # Keep system message and remove oldest user/assistant messages
                self.messages = [self.messages[0]] + self.messages[-(self.max_messages-1):]
            else:
                # Remove oldest messages to maintain window size
                self.messages = self.messages[-self.max_messages:]

    def get_recent_messages(self) -> List[Dict[str, str]]:
        """Get the most recent messages within the sliding window."""
        return self.messages.copy()

    def clear_history(self):
        """Clear all chat history."""
        self.messages = []


def _build_context(results: List[Dict[str, Any]]) -> str:
    """Construye el contexto formateado a partir de los resultados de búsqueda."""
    return "\n\n".join([
        f"--- FUENTE: {b.get('source')} ({b.get('section')}) ---\n{b.get('content')}\nDatos JSON: {b.get('json_data')}"
        for b in results
    ])


def _prepare_messages(recent_messages: List[Dict[str, str]], default_system: str):
    """Separa el system prompt de los mensajes de usuario/assistant."""
    messages_to_send = []
    system_msg = default_system
    for msg in recent_messages:
        if msg["role"] == "system":
            system_msg = msg["content"]
        else:
            messages_to_send.append(msg)
    return system_msg, messages_to_send


def _count_history_tokens(chat_history: Optional[List[Dict[str, str]]]) -> int:
    """Cuenta tokens del historial de chat."""
    if not chat_history:
        return 0
    return sum(count_tokens(msg["content"]) for msg in chat_history)


def _build_system_prompt() -> str:
    """Prompt de sistema orientado a respuestas concisas, útiles y seguras."""
    return """Eres el motor experto de HackeAI.
Responde de forma clara, concreta, accionable y breve.

Reglas de estilo:
1) Empieza con un resumen corto (1-2 frases).
2) Continúa con 3 a 6 bullets como máximo.
3) Cierra con una frase breve de siguiente paso.
4) Evita repetición, relleno y rodeos.

Reglas de contenido:
- Usa exclusivamente la información de los bloques proporcionados.
- No inventes datos ni afirmaciones no soportadas por el contexto.
- No cites fuentes, enlaces ni bibliografía dentro del texto de respuesta.
- Si falta información clave del usuario, formula 1-2 preguntas concretas en lugar de asumir.

Consultas sensibles (p. ej. ciclos hormonales):
- Responde con precisión y seguridad, sin convertir la respuesta en una guía hiper-detallada paso a paso.
- Prioriza datos concisos y útiles en formato breve.

Mantén tono profesional, técnico y natural, sin moralizar."""


def _build_user_prompt(user_query: str, formatted_context: str) -> str:
    """Prompt de usuario con instrucciones de formato breve."""
    return f"""CONTEXTO TÉCNICO DE LA BASE DE DATOS:
{formatted_context}

PREGUNTA DEL USUARIO:
{user_query}

INSTRUCCIÓN:
- Responde en formato breve y útil (resumen + bullets + cierre).
- Máxima densidad informativa con mínima longitud.
- No añadas citas, links ni listado de fuentes en el cuerpo del texto.
- Si no hay suficiente contexto para una recomendación precisa, indica límite y pide 1-2 datos concretos."""


def build_usage_metrics(
    user_query: str,
    results: List[Dict[str, Any]],
    assistant_response: str,
    chat_history: Optional[List[Dict[str, str]]] = None,
) -> Dict[str, Any]:
    """Calcula métricas estimadas de tokens y coste para observabilidad de consumo."""
    formatted_context = _build_context(results)
    system_prompt = _build_system_prompt()
    prompt = _build_user_prompt(user_query, formatted_context)

    prompt_tokens = count_tokens(system_prompt) + count_tokens(prompt) + _count_history_tokens(chat_history)
    completion_tokens = count_tokens(assistant_response)
    total_tokens = prompt_tokens + completion_tokens

    estimated_cost_usd = (
        (prompt_tokens / 1_000_000) * INPUT_COST_PER_MILLION
        + (completion_tokens / 1_000_000) * OUTPUT_COST_PER_MILLION
    )

    return {
        "model": MODELO,
        "prompt_tokens": prompt_tokens,
        "completion_tokens": completion_tokens,
        "total_tokens": total_tokens,
        "estimated_cost_usd": round(estimated_cost_usd, 6),
    }


def generate_answer_stream(
    user_query: str,
    results: List[Dict[str, Any]],
    chat_history: Optional[List[Dict[str, str]]] = None
):
    """
    Agente de Exposición (Síncrono): Sintetiza la respuesta de la IA en streaming
    basada en los resultados del buscador híbrido.
    """
    memory_manager = ChatMemoryManager(max_messages=10)

    if chat_history:
        for msg in chat_history:
            memory_manager.add_message(msg["role"], msg["content"])

    formatted_context = _build_context(results)

    if not formatted_context.strip():
        yield "Lo siento, no he encontrado información relevante en la base de datos para responder a tu pregunta."
        return

    system_prompt = _build_system_prompt()
    prompt = _build_user_prompt(user_query, formatted_context)

    print("HackeAI pensando (Analizando fuentes cruzadas)...")

    input_tokens = count_tokens(system_prompt) + count_tokens(prompt) + _count_history_tokens(chat_history)
    memory_manager.add_message("user", prompt)

    try:
        system_msg, messages_to_send = _prepare_messages(
            memory_manager.get_recent_messages(), system_prompt
        )

        with client.messages.stream(
            model=MODELO,
            max_tokens=MAX_OUTPUT_TOKENS,
            temperature=0,
            system=system_msg,
            messages=messages_to_send
        ) as stream:
            full_response = ""
            output_truncated = False
            for text in stream.text_stream:
                if text:
                    remaining = MAX_OUTPUT_CHARS - len(full_response)
                    if remaining <= 0:
                        output_truncated = True
                        break

                    chunk_to_send = text[:remaining]
                    if chunk_to_send:
                        full_response += chunk_to_send
                        yield chunk_to_send

                    if len(text) > remaining:
                        output_truncated = True
                        break

            if output_truncated:
                full_response += CONTINUATION_NOTE
                yield CONTINUATION_NOTE

            output_tokens = count_tokens(full_response)
            print(f"Gasto estimado: {input_tokens + output_tokens} tokens (Input: {input_tokens}, Output: {output_tokens})")

    except APIError as e:
        print(f"ERROR Anthropic API (Status: {e.status_code}): {e}")
        raise AnthropicAPIError(status_code=e.status_code, detail=f"Error en la conexión con la IA: {e.status_code}. Es posible que la clave o el saldo sean insuficientes.")
    except Exception as e:
        print(f"ERROR Desconocido en Anthropic Call: {e}")
        raise UnknownAnthropicCallError(detail="Error inesperado al generar la respuesta.")

def generate_answer(
    user_query: str,
    results: List[Dict[str, Any]],
    chat_history: Optional[List[Dict[str, str]]] = None
) -> str:
    """
    Agente de Exposición (Síncrono): Sintetiza la respuesta de la IA
    basada en los resultados del buscador híbrido.
    """
    # Collect the streaming response into a single string
    response_parts = []
    for text in generate_answer_stream(user_query, results, chat_history=chat_history):
        response_parts.append(text)

    final_answer = "".join(response_parts)

    # Debug Print for the user
    print(f"DEBUG MCP/EXPERT_QUERY.PY: AI Final Answer (first 500 chars):\n{final_answer[:500]}...")

    return final_answer

if __name__ == "__main__":
    # EL BLOQUE __main__ se ha simplificado ya que depende de una función asíncrona.
    # Para probar, se necesitaría un bucle de eventos.
    print("El módulo expert_query.py ahora requiere ser ejecutado asíncronamente (e.g., a través de main.py).")