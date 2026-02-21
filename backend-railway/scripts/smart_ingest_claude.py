import sys
import os
# Añade la raíz del proyecto al path para encontrar db.py y otros módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import fitz # PyMuPDF
import json
from typing import Optional
from dotenv import load_dotenv
import psycopg2
from psycopg2 import sql
from anthropic import Anthropic
from pydantic import ValidationError

from schemas_ingesta import IngestionResult, KnowledgeBlock
from db import get_conn, DB_CONFIG

# --------------------
# 1. CONFIGURACIÓN
# --------------------

# La clave de API es cargada por dotenv
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(root_dir, '.env'))
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")

if not ANTHROPIC_API_KEY:
    print("❌ ERROR: ANTHROPIC_API_KEY no encontrada en .env. Por favor, añádela.")
    sys.exit(1)

# Inicializar cliente de Anthropic
claude_client = Anthropic(api_key=ANTHROPIC_API_KEY)

# Esquema JSON para la extracción (adaptado para el prompt de Claude)
EXTRACTION_SCHEMA = IngestionResult.model_json_schema()

SYSTEM_PROMPT = """
Eres un experto en nutrición deportiva y culturismo. Tu tarea es analizar el texto proporcionado (extraído de un PDF) y extraer protocolos técnicos, resúmenes de dietas y pautas de entrenamiento.

DEBES responder con un objeto JSON que se adhiera estrictamente al esquema proporcionado. El 'source_title' debe ser el nombre del libro. El campo 'extracted_blocks' debe contener una lista de 'KnowledgeBlock's, donde cada bloque es un protocolo o sección de conocimiento distinto.

Instrucciones para la extracción:
1. 'content_text': Debe ser el texto del protocolo tal cual (dieta, rutina, etc.).
2. 'section_header': Identifica el título de la sección relevante.
3. 'tags': Asigna etiquetas relevantes (ej: 'corte', 'volumen', 'ayuno_intermitente', 'suplementacion').
4. 'properties': Convierte cualquier dato duro (como porcentajes, recuentos de días/series, o valores nutricionales) en un diccionario JSON estructurado.

NO incluyas ninguna explicación, texto adicional o comentarios fuera del objeto JSON.
"""

# --------------------
# 2. FUNCIONES DE PROCESAMIENTO
# --------------------

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extrae texto de un PDF usando PyMuPDF (fitz)."""
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        return text
    except Exception as e:
        print(f"❌ Error al leer PDF {pdf_path}: {e}")
        return ""

def call_claude_for_extraction(text_content: str) -> Optional[IngestionResult]:
    """Llama a la API de Claude para la extracción estructurada en JSON."""
    print("🤖 Llamando a Claude para extracción inteligente...")
    try:
        response = claude_client.messages.create(
            model="claude-3-haiku-20240307", # Opcionalmente, usar un modelo más potente como 'opus'
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": f"DOCUMENTO: {text_content[:20000]}"}], # Limitar a 20K tokens para el prompt
            response_format={"type": "json_object", "schema": EXTRACTION_SCHEMA},
        )
        
        # Claude devuelve el JSON en content[0].text
        json_data = response.content[0].text
        
        # Parsear y validar con Pydantic
        result = IngestionResult.model_validate_json(json_data)
        print("✅ Extracción exitosa y validada con Pydantic.")
        return result
    
    except ValidationError as e:
        print(f"❌ Error de validación de Pydantic: {e}")
        return None
    except Exception as e:
        print(f"❌ Error al llamar a la API de Claude: {e}")
        return None

# --------------------
# 3. FUNCIONES DE PERSISTENCIA (PostgreSQL)
# --------------------

def save_to_db(data: IngestionResult, pdf_path: str):
    """Guarda la fuente y los bloques de conocimiento en PostgreSQL."""
    conn = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        
        print(f"💾 Conectado a la base de datos.")

        # 1. Insertar en la tabla 'sources'
        cur.execute(
            sql.SQL("""
                INSERT INTO sources (title, resource_type, content_hash, metadata)
                VALUES (%s, %s, %s, %s)
                RETURNING id;
            """),
            [data.source_title, data.source_type, pdf_path, json.dumps({"original_file": pdf_path})]
        )
        source_id = cur.fetchone()[0]
        print(f"✅ Fuente insertada con ID: {source_id}")

        # 2. Insertar en la tabla 'knowledge_blocks'
        blocks_inserted = 0
        for block in data.extracted_blocks:
            cur.execute(
                sql.SQL("""
                    INSERT INTO knowledge_blocks (source_id, content_text, section_header, tags, properties)
                    VALUES (%s, %s, %s, %s, %s);
                """),
                [
                    source_id,
                    block.content_text,
                    block.section_header,
                    block.tags,
                    json.dumps(block.properties) # JSONB field
                ]
            )
            blocks_inserted += 1
        
        conn.commit()
        print(f"✅ Ingesta completada. Se insertaron {blocks_inserted} bloques de conocimiento.")

    except psycopg2.OperationalError as e:
        print(f"\n❌ ERROR DE CONEXIÓN A DB: {e}")
        print("   Verifica: Docker, PostgreSQL y credenciales en .env.")
    except Exception as e:
        print(f"\n❌ ERROR EN DB: {e}")
        if conn:
            conn.rollback()
    finally:
        if conn:
            cur.close()
            conn.close()

# --------------------
# 4. FUNCIÓN PRINCIPAL
# --------------------

def extract_and_ingest_pdf(pdf_path: str):
    """Proceso completo: Extracción de PDF -> Claude -> Persistencia DB."""
    
    if not os.path.exists(pdf_path):
        print(f"❌ Error: Archivo PDF no encontrado en la ruta: {pdf_path}")
        return
        
    print(f"--- Iniciando Ingesta Inteligente para: {pdf_path} ---")
    
    # 1. Extracción de texto
    text_content = extract_text_from_pdf(pdf_path)
    if not text_content:
        print("❌ Proceso detenido: No se pudo extraer texto del PDF.")
        return
        
    # 2. Extracción estructurada con Claude
    ingestion_data = call_claude_for_extraction(text_content)
    if not ingestion_data:
        print("❌ Proceso detenido: Error en la extracción o validación de Claude.")
        return
        
    # 3. Persistencia en la base de datos
    save_to_db(ingestion_data, pdf_path)
    
    print(f"\n--- Ingesta de {pdf_path} Finalizada ---")

if __name__ == "__main__":
    # Nota: Este es el archivo de Lyle McDonald que el usuario quiere procesar.
    # El usuario deberá proporcionar la ruta real.
    DEFAULT_PDF_PATH = "data/Lyle_McDonald_The_Protein_Book.pdf" 
    
    if len(sys.argv) > 1:
        path = sys.argv[1]
    else:
        print(f"\n[INFO] Usando ruta por defecto: {DEFAULT_PDF_PATH}")
        print("Para usar un archivo diferente, ejecuta: python scripts/smart_ingest_claude.py /ruta/a/tu/archivo.pdf")
        path = DEFAULT_PDF_PATH
        
    extract_and_ingest_pdf(path)
