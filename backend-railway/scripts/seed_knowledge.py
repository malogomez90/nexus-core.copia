import sys
import os
import json
import psycopg2
from dotenv import load_dotenv

# --- CONSTANTES DE CALIDAD (SonarLint S1192) ---
FUENTE_PERPLEXITY = "Perplexity Research (síntesis 2026)"
SECCION_DOSIS = "Dosificación y administración"
FREQ_DIAS_ALTERNOS = "días alternos"
FECHA_DATA = "2026-02-11"
TIPO_PROTOCOLO = "protocolo"

# 1. CONFIGURACIÓN DE RUTAS Y ENTORNO
RAIZ_PROYECTO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(RAIZ_PROYECTO)

# Cargar variables de entorno desde la raíz para que db.py las encuentre
load_dotenv(os.path.join(RAIZ_PROYECTO, '.env'))

from db import get_conn

# 2. BASE DE CONOCIMIENTO MAESTRA
BASE_DE_CONOCIMIENTO = [
    # --- SALUD Y ANALÍTICAS ---
    {
        "titulo": "Protocolo Analíticas: Panel Hormonal Masculino Básico",
        "tipo": "analitica",
        "metadata": {"objetivo": "salud", "nivel": "basico"},
        "bloques": [
            {
                "seccion": "Testosterona y Estradiol",
                "contenido": "Control de niveles de Testosterona Total (rango 300-900 ng/dL) y Estradiol (10-40 pg/mL) para salud hormonal.",
                "datos": {"testo_min": 300, "testo_max": 900, "e2_max": 40}
            }
        ]
    },
    # --- INSULINAS ---
    {
        "titulo": "Protocolo Avanzado: Insulina Basal (Lantus)",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"sustancia": "Insulina Glargina", "prioridad": "critica"},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Uso basal para anabolismo constante. Aplicación matutina única. Duración 12-16h.",
            "datos": {"dosis_max_ui": 100, "frecuencia": "24h"}
        }]
    },
    {
        "titulo": "Protocolo Avanzado: Insulina Rápida (Humalog)",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"sustancia": "Insulina Lispro", "seguridad": "alta"},
        "bloques": [{
            "seccion": "Manejo de Comidas y Seguridad",
            "contenido": "Insulina rápida para picos post-prandiales. Ratio 4g-18g carbos por UI.",
            "datos": {"ratio_carbo_ui": "4-18g", "timing": "pre-comida"}
        }]
    },
    # --- FARMACOLOGÍA (PERPLEXITY RESEARCH) ---
    {
        "titulo": "Testosterona (enantato/cipionato) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Base de ciclos. Principiantes: 300–500 mg/sem. Avanzados: 500–1000 mg/sem. 1-2 inyecciones semanales.",
            "datos": {"dosis_min_mg": 300, "dosis_max_mg": 1000, "frecuencia": "1-2/sem", "vida_media_dias": 5}
        }]
    },
    {
        "titulo": "Testosterona propionato – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Usada en definición. Dosis 320–400 mg/sem en hombres. Aplicaciones frecuentes en días alternos.",
            "datos": {"dosis_semanal_mg": "320-400", "frecuencia": FREQ_DIAS_ALTERNOS, "vida_media_dias": 2}
        }]
    },
    {
        "titulo": "Nandrolona decanoato (Deca-Durabolin) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Clásico de volumen. Dosis 200–400 mg/sem (intermedios) hasta 600 mg/sem (avanzados).",
            "datos": {"dosis_min_mg": 200, "dosis_max_mg": 600, "vida_media_dias": 8}
        }]
    },
    {
        "titulo": "Nandrolona fenilpropionato (NPP) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Acción corta para volumen/recomposición. Dosis 200–400 mg/sem aplicada cada 2-3 días.",
            "datos": {"dosis_semanal_mg": "200-400", "frecuencia": "cada 2-3 días", "vida_media_dias": 3}
        }]
    },
    {
        "titulo": "Boldenona undecilenato – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Efecto suave y prolongado. Dosis 300–600 mg/sem. Ciclos largos de 10-14 semanas.",
            "datos": {"dosis_min_mg": 300, "dosis_max_mg": 600, "vida_media_dias": 14}
        }]
    },
    {
        "titulo": "Trenbolona (acetato/enantato) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Potencia extrema. Dosis 200–400 mg/sem. Acetato requiere inyecciones en días alternos.",
            "datos": {"dosis_semanal_mg": "200-400", "riesgo": "muy_alto", "vida_media_dias": 2}
        }]
    },
    {
        "titulo": "Stanozolol oral – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Definición y dureza. Dosis 30–50 mg/día (210-350 mg/sem) por 4-6 semanas. Riesgo hepático 17-aa.",
            "datos": {"dosis_diaria_mg": "30-50", "duracion_max_sem": 6, "forma": "oral"}
        }]
    },
    {
        "titulo": "Stanozolol inyectable – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Suspensión acuosa. Dosis 150–300 mg/sem aplicada en días alternos.",
            "datos": {"dosis_semanal_mg": "150-300", "frecuencia": FREQ_DIAS_ALTERNOS}
        }]
    },
    {
        "titulo": "Oxandrolona – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Oral suave. Hombres: 20-60 mg/día. Mujeres: 5-20 mg/día. Ciclos de 4-8 semanas.",
            "datos": {"dosis_hombres_mg": "20-60", "dosis_mujeres_mg": "5-20", "vida_media_horas": 9}
        }]
    },
    {
        "titulo": "Oxymetolona (Anadrol) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Volumen agresivo. Dosis 50–100 mg/día. Alta toxicidad y retención hídrica.",
            "datos": {"dosis_diaria_mg": "50-100", "duracion_max_sem": 4}
        }]
    },
    {
        "titulo": "Metandrostenolona (Dianabol) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Oral de fuerza/volumen. Dosis 25–50 mg/día. Suele usarse como 'kickstart' de ciclo.",
            "datos": {"dosis_diaria_mg": "25-50", "vida_media_horas": 5}
        }]
    },
    {
        "titulo": "Metenolona enantato (Primobolan) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Inyectable seguro y suave. Dosis 300–600 mg/sem. Ideal para mantener masa en definición.",
            "datos": {"dosis_semanal_mg": "300-600", "vida_media_dias": 8}
        }]
    },
    {
        "titulo": "Drostanolona propionato (Masteron) – uso en culturismo",
        "tipo": TIPO_PROTOCOLO,
        "metadata": {"fuente": FUENTE_PERPLEXITY, "fecha": FECHA_DATA},
        "bloques": [{
            "seccion": SECCION_DOSIS,
            "contenido": "Específico para competición/definición. Dosis 300–600 mg/sem inyectada en días alternos.",
            "datos": {"dosis_semanal_mg": "300-600", "frecuencia": FREQ_DIAS_ALTERNOS, "vida_media_dias": 2}
        }]
    }
]

