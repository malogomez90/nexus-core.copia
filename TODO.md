# TODO - Proyecto Off-Label Data

Última actualización: 22 de febrero de 2026

## Completado

- [x] **Streaming de respuestas** — Chat principal con SSE token a token
- [x] **Rate limiting** — Upstash Redis (free: 20/h, pro: 100/h)
- [x] **Pagos con Stripe** — Checkout, webhooks, Customer Portal, botón upgrade en sidebar
- [x] **Lazy loading** — Componentes landing con next/dynamic
- [x] **SEO** — Open Graph + Twitter Cards + keywords
- [x] **Validación de entrada** — Pydantic con EmailStr, longitudes, sanitización
- [x] **Seguridad** — Credenciales fuera del código, SECRET_KEY obligatoria, sin info leakage
- [x] **Race condition créditos** — UPDATE atómico con WHERE credits > 0
- [x] **Gestión de conexiones** — try/finally en todos los endpoints
- [x] **Tipado estricto** — Eliminados any, nueva StreamMetadata, unknown en vez de any
- [x] **Dead code** — Eliminados dashboard, AnimatedCounter, search() sin usar, debug prints
- [x] **Auto-scroll** — Chat hace scroll automático al recibir mensajes
- [x] **Accesibilidad básica** — aria-labels en input/botón, aria-hidden en SVGs
- [x] **localStorage seguro** — Parse con try/catch, función reutilizable

## Pendiente para lanzamiento

### Prioridad alta (configuración)
- [ ] **Configurar Upstash Redis** — Crear cuenta, añadir env vars en Railway
- [ ] **Configurar Stripe** — Crear producto 29€/mes, webhooks, env vars
- [ ] **Ejecutar migración** — `python scripts/add_stripe_customer_id.py`

### Prioridad media (mejoras post-lanzamiento)
- [ ] **Logging estructurado** — Reemplazar prints por logger con niveles (info/warn/error)
- [ ] **Error boundaries granulares** — Añadir boundaries en chat, sidebar, landing por separado
- [ ] **Testing** — Tests unitarios para auth, search, pagos (pytest + vitest)
- [ ] **Documentación API** — Mejorar docs de FastAPI con ejemplos

### Prioridad baja (roadmap futuro)
- [ ] **Dashboard de administración** — Gestionar usuarios y créditos
- [ ] **Historial de consultas** — Persistir en BD (actualmente solo localStorage)
- [ ] **Internacionalización** — Soporte multi-idioma
- [ ] **Notificaciones** — Avisos de créditos bajos, mantenimiento
- [ ] **Exportación de datos** — Descargar consultas en PDF/CSV
- [ ] **Monitoreo** — Alertas de caídas y rendimiento
- [ ] **Backups** — Proceso automático para PostgreSQL
