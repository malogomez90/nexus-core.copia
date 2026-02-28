import sys
import os
# Añade la raíz del proyecto al path para encontrar db.py y otros módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import psycopg2
from dotenv import load_dotenv

# 1. Cargar variables de entorno explícitamente
# Busca el archivo .env en la raíz del proyecto
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env_path = os.path.join(root_dir, '.env')
load_dotenv(env_path)

# 2. Recuperar credenciales (Sin escribirlas aquí)
DB_NAME = os.getenv("DB_NAME")
DB_USER = os.getenv("DB_USER")
DB_PASS = os.getenv("DB_PASS")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")

def setup_full_database():
    print("[SHIELD] Verificando seguridad y configuración...")

    # Diagnóstico de variables (Sin mostrar la contraseña real)
    if not DB_PASS:
        print(f"[ERROR] No se encontró el archivo .env en: {env_path}")
        print("   Asegúrate de haber creado el archivo .env con las credenciales.")
        sys.exit(1)
    else:
        print(f"[SUCCESS] Archivo .env detectado. Conectando a '{DB_HOST}:{DB_PORT}' como '{DB_USER}'...")

    try:
        # Conexión Segura
        conn = psycopg2.connect(
            dbname=DB_NAME,
            user=DB_USER,
            password=DB_PASS,
            host=DB_HOST,
            port=DB_PORT
        )
        conn.autocommit = True
        cur = conn.cursor()

        print("\n[CONSTRUCTION] Construyendo infraestructura en la Base de Datos...")

        # --- FASE 1: CONOCIMIENTO (Sources + Blocks) ---
        # Creamos extensiones y tablas
        try:
            cur.execute('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";')
        except Exception:
            pass # Si falla por permisos, usamos gen_random_uuid nativo de PG15

        # Extension para búsqueda difusa
        try:
            cur.execute('CREATE EXTENSION IF NOT EXISTS "pg_trgm";')
            print("[SUCCESS] pg_trgm extension created successfully")
        except Exception as e:
            print(f"[WARNING] No se pudo crear la extensión pg_trgm: {e}. Asegúrese de tener permisos adecuados.")

        cur.execute("""
            CREATE TABLE IF NOT EXISTS sources (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                title TEXT NOT NULL,
                resource_type VARCHAR(50),
                content_hash TEXT,
                metadata JSONB DEFAULT '{}'::jsonb,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cur.execute("""
            CREATE TABLE IF NOT EXISTS knowledge_blocks (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                source_id UUID REFERENCES sources(id) ON DELETE CASCADE,
                content_text TEXT NOT NULL,
                section_header TEXT,
                tags TEXT[],
                properties JSONB DEFAULT '{}'::jsonb,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        # --- FASE 2: USUARIOS (Users + Logs) ---
        cur.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                full_name VARCHAR(100),
                credits INTEGER DEFAULT 0,
                subscription_tier VARCHAR(50) DEFAULT 'free',
                stripe_customer_id VARCHAR(255),
                referral_code VARCHAR(32),
                referred_by_user_id UUID REFERENCES users(id),
                referral_balance_cents INTEGER DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cur.execute("""
            CREATE UNIQUE INDEX IF NOT EXISTS idx_users_stripe_customer_id
            ON users (stripe_customer_id)
            WHERE stripe_customer_id IS NOT NULL;
        """)

        cur.execute("""
            CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code
            ON users (referral_code)
            WHERE referral_code IS NOT NULL;
        """)

        cur.execute("""
            CREATE TABLE IF NOT EXISTS usage_logs (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id UUID REFERENCES users(id),
                query_text TEXT,
                credits_cost INTEGER DEFAULT 1,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cur.execute("""
            CREATE TABLE IF NOT EXISTS referral_commissions (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                referrer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                referee_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                stripe_invoice_id VARCHAR(255) UNIQUE NOT NULL,
                amount_paid_cents INTEGER NOT NULL,
                commission_rate NUMERIC(5,4) NOT NULL,
                commission_cents INTEGER NOT NULL,
                currency VARCHAR(12) DEFAULT 'eur',
                status VARCHAR(20) DEFAULT 'earned',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        print("[SUCCESS] Base de datos configurada y segura.")

    except psycopg2.OperationalError as e:
        print(f"\n[ERROR] CONEXIÓN: {e}")
        print("   Verifica: 1. Docker corriendo. 2. Credenciales en .env coinciden con Docker.")
    except Exception as e:
        print(f"\n[ERROR] GENÉRICO: {e}")
    finally:
        if 'conn' in locals() and conn:
            conn.close()

if __name__ == "__main__":
    setup_full_database()
