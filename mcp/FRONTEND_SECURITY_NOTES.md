# Documentación de Conexión Segura (Frontend Next.js)

## 1. Estrategia de Autenticación
El backend de FastAPI implementa la autenticación mediante **JSON Web Tokens (JWT)**, siguiendo el flujo **OAuth2 Password Flow** para la obtención del token.

## 2. Flujo de Autenticación para Next.js

### A. Solicitud de Token (Login)

1.  El frontend realiza una petición POST al endpoint `/token` del backend.
    *   **Endpoint:** `[BACKEND_BASE_URL]/token`
    *   **Método:** `POST`
    *   **Body (Form Data):**
        *   `username`: Email del usuario.
        *   `password`: Contraseña del usuario.
2.  El backend devuelve un objeto JSON si el login es exitoso:
    \`\`\`json
    {
        "access_token": "eyJhbGciOiJIUzI1Ni...",
        "token_type": "bearer"
    }
    \`\`\`
3.  El frontend **debe almacenar** el `access_token` de forma segura (e.g., en Cookies HTTP Only si se usa Next.js API Routes, o en `localStorage` si no se requiere SSR estricto, aunque **Cookies HTTP Only es la opción más segura** para mitigar ataques XSS).

### B. Acceso a Rutas Protegidas (Búsqueda)

Para acceder a cualquier endpoint protegido (como `/users/me` o `/search`), el frontend debe adjuntar el `access_token` en el encabezado `Authorization`.

1.  **Mecanismo:** El frontend debe implementar un **Interceptor** o una función wrapper para todas las peticiones a la API del backend.
2.  **Header Requerido:**
    *   **Clave:** `Authorization`
    *   **Valor:** `Bearer <access_token>` (reemplazando `<access_token>` con el token almacenado).

**Ejemplo de Petición (Conceptual):**

\`\`\`javascript
const token = getStoredJwt(); // Función para recuperar el token
const response = await fetch('[BACKEND_BASE_URL]/search', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': \`Bearer ${token}\` // CLAVE: Adjuntar el token aquí
  },
  body: JSON.stringify({ query: 'Dieta de volumen' })
});

if (response.status === 401) {
    // Manejar expiración/invalidez del token y forzar re-login
}
\`\`\`

## 3. Configuración del Entorno (CORS)

El backend de FastAPI ya ha sido configurado para leer los orígenes de frontend permitidos de la variable de entorno `FRONTEND_URLS`.

El equipo de DevOps o el entorno de producción debe asegurar que la variable `FRONTEND_URLS` esté definida con el dominio final del Next.js:

*   **Variable de Entorno (ejemplo en .env para producción):**
    \`\`\`
    FRONTEND_URLS=https://app.culturismocoach.com
    \`\`\`

---
Con esta configuración y la refactorización del backend, el sistema está arquitectónicamente preparado para el despliegue de un SaaS profesional. El único paso restante es la integración real con Brave Search.
