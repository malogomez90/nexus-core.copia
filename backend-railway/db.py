import os
import psycopg2
from dotenv import load_dotenv
from fastapi import HTTPException, status # Importamos HTTPException para usarla en get_conn

# Cargar secretos para obtener las variables DB
load_dotenv()

# Configuración desde .env
DB_CONFIG = {
    "dbname": os.getenv("DB_NAME", "coachdb"),
    "user": os.getenv("DB_USER", "coach"),
    "password": os.getenv("DB_PASS", "coachpass"),
    "host": os.getenv("DB_HOST", "localhost"),
    "port": os.getenv("DB_PORT", "5432")
}

# --- Conexión BD ---
def get_conn():
    """Retorna una conexión a la BD PostgreSQL. Maneja errores con HTTPException para FastAPI."""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        conn.autocommit = True
        return conn
    except Exception as e:
        print(f"[DB ERROR] {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error de conexión con la base de datos.")

