# Culturismo AI - Frontend

Asistente inteligente con IA para entrenamiento, nutrición y suplementación deportiva. Frontend desarrollado con Next.js 16, React 19, TypeScript y Tailwind CSS v4.

## 🚀 Características

- ✅ **Autenticación Segura**: HTTP-only cookies con JWT
- ✅ **Chat con IA**: Interfaz de chat con respuestas en tiempo real
- ✅ **Persistencia**: Historial de chat guardado en localStorage
- ✅ **Streaming**: Respuestas palabra por palabra (Server-Sent Events)
- ✅ **Sistema de Créditos**: Contador en tiempo real sincronizado con backend
- ✅ **Error Boundaries**: Manejo gracioso de errores
- ✅ **Responsive Design**: Optimizado para móvil y desktop
- ✅ **Tailwind CSS v4**: Estilos modernos con el bloque @theme

## 📋 Requisitos Previos

- Node.js 18+
- npm, yarn, pnpm o bun
- Backend FastAPI corriendo (por defecto en `http://localhost:8000`)

## ⚙️ Configuración

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Backend API URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

# App Configuration (Opcional)
NEXT_PUBLIC_APP_NAME=Culturismo AI
NEXT_PUBLIC_APP_VERSION=1.0.0
```

**Nota**: El archivo `.env.example` incluye una plantilla con todas las variables necesarias.

### 3. Verificar Backend

Asegúrate de que el backend FastAPI esté corriendo en el puerto especificado:

```bash
# En el directorio del backend
cd ../backend
python -m uvicorn main:app --reload
```

## 🏃 Desarrollo

### Modo Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

### Características del Modo Desarrollo

- Hot reload automático
- Fast Refresh de React
- Error overlay en el navegador
- Logs detallados en consola

## 🏗️ Build y Producción

### Build de Producción

```bash
npm run build
```

Este comando:
1. Valida las variables de entorno requeridas
2. Compila TypeScript
3. Ejecuta ESLint
4. Genera los archivos optimizados en `.next/`

### Iniciar Servidor de Producción

```bash
npm run start
```

El servidor escuchará en `http://localhost:3000` por defecto.

### Linting

```bash
npm run lint
```

## 🔒 Seguridad

### Autenticación

La aplicación usa **HTTP-only cookies** para almacenar tokens JWT de forma segura:

- ✅ No accesible desde JavaScript (protección XSS)
- ✅ Automáticamente incluido en requests
- ✅ Expiración de 7 días
- ✅ SameSite=Lax para protección CSRF

### Endpoints de Autenticación

Todos los endpoints de autenticación son manejados via Next.js API Routes:

- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener perfil de usuario

### Endpoints de Búsqueda

- `POST /api/search` - Búsqueda sin streaming
- `POST /api/search-stream` - Búsqueda con streaming (SSE)

## 🌐 Despliegue

### Vercel (Recomendado)

1. Conecta tu repositorio en [Vercel](https://vercel.com)
2. Configura las variables de entorno:
   - `NEXT_PUBLIC_BACKEND_URL`: URL de tu backend en producción
3. Despliega automáticamente con cada push

### Docker

```dockerfile
# Dockerfile
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_PUBLIC_BACKEND_URL=https://tu-backend.com
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

Construir y ejecutar:

```bash
docker build -t culturismo-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_BACKEND_URL=https://tu-backend.com culturismo-frontend
```

### VPS / Server Tradicional

```bash
# 1. Clonar repositorio
git clone <tu-repo>
cd frontend

# 2. Instalar dependencias
npm install

# 3. Crear .env.local con URL de producción
echo "NEXT_PUBLIC_BACKEND_URL=https://tu-backend.com" > .env.local

# 4. Build
npm run build

# 5. Iniciar con PM2 (recomendado)
npm install -g pm2
pm2 start npm --name "culturismo-frontend" -- start

# 6. Configurar reverse proxy (Nginx)
```

Ejemplo de configuración Nginx:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts      # Endpoint de login
│   │   │   │   ├── register/route.ts   # Endpoint de registro
│   │   │   │   ├── logout/route.ts     # Endpoint de logout
│   │   │   │   └── me/route.ts         # Endpoint de perfil
│   │   │   ├── search/route.ts         # Búsqueda sin streaming
│   │   │   └── search-stream/route.ts  # Búsqueda con streaming
│   │   ├── dashboard/
│   │   │   └── page.tsx                # Página de búsqueda
│   │   ├── utils/
│   │   │   └── api.ts                  # Cliente de API
│   │   ├── globals.css                 # Estilos globales (Tailwind v4)
│   │   ├── layout.tsx                  # Layout raíz
│   │   ├── page.tsx                    # Página principal (chat)
│   │   └── MessageContent.tsx          # Componente de markdown
│   ├── components/
│   │   └── ErrorBoundary.tsx           # Manejo de errores
│   └── config/
│       └── env.ts                      # Validación de variables
├── .env.local                          # Variables de entorno (no commitear)
├── .env.example                        # Template de variables
├── package.json                        # Dependencias y scripts
├── tsconfig.json                       # Configuración TypeScript
├── next.config.ts                      # Configuración Next.js
└── README.md                           # Este archivo
```

## 🎨 Tailwind CSS v4

**Regla Importante**: Este proyecto usa Tailwind CSS v4. **NO** crees archivos `tailwind.config.js`.

Para personalizar colores, fuentes u otros tokens de diseño, usa el bloque `@theme` en `src/app/globals.css`:

```css
@theme {
  --color-primary: #3b82f6;
  --font-sans: "Geist Sans", sans-serif;
}
```

## 🔧 Troubleshooting

### Error: "Missing required environment variable"

Asegúrate de tener el archivo `.env.local` con `NEXT_PUBLIC_BACKEND_URL` configurado.

### Error: "Failed to fetch"

Verifica que:
1. El backend esté corriendo
2. La URL del backend sea correcta
3. CORS esté configurado en el backend para permitir el dominio del frontend

### Sesión se pierde al refrescar

Esto es normal si:
- Estás en modo desarrollo y reinicias el servidor
- La cookie expiró (7 días)
- Las cookies HTTP-only no funcionan (requiere mismo dominio o HTTPS en producción)

### El streaming no funciona

Verifica:
1. El backend soporta Server-Sent Events
2. No hay proxy/CDN bloqueando streaming
3. El navegador soporta EventSource/Fetch Streams

## 📦 Dependencias Principales

- **Next.js 16.1.4**: Framework de React
- **React 19.2.3**: Biblioteca UI
- **TypeScript 5+**: Tipado estático
- **Tailwind CSS 4**: Framework de estilos
- **React Markdown 10.1.0**: Renderizado de markdown

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto es privado. Todos los derechos reservados.

## 📧 Contacto

Para soporte o preguntas, contacta al equipo de desarrollo.

---

Desarrollado con ❤️ usando Next.js y React
