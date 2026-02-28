import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config/env';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const plan = body?.plan === 'annual' ? 'annual' : 'monthly';

    const response = await fetch(`${config.backendUrl}/create-checkout-session`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ plan }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ detail: 'Checkout failed' }));
      return NextResponse.json({ error: err.detail || 'Checkout failed' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
