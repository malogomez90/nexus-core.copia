/**
 * Environment variable validation and configuration
 * This file ensures all required environment variables are set
 */

function validateEnv() {
  const required = ['NEXT_PUBLIC_BACKEND_URL'];

  const missing: string[] = [];

  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n${missing.map(k => `  - ${k}`).join('\n')}\n\n` +
      `Please create a .env.local file based on .env.example`
    );
  }
}

// Validate on import
validateEnv();

// Export validated configuration
export const config = {
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'Culturismo AI',
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
} as const;
