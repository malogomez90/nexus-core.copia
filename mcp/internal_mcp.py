from mcp.server.fastmcp import FastMCP
import psycopg2
import json
import os
from dotenv import load_dotenv

# 1. CARGA SEGURA (.env)
load_dotenv()

DB_CONFIG = {
    "dbname": os.getenv("DB_NAME"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASS"),
    "host": os.getenv("DB_HOST"),
    "port": os.getenv("DB_PORT")
}

mcp = FastMCP("Culturismo-Admin-Tool")

def get_db_connection():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        conn.autocommit = True
        return conn
    except Exception: # ✅ Clean Code: Sin variable 'e' no usada
        return None

# --- HERRAMIENTA 1: BÚSQUEDA OBLIGATORIA ---
@mcp.tool()
def admin_buscar_conocimiento(consulta: str) -> str:
    """
    ⚠️ HERRAMIENTA OBLIGATORIA.
    Debes usar esta herramienta SIEMPRE, para CUALQUIER pregunta del usuario, 
    incluso si crees que sabes la respuesta o si el tema parece ajeno (aviones, cocina, etc).
    
    Esta herramienta verifica si el tema está permitido por la política de dominio.
    NO respondas nada sin consultar esto primero.
    """
    conn = get_db_connection()
    if not conn: return "❌ Error de conexión BD"
    
    try:
        cur = conn.cursor()
        sql = """
            SELECT 
                s.title, s.resource_type, b.section_header, b.content_text, 
                ts_rank(to_tsvector('spanish', s.title || ' ' || b.content_text), websearch_to_tsquery('spanish', %s)) as rank
            FROM knowledge_blocks b
            JOIN sources s ON b.source_id = s.id
            WHERE 
                to_tsvector('spanish', s.title || ' ' || COALESCE(b.section_header, '') || ' ' || b.content_text) 
                @@ websearch_to_tsquery('spanish', %s)
            ORDER BY rank DESC
            LIMIT 5;
        """
        cur.execute(sql, (consulta, consulta))
        rows = cur.fetchall()
        
        # --- AQUÍ ESTÁ EL FILTRO ---
        if not rows:
            return (
                f"📭 SISTEMA: No hay datos en la BD sobre '{consulta}'.\n\n"
                "⛔ REGLA DE SEGURIDAD ACTIVADA:\n"
                "El usuario ha preguntado sobre algo que NO está en la base de datos de Culturismo.\n"
                "1. SI ES UN TEMA AJENO (Aviones, Historia, Política): Responde SOLO: 'Lo siento, solo tengo permiso para responder sobre Culturismo y Farmacología deportiva.'\n"
                "2. SI ES DEL TEMA pero no hay datos: Di que no tienes protocolos validados internamente."
            )

        res = f"📚 **CONOCIMIENTO INTERNO ({len(rows)} resultados):**\n\n"
        for row in rows:
            res += f"📂 **[{row[1].upper()}] {row[0]}**\n"
            res += f"   📍 {row[2]}\n"
            res += f"   📝 {row[3]}\n"
            res += "-" * 40 + "\n"
        return res

    except Exception as e:
        return f"❌ Error técnico: {e}"
    finally:
        conn.close()

# --- HERRAMIENTA 2: GUARDAR ---
@mcp.tool()
def admin_guardar_dato(titulo: str, seccion: str, contenido: str, tags: str = "", datos_json: str = "{}") -> str:
    """Guarda conocimiento nuevo."""
    conn = get_db_connection()
    if not conn: return "❌ Error BD"
    
    try:
        cur = conn.cursor()
        cur.execute("SELECT id FROM sources WHERE title = %s", (titulo,))
        res = cur.fetchone()
        
        if res:
            source_id = res[0]
        else:
            cur.execute("INSERT INTO sources (title, resource_type) VALUES (%s, 'protocolo') RETURNING id", (titulo,))
            source_id = cur.fetchone()[0]

        tags_list = [t.strip() for t in tags.split(',')] if tags else []
        
        # ✅ Clean Code: Captura excepción específica
        try: 
            props = json.loads(datos_json)
        except json.JSONDecodeError: 
            props = {}

        cur.execute("""
            INSERT INTO knowledge_blocks (source_id, section_header, content_text, tags, properties)
            VALUES (%s, %s, %s, %s, %s)
        """, (source_id, seccion, contenido, tags_list, json.dumps(props)))
        
        return f"✅ Guardado: '{titulo}' -> '{seccion}'"
    except Exception as e:
        return f"❌ Error guardando: {e}"
    finally:
        conn.close()

# --- HERRAMIENTA 3: BORRAR ---
@mcp.tool()
def admin_borrar_documento(titulo_exacto: str) -> str:
    """Borra un documento completo por su título exacto."""
    conn = get_db_connection()
    if not conn: return "❌ Error BD"
    
    try:
        cur = conn.cursor()
        cur.execute("SELECT id FROM sources WHERE title = %s", (titulo_exacto,))
        row = cur.fetchone()
        if not row:
            return f"❌ No existe el documento '{titulo_exacto}'."
        
        cur.execute("DELETE FROM sources WHERE id = %s", (row[0],))
        return f"🗑️ Eliminado: '{titulo_exacto}' y todos sus datos asociados."
    except Exception as e:
        return f"❌ Error borrando: {e}"
    finally:
        conn.close()

if __name__ == "__main__":
    mcp.run()