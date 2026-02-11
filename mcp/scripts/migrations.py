import sys
import os
# Añade la raíz del proyecto al path para encontrar db.py y otros módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import psycopg2
from dotenv import load_dotenv
from db import get_conn

# Cargar variables de entorno
load_dotenv()

def apply_fts_migration():
    """
    Aplica la migración de Full-Text Search (FTS) a la tabla knowledge_blocks.
    1. Agrega una columna `fts_vector` de tipo TSVECTOR.
    2. Crea un índice GIN en `fts_vector`.
    3. Crea un trigger para actualizar `fts_vector` automáticamente.
    4. Llenar la columna para datos existentes.
    """
    print("--- Iniciando migración de FTS (TSVECTOR) ---") # EMOJI REMOVED
    conn = None
    try:
        # Usamos get_conn() para conexión centralizada y segura
        conn = get_conn()
        cur = conn.cursor()

        # 1. Agregar la columna fts_vector (Usamos ALTER TABLE IF EXISTS/ADD COLUMN si fuera PostgreSQL 11+)
        # Intentamos añadir la columna, ignorando el error si ya existe.
        print("   -> 1. Agregando columna fts_vector (si no existe)...")
        try:
            # Una forma más robusta de hacer ADD COLUMN IF NOT EXISTS en PostgreSQL < 13
            cur.execute("""
                DO $$ BEGIN
                    BEGIN
                        ALTER TABLE knowledge_blocks ADD COLUMN fts_vector TSVECTOR;
                    EXCEPTION
                        WHEN duplicate_column THEN RAISE NOTICE 'column fts_vector already exists, skipping.';
                    END;
                END $$;
            """)
        except psycopg2.ProgrammingError as e:
            # Captura de errores más específicos si el DO/BEGIN/END falla por la versión de PG
            print(f"   [WARNING] Error al agregar columna fts_vector, asumiendo que ya existe o versión de PG antigua: {e}")
            
        
        # 2. Crear un índice GIN (solo si no existe)
        print("   -> 2. Creando índice GIN (idx_fts_knowledge) si no existe...")
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_fts_knowledge ON knowledge_blocks USING GIN (fts_vector);
        """)
        
        # 3. Crear el trigger para mantener el vector sincronizado
        print("   -> 3. Creando/Actualizando trigger de fts_vector...")
        cur.execute("""
            CREATE OR REPLACE FUNCTION knowledge_blocks_fts_update() RETURNS trigger AS $$
            BEGIN
                -- Concatenamos el header (peso A) y el contenido (peso B)
                NEW.fts_vector := 
                    setweight(to_tsvector('spanish', coalesce(NEW.section_header, '')), 'A') ||
                    setweight(to_tsvector('spanish', coalesce(NEW.content_text, '')), 'B');
                RETURN NEW;
            END
            $$ LANGUAGE plpgsql;

            -- El trigger se dispara antes de cualquier INSERT o UPDATE en los campos que indexamos
            CREATE OR REPLACE TRIGGER knowledge_blocks_fts_trigger
            BEFORE INSERT OR UPDATE OF section_header, content_text ON knowledge_blocks
            FOR EACH ROW EXECUTE PROCEDURE knowledge_blocks_fts_update();
        """)

        # 4. Llenar la columna fts_vector con los datos existentes
        print("   -> 4. Llenando fts_vector para los bloques existentes (disparando el trigger)...")
        # El UPDATE forcejea el trigger que acaba de ser creado para poblar los datos existentes
        cur.execute("UPDATE knowledge_blocks SET fts_vector = NULL WHERE fts_vector IS NULL OR fts_vector = '';")

        print("--- Migración FTS completada. El motor de búsqueda interno está mejorado. ---") # EMOJI REMOVED

    except psycopg2.Error as e:
        print(f"   [DB ERROR] Error de base de datos: {e}") # EMOJI REMOVED
        raise
    except Exception as e:
        print(f"   [GEN ERROR] Error inesperado: {e}") # EMOJI REMOVED
        raise
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    apply_fts_migration()
