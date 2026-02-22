import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config/env';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const response = await fetch(`${config.backendUrl}/create-portal-session`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ detail: 'Portal failed' }));
      return NextResponse.json({ error: err.detail || 'Portal failed' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Stripe portal error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
