export interface Source {
  title: string;
  pages: string;
  content?: string;
}

export type ResultItem =
  | [string, string, string, unknown]
  | {
      source?: string;
      section?: string;
      content?: string;
      [key: string]: unknown;
    };

export interface StreamMetadata {
  results?: ResultItem[];
  credits_remaining: number;
  technical_data?: Record<string, unknown>;
}

export interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatHistoryResponse {
  chat_history: ChatHistoryMessage[];
}

export interface User {
  username: string;
  email: string;
  credits_remaining: number;
  subscription_tier?: string;
}

export async function login(email: string, password: string): Promise<void> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
    throw new Error(errorData.error || 'Login failed');
  }
}

export async function register(username: string, email: string, password: string, referralCode?: string): Promise<void> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password, referral_code: referralCode || null }),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Error al registrar usuario' }));
    throw new Error(errorData.error || 'Error al registrar usuario');
  }
}

export async function logout(): Promise<void> {
  const response = await fetch('/api/auth/logout', { method: 'POST' });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Logout failed' }));
    throw new Error(errorData.error || 'Logout failed');
  }
}

export async function getCurrentUser(): Promise<User> {
  const response = await fetch('/api/auth/me');
  if (!response.ok) throw new Error('Failed to fetch user');
  return response.json();
}

function handleSSEData(
  line: string,
  onText: (c: string) => void,
  onMeta: (m: StreamMetadata) => void,
  onErr: (e: string) => void
): boolean {
  if (!line.startsWith('data: ')) return false;
  try {
    const data = JSON.parse(line.slice(6));
    if (data.type === 'text') onText(data.content);
    else if (data.type === 'metadata') onMeta(data);
    else if (data.type === 'error') { onErr(data.content); return true; }
    else if (data.type === 'done') return true;
  } catch {
    // Malformed SSE line — skip
  }
  return false;
}

export async function searchStream(
  query: string,
  chatHistory: ChatHistoryMessage[],
  onTextChunk: (chunk: string) => void,
  onMetadata: (metadata: StreamMetadata) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    const response = await fetch('/api/search-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, chat_history: chatHistory }),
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

export async function createCheckoutSession(plan: 'monthly' | 'annual' = 'monthly'): Promise<string> {
  const response = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plan }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Checkout failed' }));
    throw new Error(err.error || 'Checkout failed');
  }
  const data = await response.json();
  return data.url;
}

export async function createPortalSession(): Promise<string> {
  const response = await fetch('/api/stripe/portal', { method: 'POST' });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Portal failed' }));
    throw new Error(err.error || 'Portal failed');
  }
  const data = await response.json();
  return data.url;
}

export async function getChatHistory(): Promise<ChatHistoryMessage[]> {
  const response = await fetch('/api/chat/history', { method: 'GET' });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to fetch chat history' }));
    throw new Error(errorData.error || 'Failed to fetch chat history');
  }
  const data = (await response.json()) as ChatHistoryResponse;
  return Array.isArray(data.chat_history) ? data.chat_history : [];
}

export async function clearChatHistory(): Promise<void> {
  const response = await fetch('/api/chat/history', { method: 'DELETE' });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to clear chat history' }));
    throw new Error(errorData.error || 'Failed to clear chat history');
  }
}
