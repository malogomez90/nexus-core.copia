import os
import json
from fastapi import FastAPI, HTTPException, Depends, Request, status
from fastapi.responses import StreamingResponse
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, field_validator, Field
from typing import List, Literal
from psycopg2.extras import RealDictCursor, Json

from db import get_conn
from auth_utils import verify_password, get_password_hash, create_access_token, get_current_user
from search_service import search_service
from expert_query import generate_answer, generate_answer_stream, AnthropicAPIError, UnknownAnthropicCallError
from rate_limit import check_rate_limit
from stripe_payments import create_checkout_session, create_portal_session, handle_webhook

app = FastAPI(title="Culturismo Coach API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",                    # Para cuando pruebas en tu PC
        "https://nexus-core-kappa.vercel.app",      # 👈 TU WEB EN VERCEL
        "https://nexus-projects-7161aa41.vercel.app" # Tu otra URL de Vercel (por si acaso)
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ==========================================

# Modelos de datos
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str

    @field_validator('password')
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError('La contraseña debe tener al menos 6 caracteres')
        if len(v) > 128:
            raise ValueError('La contraseña es demasiado larga')
        return v

    @field_validator('full_name')
    @classmethod
    def name_length(cls, v: str) -> str:
        v = v.strip()
        if not v or len(v) < 2:
            raise ValueError('El nombre debe tener al menos 2 caracteres')
        if len(v) > 100:
            raise ValueError('El nombre es demasiado largo')
        return v

class ChatHistoryMessage(BaseModel):
    role: Literal['user', 'assistant']
    content: str

    @field_validator('content')
    @classmethod
    def content_valid(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('El contenido del historial no puede estar vacío')
        if len(v) > 4000:
            raise ValueError('El contenido del historial es demasiado largo (máx. 4000 caracteres)')
        return v


class QueryRequest(BaseModel):
    query: str
    chat_history: List[ChatHistoryMessage] = Field(default_factory=list)

    @field_validator('query')
    @classmethod
    def query_valid(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('La consulta no puede estar vacía')
        if len(v) > 2000:
            raise ValueError('La consulta es demasiado larga (máx. 2000 caracteres)')
        return v


class ChatHistoryResponse(BaseModel):
    chat_history: List[ChatHistoryMessage]


def _save_chat_history(user_id: str, chat_history: List[dict]):
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO user_chat_history (user_id, messages)
            VALUES (%s, %s)
            ON CONFLICT (user_id)
            DO UPDATE SET messages = EXCLUDED.messages, updated_at = NOW()
            """,
            (user_id, Json(chat_history)),
        )
    finally:
        conn.close()


def _load_chat_history(user_id: str) -> List[dict]:
    conn = get_conn()
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT messages FROM user_chat_history WHERE user_id = %s", (user_id,))
        row = cur.fetchone()
        return row["messages"] if row and isinstance(row.get("messages"), list) else []
    finally:
        conn.close()


def _clear_chat_history(user_id: str):
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM user_chat_history WHERE user_id = %s", (user_id,))
    finally:
        conn.close()


@app.on_event("startup")
def ensure_user_chat_history_table():
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS user_chat_history (
                user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
                messages JSONB NOT NULL DEFAULT '[]'::jsonb,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
    finally:
        conn.close()


# ================= ENDPOINTS =================

@app.get("/")
def home():
    return {"status": "online", "system": "Culturismo Coach API"}


@app.get("/chat/history", response_model=ChatHistoryResponse)
def get_chat_history(current_user: dict = Depends(get_current_user)):
    return {"chat_history": _load_chat_history(current_user['id'])}


@app.delete("/chat/history")
def delete_chat_history(current_user: dict = Depends(get_current_user)):
    _clear_chat_history(current_user['id'])
    return {"ok": True}

@app.post("/register", status_code=201)
def register(user: UserRegister):
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id FROM users WHERE email = %s", (user.email,))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Email ya registrado")
        hashed_pass = get_password_hash(user.password)
        cur.execute(
            "INSERT INTO users (email, password_hash, full_name, credits) VALUES (%s, %s, %s, 3) RETURNING id",
            (user.email, hashed_pass, user.full_name),
        )
        new_id = cur.fetchone()[0]
        return {"msg": "Usuario creado", "user_id": new_id}
    finally:
        conn.close()

@app.post("/token")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    conn = get_conn()
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("SELECT * FROM users WHERE email = %s", (form_data.username,))
        user = cur.fetchone()
    finally:
        conn.close()
    if not user or not verify_password(form_data.password, user['password_hash']):
        raise HTTPException(status_code=400, detail="Datos incorrectos")
    access_token = create_access_token(data={"sub": user['email']})
    return {"access_token": access_token, "token_type": "bearer"}

# 3. Ver mi perfil (CORREGIDO PARA EL FRONTEND)
@app.get("/users/me")
def read_users_me(current_user: dict = Depends(get_current_user)): # Ahora importado de mcp/auth_utils.py
    return {
        "email": current_user['email'],
        "full_name": current_user['full_name'],           # Estandarizamos a full_name
        "credits_remaining": current_user['credits'], # Estandarizamos a credits_remaining
        "subscription_tier": current_user['subscription_tier'] # Estandarizamos a subscription_tier (antes 'plan')
    }

# 4. Buscar (Gasta créditos)
@app.post("/search")
async def search_knowledge(request: QueryRequest, current_user: dict = Depends(get_current_user)):
    if current_user['credits'] < 1:
        raise HTTPException(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="Sin créditos. Recarga tu cuenta.")

    check_rate_limit(current_user)

    # Deducción atómica de crédito ANTES de ejecutar la búsqueda (previene race conditions)
    conn = get_conn()
    conn.autocommit = False
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(
            "UPDATE users SET credits = credits - 1 WHERE id = %s AND credits > 0 RETURNING credits",
            (current_user['id'],),
        )
        row = cur.fetchone()
        if not row:
            conn.rollback()
            raise HTTPException(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="Sin créditos. Recarga tu cuenta.")
        new_credits = row['credits']
        cur.execute("INSERT INTO usage_logs (user_id, query_text) VALUES (%s, %s)", (current_user['id'], request.query))
        conn.commit()
    except HTTPException:
        raise
    except Exception:
        conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error al procesar créditos.")
    finally:
        conn.close()

    results = []
    answer = ""
    try:
        results = await search_service.hybrid_search(request.query)
        chat_history = [{"role": msg.role, "content": msg.content} for msg in request.chat_history]
        answer = generate_answer(request.query, results, chat_history=chat_history)
        _save_chat_history(
            current_user['id'],
            chat_history + [
                {"role": "user", "content": request.query},
                {"role": "assistant", "content": answer},
            ]
        )
    except (AnthropicAPIError, UnknownAnthropicCallError) as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error de conexión con la IA.")
    except Exception:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Error en el motor de IA o búsqueda. Inténtalo de nuevo.")

    return {"answer": answer, "results": results, "credits_remaining": new_credits}

# 5. Buscar con streaming (Gasta créditos) - Streaming endpoint
@app.post("/search-stream")
async def search_knowledge_stream(request: QueryRequest, current_user: dict = Depends(get_current_user)):
    if current_user['credits'] < 1:
        raise HTTPException(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="Sin créditos. Recarga tu cuenta.")

    check_rate_limit(current_user)

    # Deducción atómica ANTES del streaming
    conn = get_conn()
    conn.autocommit = False
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute(
            "UPDATE users SET credits = credits - 1 WHERE id = %s AND credits > 0 RETURNING credits",
            (current_user['id'],),
        )
        row = cur.fetchone()
        if not row:
            conn.rollback()
            raise HTTPException(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="Sin créditos. Recarga tu cuenta.")
        new_credits = row['credits']
        cur.execute("INSERT INTO usage_logs (user_id, query_text) VALUES (%s, %s)", (current_user['id'], request.query))
        conn.commit()
    except HTTPException:
        raise
    except Exception:
        conn.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error al procesar créditos.")
    finally:
        conn.close()

    async def event_generator():
        try:
            results = await search_service.hybrid_search(request.query)
            chat_history = [{"role": msg.role, "content": msg.content} for msg in request.chat_history]
            assistant_response = ""
            for text_chunk in generate_answer_stream(request.query, results, chat_history=chat_history):
                assistant_response += text_chunk
                yield f"data: {json.dumps({'type': 'text', 'content': text_chunk})}\n\n"
            _save_chat_history(
                current_user['id'],
                chat_history + [
                    {"role": "user", "content": request.query},
                    {"role": "assistant", "content": assistant_response},
                ]
            )
            yield f"data: {json.dumps({'type': 'metadata', 'results': results, 'credits_remaining': new_credits})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        except (AnthropicAPIError, UnknownAnthropicCallError):
            yield f"data: {json.dumps({'type': 'error', 'content': 'Error de conexión con la IA.'})}\n\n"
        except Exception:
            yield f"data: {json.dumps({'type': 'error', 'content': 'Error en el motor de IA o búsqueda. Inténtalo de nuevo.'})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

# ================= STRIPE PAYMENTS =================

@app.post("/create-checkout-session")
def checkout(current_user: dict = Depends(get_current_user)):
    url = create_checkout_session(current_user)
    return {"url": url}

@app.post("/create-portal-session")
def portal(current_user: dict = Depends(get_current_user)):
    url = create_portal_session(current_user)
    return {"url": url}

@app.post("/stripe-webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    return handle_webhook(payload, sig)
