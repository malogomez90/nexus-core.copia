import sys
import os
# Añade la raíz del proyecto al path para encontrar db.py y otros módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import json
import fitz  # PyMuPDF
from anthropic import Anthropic
from dotenv import load_dotenv
import psycopg2
from db import get_conn

load_dotenv()

# --- CONFIGURACIÓN ---
MODELO = "claude-sonnet-4-5-20250929"
client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# --- CONEXIÓN DIRECTA A RAILWAY (producción) ---
# Pega aquí tu URL de Railway (pestaña Connect -> TCP Proxy URL)
RAILWAY_DB_URL = "postgresql://postgres:PXHwKimWSRzmOOoTYWqCFGhoxHnGZLjm@trolley.proxy.rlwy.net:55111/railway"

def get_railway_connection():
    """Conecta directo a Railway ignorando el .env local."""
    print(f"🔌 Conectando a Railway: {RAILWAY_DB_URL.split('@')[1]}")
    conn = psycopg2.connect(RAILWAY_DB_URL)
    conn.autocommit = True
    return conn

def get_source_id(cursor, title):
    cursor.execute("SELECT id FROM sources WHERE title = %s", (title,))
    result = cursor.fetchone()
    if result: return result[0]
    cursor.execute("INSERT INTO sources (title, resource_type) VALUES (%s, %s) RETURNING id", (title, 'libro'))
    return cursor.fetchone()[0]

def process_chunk(text_chunk):
    system_prompt = """Eres un experto en fisiología y farmacología aplicada al culturismo. 
    Tu tarea es extraer protocolos y datos técnicos de forma ultra-precisa.
    RESPONDE ÚNICAMENTE CON UN OBJETO JSON.
    
    INSTRUCCIÓN CRÍTICA: Divide la información en bloques independientes por tema. 
    Si hay una tabla de dosis y luego una explicación de efectos secundarios, crea bloques distintos.
    
    Formato:
    {
      "blocks": [
        {
          "title": "Nombre del Protocolo/Tema",
          "content_text": "Explicación detallada",
          "section_header": "Capítulo/Sección",
          "tags": ["sustancia", "objetivo"],
          "properties": {"dosis": "X", "frecuencia": "Y"}
        }
      ]
    }"""

    try:
        message = client.messages.create(
            model=MODELO,
            max_tokens=8192,
            temperature=0,
            system=system_prompt,
            messages=[{"role": "user", "content": f"Extrae protocolos de este tramo:\n\n{text_chunk}"}]
        )
        raw_text = message.content[0].text.strip()
        if "```json" in raw_text:
            raw_text = raw_text.split("```json")[1].split("```")[0].strip()
        return json.loads(raw_text)
    except Exception as e:
        print(f"⚠️ Error en bloque: {e}")
        return {"blocks": []}

def run_pro_ingestion(pdf_path, source_title):
    doc = fitz.open(pdf_path)
    total_pages = len(doc)
    
    # MEJORA: Chunk de 5 páginas con 1 de solapamiento para no perder contexto
    chunk_size = 5 
    overlap = 1 
    
    conn = get_railway_connection()
    cur = conn.cursor()
    source_id = get_source_id(cur, source_title)
    
    print(f"🚀 Iniciando Ingesta PRO: {source_title} ({total_pages} pág.)")

    start = 0
    while start < total_pages:
        end = min(start + chunk_size, total_pages)
        print(f"📖 Analizando pág. {start+1} a {end}...")
        
        text = ""
        for i in range(start, end):
            # Etiquetamos cada página para que Claude sepa dónde está
            text += f"\n--- INICIO PÁGINA {i+1} ---\n" + doc[i].get_text()
            
        data = process_chunk(text)
        
        for b in data.get('blocks', []):
            # Enriquecemos las propiedades con el origen real
            props = b.get('properties', {})
            props['paginas_referencia'] = f"{start+1}-{end}"
            
            cur.execute("""
                INSERT INTO knowledge_blocks (source_id, content_text, section_header, tags, properties)
                VALUES (%s, %s, %s, %s, %s)
            """, (source_id, b['content_text'], b.get('section_header'), b['tags'], json.dumps(props)))
        
        conn.commit()
        if end == total_pages: break
        # Avanzamos considerando el solapamiento
        start += (chunk_size - overlap)

    cur.close()
    conn.close()
    print(f"\n🏁 INGESTA DE '{source_title}' FINALIZADA CON ÉXITO.")

if __name__ == "__main__":
    # Ruta absoluta confirmada para evitar errores de carpeta
    pdf_path = r"E:\proyectos\culturismo\data\guiaculturismoysalud.pdf"
    
    print(f"🚀 Iniciando ingesta PRO del libro...")
    run_pro_ingestion(pdf_path, "Guía Definitiva Culturismo y Salud - AcademiaTren")
