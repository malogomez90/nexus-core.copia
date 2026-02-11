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


def generate_answer_stream(
    user_query: str,
    results: List[Dict[str, Any]],
    chat_history: Optional[List[Dict[str, str]]] = None
):
    """
    Agente de Exposición (Síncrono): Sintetiza la respuesta de la IA en streaming
    basada en los resultados del buscador híbrido.
    """
    # Initialize chat memory manager with sliding window
    memory_manager = ChatMemoryManager(max_messages=10)

    # Add previous chat history if provided (within sliding window)
    if chat_history:
        for msg in chat_history:
            memory_manager.add_message(msg["role"], msg["content"])

    # 1. Construir el contexto a partir de los resultados (results: [title, section, content, json_data])
    formatted_context = "\n\n".join([
        f"--- FUENTE: {b.get('source')} ({b.get('section')}) ---\n{b.get('content')}\nDatos JSON: {b.get('json_data')}"
        for b in results
    ])

    if not formatted_context.strip():
        yield "Lo siento, no he encontrado información relevante en la base de datos para responder a tu pregunta."
        return

    # 2. Prompts de Claude
    system_prompt = """Eres el motor de exposición de HackeAI.
    Tu objetivo es responder de forma TÉCNICA, EXTENSA y NATURAL.
    Usa exclusivamente la información de los bloques proporcionados.
    Si hay datos de farmacología y nutrición, CRÚZALOS fisiológicamente.
    Mantén un tono profesional, médico y objetivo. No des sermones morales."""

    prompt = f"""CONTEXTO TÉCNICO DE LA BASE DE DATOS:
    {formatted_context}

    PREGUNTA DEL USUARIO:
    {user_query}

    INSTRUCCIÓN: Genera una exposición detallada integrando los protocolos.
    IMPORTANTE: La respuesta debe ser SOLO texto generado por la IA, sin añadir links de forma artificial, ya que el frontend mostrará las fuentes automáticamente."""

    print("HackeAI pensando (Analizando fuentes cruzadas)...") # Emoji removed for Windows compatibility

    # Calculate token usage
    input_tokens = count_tokens(system_prompt) + count_tokens(prompt)

    # Add token count for chat history if present
    if chat_history:
        for msg in chat_history:
            input_tokens += count_tokens(msg["content"])

    # Add the current user query to memory
    memory_manager.add_message("user", prompt)

    # 3. Llamada a la API con streaming
    try:
        # Create a streaming message request with sliding window context
        recent_messages = memory_manager.get_recent_messages()

        # If we don't have a system message in recent messages, add it separately
        messages_to_send = []
        system_msg = None

        for msg in recent_messages:
            if msg["role"] == "system":
                system_msg = msg["content"]
            else:
                messages_to_send.append(msg)

        # If no system message in recent messages, use the default one
        if system_msg is None:
            system_msg = system_prompt

        with client.messages.stream(
            model=MODELO,
            max_tokens=4000,  # Set to 4000 as requested
            temperature=0,
            system=system_msg,
            messages=messages_to_send
        ) as stream:
            full_response = ""
            for text in stream.text_stream:
                if text:
                    full_response += text
                    yield text

            # Count output tokens after receiving the full response
            output_tokens = count_tokens(full_response)
            total_tokens = input_tokens + output_tokens

            print(f"Gasto estimado: {total_tokens} tokens (Input: {input_tokens}, Output: {output_tokens})")

    except APIError as e:
        error_message = f"ERROR Anthropic API (Status: {e.status_code}): Fallo en la clave o saldo. {e}"
        print(error_message)
        # Raise a specific exception to be caught in mcp/main.py for proper status code handling
        raise AnthropicAPIError(status_code=e.status_code, detail=f"Error en la conexión con la IA: {e.status_code}. Es posible que la clave o el saldo sean insuficientes.")
    except Exception as e:
        error_message = f"ERROR Desconocido en Anthropic Call: {e}"
        print(error_message)
        raise UnknownAnthropicCallError(detail="Error inesperado al generar la respuesta.")

def generate_answer(user_query: str, results: List[Dict[str, Any]]) -> str:
    """
    Agente de Exposición (Síncrono): Sintetiza la respuesta de la IA
    basada en los resultados del buscador híbrido.
    """
    # Collect the streaming response into a single string
    response_parts = []
    for text in generate_answer_stream(user_query, results):
        response_parts.append(text)

    final_answer = "".join(response_parts)

    # Debug Print for the user
    print(f"DEBUG MCP/EXPERT_QUERY.PY: AI Final Answer (first 500 chars):\n{final_answer[:500]}...")

    return final_answer

if __name__ == "__main__":
    # EL BLOQUE __main__ se ha simplificado ya que depende de una función asíncrona.
    # Para probar, se necesitaría un bucle de eventos.
    print("El módulo expert_query.py ahora requiere ser ejecutado asíncronamente (e.g., a través de main.py).")