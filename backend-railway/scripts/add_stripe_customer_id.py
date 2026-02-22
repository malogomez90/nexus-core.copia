"""Migración: añadir columna stripe_customer_id a la tabla users."""
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db import get_conn


def migrate():
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("""
            DO $$ BEGIN
                BEGIN
                    ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR(255);
                EXCEPTION
                    WHEN duplicate_column THEN RAISE NOTICE 'column stripe_customer_id already exists, skipping.';
                END;
            END $$;
        """)
        cur.execute("""
            CREATE UNIQUE INDEX IF NOT EXISTS idx_users_stripe_customer_id
            ON users (stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;
        """)
        print("[OK] Columna stripe_customer_id añadida (o ya existía).")
    finally:
        conn.close()


if __name__ == "__main__":
    migrate()
