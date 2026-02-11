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
    except psycopg2.Error as e:
        # Esto asegura que cualquier error de conexión DB se traduzca en un error HTTP 500
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Error de conexión a BD: {e}")
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Error inesperado al conectar a BD: {e}")

