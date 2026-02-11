// frontend/src/app/utils/api.ts
// Secure API client using HTTP-only cookies for authentication

// --- Interfaces ---
export interface Source {
  title: string;
  pages: string;
  content?: string;
}

export type ResultItem = [string, string, string, any];

export interface SearchResponse {
  answer: string;
  credits_remaining: number;
  results: ResultItem[];
  sources?: Source[];
  technical_data?: Record<string, any>;
}

export interface User {
  username: string;
  email: string;
  credits_remaining: number;
}

// --- Configuración de URL ---
// Centralizamos la URL para que todas las funciones apunten a Railway
const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://nexus-core-production-8503.up.railway.app';

// Configuración base para fetch con cookies (CORS)
const fetchConfig: RequestInit = {
  credentials: 'include', // CRÍTICO: Permite el envío de cookies entre Vercel y Railway
};

/**
 * Authentication API - Login
 */
export async function login(username: string, password: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    ...fetchConfig,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
    throw new Error(errorData.error || 'Login failed');
  }
}

/**
 * Authentication API - Register
 */
export async function register(username: string, email: string, password: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    ...fetchConfig,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      username, 
      email, 
      password, 
      full_name: username // ✅ Soluciona error 422 del backend
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Error al registrar usuario');
  }
}

/**
 * Authentication API - Logout
 */
export async function logout(): Promise<void> {
  const response = await fetch(`${API_URL}/api/auth/logout`, {
    ...fetchConfig,
    method: 'POST',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Logout failed' }));
    throw new Error(errorData.error || 'Logout failed');
  }
}

/**
 * Get current user profile
 */
export async function getCurrentUser(): Promise<User> {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    ...fetchConfig,
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }

  return response.json();
}

// --- Helper Functions para Errores ---

async function handleErrorResponse(response: Response): Promise<void> {
  const errorBody = await response.json().catch(() => null);

  if (response.status === 401) {
    throw new Error("Unauthorized: Token inválido o expirado.");
  } else if (response.status === 402) {
    const isCreditsError = errorBody?.error?.toLowerCase().includes("credits") || errorBody?.error?.includes("créditos");
    throw new Error(isCreditsError ? "INSUFFICIENT_CREDITS" : (errorBody?.error || "Payment Required"));
  } else {
    throw new Error(errorBody?.error || `Error en el backend: ${response.statusText}`);
  }
}

function handleFetchError(error: unknown): never {
  if (error instanceof Error && error.message === "INSUFFICIENT_CREDITS") throw error;
  console.error("Fallo en la operación:", error);
  throw new Error(error instanceof Error ? error.message : 'Error desconocido');
}

/**
 * Non-streaming search
 */
export async function search(query: string): Promise<SearchResponse> {
  try {
    const response = await fetch(`${API_URL}/api/search`, {
      ...fetchConfig,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) await handleErrorResponse(response);
    return response.json();
  } catch (error) {
    handleFetchError(error);
  }
}

// --- Refactorización para reducir Complejidad Cognitiva (SonarLint) ---

/**
 * Procesa una línea individual de SSE (Server-Sent Events)
 */
function handleSSEData(
  line: string, 
  onText: (c: string) => void, 
  onMeta: (m: any) => void, 
  onErr: (e: string) => void
): boolean {
  if (!line.startsWith('data: ')) return false;
  
  try {
    const data = JSON.parse(line.slice(6));
    if (data.type === 'text') onText(data.content);
    else if (data.type === 'metadata') onMeta(data);
    else if (data.type === 'error') { onErr(data.content); return true; }
    else if (data.type === 'done') return true;
  } catch (e) {
    console.error('Error parsing SSE:', e);
  }
  return false;
}

/**
 * Streaming search con SSE refactorizado
 */
export async function searchStream(
  query: string,
  onTextChunk: (chunk: string) => void,
  onMetadata: (metadata: any) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    const response = await fetch(`${API_URL}/api/search-stream`, {
      ...fetchConfig,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    if (!response.ok || !response.body) {
      onError(`Error: ${response.status} - No se pudo conectar con el servidor`);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const shouldStop = handleSSEData(line, onTextChunk, onMetadata, onError);
        if (shouldStop) { reader.releaseLock(); return; }
      }
    }
    reader.releaseLock();
  } catch (error) {
    onError(error instanceof Error ? error.message : 'Streaming error');
  }
}