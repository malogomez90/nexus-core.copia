# TODO - Proyecto Culturismo AI

Documento generado por: Qwen Code
Fecha: domingo, 15 de febrero de 2026

## Mejoras de Código

### Frontend
- [ ] **Optimización de rendimiento**: Implementar lazy loading para componentes no críticos
- [ ] **Manejo de errores**: Mejorar la cobertura de error boundaries en componentes hijos
- [ ] **Tipado**: Añadir tipos más estrictos en componentes y utilidades
- [ ] **Accesibilidad**: Añadir etiquetas ARIA adicionales y mejorar navegación por teclado — considerar **Radix UI** (componentes headless accesibles: modales, dropdowns, toasts) para reemplazar HTML básico actual
- [ ] **Streaming de respuestas**: Implementar streaming token a token con **Vercel AI SDK** (`ai` package + hook `useChat`) consumiendo el endpoint `/search-stream` ya existente en el backend — mejora UX mostrando la respuesta en tiempo real como ChatGPT
- [ ] **SEO**: Añadir metadatos dinámicos para compartir en redes sociales
- [ ] **Internacionalización**: Preparar la aplicación para múltiples idiomas
- [ ] **Testing**: Añadir pruebas unitarias y de integración para componentes críticos

### Backend
- [ ] **Validación de entrada**: Añadir validación más estricta para todos los endpoints
- [ ] **Logging**: Implementar logging estructurado con niveles adecuados
- [ ] **Seguridad**: Añadir protección contra ataques comunes (SQL injection, XSS, etc.)
- [ ] **Rate limiting**: Implementar límites de tasa para proteger contra abuso — usar **Upstash Redis** (serverless, sin infraestructura propia) integrado con el sistema de usuarios JWT existente (ej: 20 consultas/hora en plan gratuito, protege cuota de Anthropic API)
- [ ] **Documentación**: Mejorar la documentación de la API con ejemplos
- [ ] **Testing**: Añadir pruebas unitarias y de integración para endpoints críticos

## Errores Detectados

### Frontend
- [ ] **Persistencia de sesión**: Verificar comportamiento de sesión en diferentes navegadores
- [ ] **Compatibilidad**: Verificar compatibilidad con navegadores antiguos
- [ ] **Errores de consola**: Investigar y resolver mensajes de error en consola

### Backend
- [ ] **Gestión de conexiones**: Verificar cierre adecuado de conexiones a la base de datos
- [ ] **Errores de concurrencia**: Asegurar que las operaciones de base de datos sean seguras en entornos concurrentes
- [ ] **Gestión de memoria**: Monitorear uso de memoria en operaciones intensivas

## Funcionalidades Adicionales
- [ ] **Dashboard de administración**: Crear interfaz para gestionar usuarios y créditos
- [ ] **Historial de consultas**: Permitir a los usuarios ver su historial de búsquedas
- [ ] **Notificaciones**: Implementar sistema de notificaciones para eventos importantes
- [ ] **Integración con terceros**: Añadir posibilidad de conectar con otras plataformas
- [ ] **Exportación de datos**: Permitir a los usuarios exportar sus datos
- [ ] **Personalización**: Añadir opciones de personalización de la interfaz

## Mantenimiento
- [ ] **Actualización de dependencias**: Revisar y actualizar dependencias regularmente
- [ ] **Revisión de código**: Realizar revisiones periódicas de código para mantener calidad
- [ ] **Monitoreo**: Implementar herramientas de monitoreo para detectar problemas en producción
- [ ] **Backup**: Establecer proceso de backup para la base de datos