def sembrar_conocimiento():
    print("🌱 Iniciando siembra masiva de conocimiento técnico...")
    conn = None
    try:
        conn = get_conn()
        cur = conn.cursor()

        for doc in BASE_DE_CONOCIMIENTO:
            print(f"   > Procesando: {doc['titulo']}...")
            
            # 1. Buscar si la fuente ya existe para no duplicar ID
            cur.execute("SELECT id FROM sources WHERE title = %s", (doc['titulo'],))
            res = cur.fetchone()
            
            if not res:
                cur.execute(
                    "INSERT INTO sources (title, resource_type, metadata) VALUES (%s, %s, %s) RETURNING id",
                    (doc['titulo'], doc['tipo'], json.dumps(doc['metadata']))
                )
                source_id = cur.fetchone()[0]
                print("      ✅ Fuente creada.")
            else:
                source_id = res[0]
                print("      ℹ️ Fuente existente, actualizando/añadiendo bloques.")

            # 2. Insertar Bloques
            for b in doc['bloques']:
                cur.execute("""
                    INSERT INTO knowledge_blocks (source_id, section_header, content_text, properties)
                    VALUES (%s, %s, %s, %s)
                """, (source_id, b['seccion'], b['contenido'], json.dumps(b['datos'])))
        
        print("\n🌳 SIEMBRA COMPLETADA. Nexus Core ya es un experto farmacológico.")

    except Exception as e:
        print(f"❌ Error durante la siembra: {e}")
    finally:
        if conn: conn.close()

if __name__ == "__main__":
    sembrar_conocimiento()