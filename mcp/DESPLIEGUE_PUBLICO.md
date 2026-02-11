# 🌐 Despliegue Público - Solo Culturismo

## ✅ Sí, Puedes Exponer Solo Culturismo al Público

Con la configuración actual de servidores MCP separados, tienes **total flexibilidad** para decidir qué exponer públicamente.

---

## 🎯 Escenarios de Despliegue

### Escenario 1: API Pública Solo de Culturismo ✅ RECOMENDADO

**Qué exponer:**
- ✅ Base de datos `coachdb` (culturismo)
- ✅ API REST con endpoints de culturismo
- ✅ Frontend público para consultas de culturismo

**Qué mantener privado:**
- 🔒 Base de datos `pentesting` (completamente oculta)
- 🔒 Servidor MCP de pentesting (solo local)
- 🔒 Herramientas de administración

**Ventajas:**
- Seguridad total: pentesting nunca se expone
- Bases de datos separadas: sin riesgo de filtración
- Código separado: puedes desplegar solo el proyecto de culturismo

---

## 🏗️ Arquitectura de Despliegue

```
┌─────────────────────────────────────────────────────────┐
│                    TU COMPUTADORA LOCAL                  │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  🏋️ Culturismo MCP          🔐 Pentesting MCP           │
│  ├─ coachdb (BD)            ├─ pentesting (BD)          │
│  ├─ internal_mcp.py         ├─ admin_mcp.py             │
│  └─ Claude Desktop          └─ Claude Desktop           │
│                                                           │
└─────────────────────────────────────────────────────────┘
                        │
                        │ Solo despliegas esto ↓
                        ▼
┌─────────────────────────────────────────────────────────┐
│                    SERVIDOR PÚBLICO                      │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  🌐 API REST Culturismo                                  │
│  ├─ FastAPI / Flask                                      │
│  ├─ Endpoints públicos:                                  │
│  │  • GET /api/buscar?q=creatina                        │
│  │  • GET /api/protocolos                               │
│  │  • GET /api/suplementos                              │
│  └─ Base de datos: coachdb (solo lectura)               │
│                                                           │
│  🔒 Pentesting: NO EXISTE EN SERVIDOR PÚBLICO            │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Qué Archivos Desplegar

### ✅ Incluir en Despliegue Público:

```
culturismo/
├── main.py                    # API REST pública
├── setup_db.py               # Script de configuración BD
├── seed_knowledge.py         # Datos iniciales
├── requirements.txt          # Dependencias
├── .env.example              # Ejemplo de configuración
└── README.md                 # Documentación pública
```

### 🔒 NO Incluir (Mantener Privado):

```
culturismo/
├── internal_mcp.py           # Servidor MCP (solo local)
├── auth_utils.py             # Utilidades de autenticación admin
├── init_users.py             # Creación de usuarios admin
└── .env                      # Credenciales reales

pentesting/                    # TODO EL PROYECTO PRIVADO
├── admin_mcp.py
├── setup_db.py
└── ... (todo)
```

---

## 🚀 Ejemplo de API Pública (Solo Culturismo)

Puedes crear un archivo `api_publica.py` en el proyecto de culturismo:

```python
from fastapi import FastAPI, HTTPException
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="API Culturismo Público")

# Conexión solo lectura
DB_CONFIG = {
    "dbname": os.getenv("DB_NAME"),
    "user": os.getenv("DB_USER_READONLY"),  # Usuario con solo lectura
    "password": os.getenv("DB_PASS_READONLY"),
    "host": os.getenv("DB_HOST"),
    "port": os.getenv("DB_PORT")
}

