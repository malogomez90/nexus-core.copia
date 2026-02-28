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
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_ID_MONTHLY`
- `STRIPE_PRICE_ID_ANNUAL`
- `FRONTEND_URL`

Opcionales recomendadas para control de consumo:
- `STRIPE_TRIAL_DAYS` (default `7`)
- `TRIAL_CREDITS` (default `40`)
- `MONTHLY_CREDITS` (default `300`)
- `ANNUAL_MONTHLY_EQUIVALENT_CREDITS` (default `400`)
- `ANTHROPIC_INPUT_COST_PER_MILLION` (default `3.0`)
- `ANTHROPIC_OUTPUT_COST_PER_MILLION` (default `15.0`)
- `REFERRAL_COMMISSION_RATE` (default `0.25` = 25% recurrente)

### Referidos recurrentes
- Cada usuario tiene un `referral_code` único.
- En registro se puede indicar `referral_code` para quedar vinculado al referidor.
- En cada `invoice.paid` de Stripe del referido, se registra comisión en `referral_commissions` y se incrementa `users.referral_balance_cents` del referidor.
- Endpoint de consulta: `GET /referrals/me`.

---

## Desarrollo

Para modificar el backend:
1. Edita los archivos aquí
2. Haz `git push` → Railway redespliega automáticamente (~1 min)
3. Verifica en los logs de Railway que arrancó correctamente

> 🔒 **No toques** `venv/` — es el entorno virtual de producción gestionado por Railway.
