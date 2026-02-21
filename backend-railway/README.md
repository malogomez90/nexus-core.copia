# ⚙️ backend-railway — API FastAPI (PRODUCCIÓN)

> ⚠️ **PRODUCCIÓN** — Este código se despliega automáticamente en **Railway** con cada `git push`.

---

## Contenido

```
backend-railway/
├── main.py              # Punto de entrada FastAPI (rutas principales)
├── db.py                # Conexión a PostgreSQL
├── auth_utils.py        # JWT y autenticación
├── expert_query.py      # Lógica de consulta al LLM (Claude)
├── search_service.py    # Búsqueda semántica en knowledge_blocks
├── schemas_ingesta.py   # Schemas Pydantic para ingesta de datos
├── requirements.txt     # Dependencias de producción
└── scripts/
    ├── setup_db.py          # Crear tablas desde cero
    ├── migrations.py        # Migraciones de esquema
    ├── smart_ingest_pro.py  # Ingestar PDFs/documentos a la BD
    ├── smart_ingest_claude.py
    ├── seed_knowledge.py    # Datos iniciales de prueba
    ├── recharge_user.py     # Recargar créditos de usuario
    └── add_fuzzy_search_indexes.py
```

---

## Despliegue en Railway

El despliegue es **automático** al hacer push a GitHub.

**Comando de inicio configurado en Railway:**
```
uvicorn main:app --host 0.0.0.0 --port 8080
```

> ⚠️ **ACCIÓN REQUERIDA en Railway Dashboard:**
> Settings → Source → **Root Directory** debe ser `/backend-railway`
> (antes era `/mcp` — hay que actualizarlo manualmente)

**Variables de entorno en Railway** (configuradas en el dashboard):
- `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_HOST`, `DB_PORT`
- `ANTHROPIC_API_KEY`
- `SECRET_KEY`, `ACCESS_TOKEN_EXPIRE_MINUTES`
- `BRAVE_API_KEY`

---

## Desarrollo

Para modificar el backend:
1. Edita los archivos aquí
2. Haz `git push` → Railway redespliega automáticamente (~1 min)
3. Verifica en los logs de Railway que arrancó correctamente

> 🔒 **No toques** `venv/` — es el entorno virtual de producción gestionado por Railway.