@app.get("/api/buscar")
async def buscar_conocimiento(q: str):
    """Endpoint público para buscar información de culturismo."""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        
        sql = """
            SELECT s.title, b.section_header, b.content_text
            FROM knowledge_blocks b
            JOIN sources s ON b.source_id = s.id
            WHERE to_tsvector('spanish', s.title || ' ' || b.content_text) 
                  @@ websearch_to_tsquery('spanish', %s)
            LIMIT 10;
        """
        cur.execute(sql, (q,))
        results = cur.fetchall()
        
        cur.close()
        conn.close()
        
        return {
            "query": q,
            "results": [
                {
                    "title": r[0],
                    "section": r[1],
                    "content": r[2]
                }
                for r in results
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/protocolos")
async def listar_protocolos():
    """Lista todos los protocolos disponibles."""
    # Implementación similar...
    pass
```

---

## 🔐 Seguridad para Despliegue Público

### 1. Usuario de Base de Datos Solo Lectura

Crea un usuario específico para la API pública:

```sql
-- Conectar como usuario coach (administrador)
CREATE USER culturismo_readonly WITH PASSWORD 'password_publico_seguro';

-- Dar solo permisos de lectura
GRANT CONNECT ON DATABASE coachdb TO culturismo_readonly;
GRANT USAGE ON SCHEMA public TO culturismo_readonly;
GRANT SELECT ON sources, knowledge_blocks TO culturismo_readonly;

-- NO dar permisos de escritura
-- NO dar acceso a tablas de usuarios/autenticación
```

### 2. Variables de Entorno Separadas

**`.env.local`** (tu computadora):
```env
DB_NAME=coachdb
DB_USER=coach
DB_PASS=coachpass
DB_HOST=localhost
DB_PORT=5432
```

**`.env.production`** (servidor público):
```env
DB_NAME=coachdb
DB_USER=culturismo_readonly
DB_PASS=password_publico_seguro
DB_HOST=tu-servidor-bd.com
DB_PORT=5432
```

### 3. Rate Limiting

```python
from fastapi import FastAPI
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app = FastAPI()
app.state.limiter = limiter

@app.get("/api/buscar")
@limiter.limit("10/minute")  # Máximo 10 búsquedas por minuto
async def buscar_conocimiento(q: str):
    # ...
```

---

## 📊 Comparación de Configuraciones

| Aspecto | Local (Tú) | Público (Usuarios) |
|---------|------------|-------------------|
| **Culturismo MCP** | ✅ Acceso completo | ❌ No disponible |
| **Pentesting MCP** | ✅ Acceso completo | ❌ No disponible |
| **API Culturismo** | ✅ Lectura/Escritura | ✅ Solo lectura |
| **BD Culturismo** | ✅ Acceso completo | ✅ Solo SELECT |
| **BD Pentesting** | ✅ Acceso completo | 🔒 No existe |
| **Herramientas Admin** | ✅ Disponibles | ❌ No disponibles |

---

## 🎯 Resumen

**Pregunta:** ¿Puedo exponer solo culturismo al público?
**Respuesta:** ✅ **SÍ, ABSOLUTAMENTE**

**Ventajas de la separación actual:**
1. ✅ Bases de datos completamente separadas
2. ✅ Código completamente separado
3. ✅ Puedes desplegar solo el proyecto de culturismo
4. ✅ Pentesting nunca se expone ni se menciona
5. ✅ Seguridad total: sin riesgo de filtración

**Recomendación:**
- **Local:** Usa ambos servidores MCP (culturismo + pentesting)
- **Público:** Despliega solo API REST de culturismo con acceso de solo lectura
- **Nunca:** Expongas el servidor MCP o la BD de pentesting

---

## 📝 Próximos Pasos para Despliegue

Si decides hacer el despliegue público:

1. Crear usuario de BD solo lectura
2. Desarrollar API REST pública (FastAPI/Flask)
3. Configurar rate limiting y seguridad
4. Desplegar en servidor (Heroku, DigitalOcean, AWS, etc.)
5. Configurar dominio y SSL
6. Monitorear uso y rendimiento

**¿Necesitas ayuda con alguno de estos pasos?**
