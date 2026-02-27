import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config/env';

async function getAuthToken(request: NextRequest): Promise<string | null> {
  return request.cookies.get('auth_token')?.value || null;
}

export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken(request);
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const response = await fetch(`${config.backendUrl}/chat/history`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Failed to fetch chat history' }));
      if (response.status === 401) {
        const res = NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        res.cookies.delete('auth_token');
        return res;
      }
      return NextResponse.json({ error: errorData.detail || 'Failed to fetch chat history' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('Chat history GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = await getAuthToken(request);
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const response = await fetch(`${config.backendUrl}/chat/history`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Failed to clear chat history' }));
      if (response.status === 401) {
        const res = NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        res.cookies.delete('auth_token');
        return res;
      }
      return NextResponse.json({ error: errorData.detail || 'Failed to clear chat history' }, { status: response.status });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error('Chat history DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
