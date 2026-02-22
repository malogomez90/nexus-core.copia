import os
import json
import traceback # Added for emergency log
from fastapi import FastAPI, HTTPException, Depends, Request, status
from fastapi.responses import StreamingResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, field_validator
from psycopg2.extras import RealDictCursor

# Importamos servicios y utilidades refactorizadas
from db import get_conn
from auth_utils import verify_password, get_password_hash, create_access_token, get_current_user
from search_service import search_service
from expert_query import generate_answer, generate_answer_stream, AnthropicAPIError, UnknownAnthropicCallError
from rate_limit import check_rate_limit
from stripe_payments import create_checkout_session, create_portal_session, handle_webhook
 
# 1. Cargar secretos (Cargado en mcp/auth_utils.py para asegurar su disponibilidad en SECRET_KEY)

# El DB_CONFIG y get_db_conn han sido movidos a mcp/db.py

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

class QueryRequest(BaseModel):
    query: str

    @field_validator('query')
    @classmethod
    def query_valid(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError('La consulta no puede estar vacía')
        if len(v) > 2000:
            raise ValueError('La consulta es demasiado larga (máx. 2000 caracteres)')
        return v

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# --- Conexión BD y Dependencia de Usuario ---
# Las funciones fueron movidas a mcp/db.py y mcp/auth_utils.py

# ================= ENDPOINTS =================

@app.get("/")
def home():
    return {"status": "online", "system": "Culturismo Coach API"}

# 1. Registro (Crea usuario con 3 créditos)
@app.post("/register", status_code=201)
def register(user: UserRegister):
    conn = get_conn()
    cur = conn.cursor()
    
    # Verificar si existe
    cur.execute("SELECT id FROM users WHERE email = %s", (user.email,))
    if cur.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Email ya registrado")
    
    hashed_pass = get_password_hash(user.password)
    # Insertamos con 3 créditos por defecto
    cur.execute("""
        INSERT INTO users (email, password_hash, full_name, credits)
        VALUES (%s, %s, %s, 3) RETURNING id
    """, (user.email, hashed_pass, user.full_name))
    
    new_id = cur.fetchone()[0]
    conn.close()
    return {"msg": "Usuario creado", "user_id": new_id}

# 2. Login (Devuelve Token)
@app.post("/token")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    conn = get_conn()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    cur.execute("SELECT * FROM users WHERE email = %s", (form_data.username,))
    user = cur.fetchone()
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
    # 1. Comprobación de Créditos
    if current_user['credits'] < 1:
        raise HTTPException(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="⚠️ Sin créditos. Recarga tu cuenta.")

    # 1.5 Rate limiting
    check_rate_limit(current_user)

    # 2. Ejecutar Búsqueda Híbrida (asíncrona)
    # 2. Ejecutar Búsqueda Híbrida y Generar Respuesta de la IA
    results = []
    answer = ""
    try:
        # 2.1. Búsqueda Híbrida
        results = await search_service.hybrid_search(request.query)

        # 2.2. Generar respuesta de la IA (depende de los resultados)
        answer = generate_answer(request.query, results)

    except AnthropicAPIError as e:
        # Errores específicos de Anthropic (e.g., clave no válida, saldo insuficiente)
        print(f"Error de API de Anthropic: {e.detail}")
        # Usamos 500 para error interno controlado de API de tercero. El detalle es para el frontend.
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Error de conexión con la IA: {e.detail}")
    except UnknownAnthropicCallError as e:
        # Errores desconocidos durante la llamada a Anthropic
        print(f"Error desconocido en la llamada a Anthropic: {e.detail}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Error interno con el motor de IA: {e.detail}")
    except Exception as e:
        # Manejo de errores generales (e.g., error en la búsqueda híbrida o ValueError de expert_query)
        print("======== TRAZA DE ERROR COMPLETA (EMERGENCIA) ========")
        print(traceback.format_exc()) # Log de emergencia solicitado
        print("======================================================")
        print(f"Error en búsqueda o generación de respuesta: {e}")
        # Usamos 503 si el fallo es crítico en el flujo de servicio
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Error en el motor de IA o búsqueda. Inténtalo de nuevo.")

    # 3. Gestión Transaccional de Créditos y Log (SÓLO si la IA respondió con éxito)
    conn = get_conn()
    # Desactivamos autocommit para asegurar que la resta de crédito y el log sean una sola transacción.
    conn.autocommit = False

    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)

        # Restar crédito y log
        cur.execute("UPDATE users SET credits = credits - 1 WHERE id = %s", (current_user['id'],))
        cur.execute("INSERT INTO usage_logs (user_id, query_text) VALUES (%s, %s)", (current_user['id'], request.query))

        conn.commit() # Confirmar la transacción

    except Exception as e:
        conn.rollback() # Revertir si hay un fallo
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Error transaccional al restar crédito: {e}")
    finally:
        conn.close()

    # 4. Devolver Resultados
    new_credits = current_user['credits'] - 1
    # Estandarizamos a los campos requeridos: 'answer', 'results', 'credits_remaining'
    final_response = {
        "answer": answer,
        "results": results,
        "credits_remaining": new_credits
    }
    # Debug Print for the user
    print(f"🔥 DEBUG MCP/MAIN.PY: Final Response to Frontend:\n{final_response}")
    return final_response

# 5. Buscar con streaming (Gasta créditos) - Streaming endpoint
@app.post("/search-stream")
async def search_knowledge_stream(request: QueryRequest, current_user: dict = Depends(get_current_user)):
    # 1. Comprobación de Créditos
    if current_user['credits'] < 1:
        raise HTTPException(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail="⚠️ Sin créditos. Recarga tu cuenta.")

    # 1.5 Rate limiting
    check_rate_limit(current_user)

    async def event_generator():
        # 2. Ejecutar Búsqueda Híbrida
        results = []
        try:
            results = await search_service.hybrid_search(request.query)

            # 2.2. Generate response in streaming
            for text_chunk in generate_answer_stream(request.query, results):
                yield f"data: {json.dumps({'type': 'text', 'content': text_chunk})}\n\n"

            # Send results and remaining credits at the end
            new_credits = current_user['credits'] - 1

            # Update credits and log usage transactionally
            conn = get_conn()
            conn.autocommit = False
            try:
                cur = conn.cursor()
                cur.execute("UPDATE users SET credits = credits - 1 WHERE id = %s", (current_user['id'],))
                cur.execute("INSERT INTO usage_logs (user_id, query_text) VALUES (%s, %s)", (current_user['id'], request.query))
                conn.commit()
            except Exception as e:
                conn.rollback()
                yield f"data: {json.dumps({'type': 'error', 'content': f'Error transaccional: {str(e)}'})}\n\n"
            finally:
                conn.close()

            yield f"data: {json.dumps({'type': 'metadata', 'results': results, 'credits_remaining': new_credits})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        except AnthropicAPIError as e:
            print(f"Error de API de Anthropic: {e.detail}")
            yield f"data: {json.dumps({'type': 'error', 'content': f'Error de conexión con la IA: {e.detail}'})}\n\n"
        except UnknownAnthropicCallError as e:
            print(f"Error desconocido en la llamada a Anthropic: {e.detail}")
            yield f"data: {json.dumps({'type': 'error', 'content': f'Error interno con el motor de IA: {e.detail}'})}\n\n"
        except Exception as e:
            print("======== TRAZA DE ERROR COMPLETA (EMERGENCIA) =======")
            print(traceback.format_exc())
            print("======================================================")
            print(f"Error en búsqueda o generación de respuesta: {e}")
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
