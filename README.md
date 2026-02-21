# 🏋️ Culturismo Coach

Asistente de culturismo y salud basado en IA, con conocimiento especializado extraído de libros, protocolos y guías científicas.

---

## 🗺️ Estructura del Proyecto

```
culturismo/
├── backend-railway/     # ⚙️  API FastAPI → desplegada en Railway (PRODUCCIÓN)
├── frontend-vercel/     # 🌐 App Next.js → desplegada en Vercel (PRODUCCIÓN)
├── local-testing/       # 🔒 MCP admin para Claude Desktop (SOLO LOCAL, no sube a GitHub)
├── data/                # 🗄️  Datos PostgreSQL locales (Docker) + PDFs fuente
├── docker-compose.yml   # 🐳 BD PostgreSQL local para desarrollo
└── .env                 # 🔑 Variables de entorno (nunca sube a GitHub)
```

---

## 🚀 Producción (Railway + Vercel)

El despliegue es **automático** al hacer `git push` a la rama principal:

| Servicio   | Plataforma | URL                      |
|------------|------------|--------------------------|
| Backend    | Railway    | Configurado en dashboard |
| Frontend   | Vercel     | Configurado en dashboard |
| Base datos | Railway    | PostgreSQL gestionado    |

> ⚠️ **Acción manual requerida en Railway Dashboard:**
> Settings → Source → Root Directory → cambiar `/mcp` por `/backend-railway`
> El comando de inicio es: `uvicorn main:app --host 0.0.0.0 --port 8080`

---

## 🛠️ Desarrollo Local

### 1. Arrancar la base de datos local (Docker)

```bash
docker-compose up -d
```

Esto levanta PostgreSQL en `localhost:5432` con la BD `coachdb`.

### 2. Herramienta de administración (Claude Desktop)

Abre **Claude Desktop** — el servidor MCP `Culturismo-Admin` se conecta automáticamente a la BD local y te permite:

- Ver estadísticas de conocimiento cargado
- Buscar y añadir bloques de conocimiento
- Ver logs de consultas
- Ejecutar consultas SQL de inspección

> Configurado en `claude_desktop_config.json` → apunta a `local-testing/admin_mcp.py`

### 3. Ingestar nuevo conocimiento

```bash
# Desde la raíz del proyecto, con el Docker corriendo:
python backend-railway/scripts/smart_ingest_pro.py ruta/al/archivo.pdf
```

---

## 🔒 Seguridad

- `.env` → **nunca** sube a GitHub (contiene claves API y credenciales)
- `local-testing/` → **nunca** sube a GitHub (herramientas internas)
- `data/` → **nunca** sube a GitHub (datos de BD)
