/**
 * Environment variable validation and configuration
 * This file ensures safe configuration fallback
 */

// Export validated configuration
export const config = {
  // Si existe la variable, úsala. Si no, usa localhost para desarrollo.
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'Culturismo AI',
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
} as const;

// Validación suave: Solo avisa en consola si falta la variable en producción
if (!process.env.NEXT_PUBLIC_BACKEND_URL && process.env.NODE_ENV === 'production') {
  console.warn(
    '⚠️ ADVERTENCIA: NEXT_PUBLIC_BACKEND_URL no está definida. ' +
    'La aplicación intentará conectarse a localhost, lo cual fallará en Vercel.'
  );
}