// frontend/src/app/utils/api.ts
// Secure API client using HTTP-only cookies for authentication

// Interface para la estructura de una fuente
export interface Source {
  title: string;
  pages: string;
  content?: string;
}

// Interface para la estructura simplificada de un resultado de fuente (mantenida por compatibilidad)
export type ResultItem = [string, string, string, any];

// Interface para la estructura de la respuesta de búsqueda
export interface SearchResponse {
  answer: string;
  credits_remaining: number;
  results: ResultItem[];
  sources?: Source[];
  technical_data?: Record<string, any>;
}

// Interface para User data
export interface User {
  username: string;
  email: string;
  credits_remaining: number;
}

/**
 * Authentication API - Login
 * Uses HTTP-only cookies for secure token storage
 */
export async function login(username: string, password: string): Promise<void> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
    throw new Error(errorData.error || 'Login failed');
  }
}

/**
 * Authentication API - Register
 * Automatically logs in after successful registration
 */
export async function register(username: string, email: string, password: string): Promise<void> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, email, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Registration failed' }));
    throw new Error(errorData.error || 'Registration failed');
  }
}

/**
 * Authentication API - Logout
 * Clears the HTTP-only cookie
 */
export async function logout(): Promise<void> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Logout failed' }));
    throw new Error(errorData.error || 'Logout failed');
  }
}

/**
 * Get current user profile with credits
 * IMPORTANT: This syncs with backend's credits_remaining field (Rule #2)
 */
export async function getCurrentUser(): Promise<User> {
  const response = await fetch('/api/auth/me', {
    method: 'GET',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to fetch user' }));
    throw new Error(errorData.error || 'Failed to fetch user');
  }

  return response.json();
}

// Helper function to handle error responses
async function handleErrorResponse(response: Response): Promise<void> {
  const errorBody = await response.json().catch(() => null);

  if (response.status === 401) {
    throw new Error("Unauthorized: Token inválido o expirado.");
  } else if (response.status === 402) {
    if (errorBody?.error?.includes("créditos") || errorBody?.error?.includes("credits")) {
      throw new Error("INSUFFICIENT_CREDITS");
    }
    throw new Error(errorBody?.error || `Error 402: ${response.statusText}`);
  } else if (errorBody?.error) {
    throw new Error(errorBody.error);
  } else {
    throw new Error(`Error en el backend: ${response.statusText} (${response.status})`);
  }
}

// Helper function to handle fetch errors
function handleFetchError(error: unknown): never {
  if (error instanceof Error && error.message === "INSUFFICIENT_CREDITS") {
    throw error;
  }

  console.error("Fallo en la operación de búsqueda:", error);
  if (error instanceof Error) {
    throw error;
  }

  throw new Error(`Fallo de red o conexión: ${error instanceof Error ? error.message : 'Error desconocido'}`);
}

/**
 * Non-streaming search
 * Authentication is handled via HTTP-only cookies
 */
export async function search(query: string): Promise<SearchResponse> {
  try {
    const response = await fetch('/api/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      await handleErrorResponse(response);
    }

    return response.json();
  } catch (error) {
    handleFetchError(error);
  }
}

/**
 * Streaming search with Server-Sent Events
 * CRITICAL: Maintains word-by-word streaming (Rule #3)
 * Authentication is handled via HTTP-only cookies
 *
 * @param query The search query
 * @param onTextChunk Callback for each text chunk (word-by-word)
 * @param onMetadata Callback for metadata (results, credits_remaining, sources, technical_data)
 * @param onError Callback for errors
 */
export async function searchStream(
  query: string,
  onTextChunk: (chunk: string) => void,
  onMetadata: (metadata: { results: ResultItem[], credits_remaining: number, sources?: Source[], technical_data?: Record<string, any> }) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    const response = await fetch('/api/search-stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      onError(`Error: ${response.status} - ${errorData}`);
      return;
    }

    if (!response.body) {
      onError('No response body');
      return;
    }

    // Stream reader - maintains word-by-word streaming
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process complete lines (SSE format)
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const dataStr = line.slice(6); // Remove 'data: ' prefix
              const data = JSON.parse(dataStr);

              switch (data.type) {
                case 'text':
                  onTextChunk(data.content);
                  break;
                case 'metadata':
                  onMetadata({
                    results: data.results,
                    credits_remaining: data.credits_remaining,
                    sources: data.sources,
                    technical_data: data.technical_data
                  });
                  break;
                case 'error':
                  onError(data.content);
                  return;
                case 'done':
                  return; // Stream completed successfully
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    console.error('Streaming search error:', error);
    onError(error instanceof Error ? error.message : 'Unknown error occurred');
  }
}
