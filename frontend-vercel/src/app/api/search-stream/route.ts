import { NextRequest } from 'next/server';
import { config } from '@/config/env';

/**
 * Streaming search endpoint
 * This endpoint proxies the streaming response from the backend while maintaining authentication
 * CRITICAL: Preserves word-by-word streaming (Rule #3)
 */
export async function POST(request: NextRequest) {
  try {
    // Get token from HTTP-only cookie
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'Not authenticated' }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const body = await request.json();
    const { query, chat_history } = body;

    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Call backend search-stream endpoint
    const response = await fetch(`${config.backendUrl}/search-stream`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        chat_history: Array.isArray(chat_history) ? chat_history : [],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Search failed' }));
      return new Response(
        JSON.stringify({ error: errorData.detail || 'Search failed' }),
        {
          status: response.status,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Stream the response back to the client
    // This preserves the word-by-word streaming from the backend
    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Search stream error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
