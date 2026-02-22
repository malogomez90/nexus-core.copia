import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config/env';

/**
 * Non-streaming search endpoint
 * This endpoint proxies the request to the backend with authentication
 */
export async function POST(request: NextRequest) {
  try {
    // Get token from HTTP-only cookie
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { query } = body;

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    // Call backend search endpoint
    const response = await fetch(`${config.backendUrl}/search`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Search failed' }));

      // Handle specific error cases
      if (response.status === 401) {
        const res = NextResponse.json(
          { error: 'Invalid or expired token' },
          { status: 401 }
        );
        res.cookies.delete('auth_token');
        return res;
      }

      if (response.status === 402) {
        return NextResponse.json(
          { error: errorData.detail || 'Insufficient credits' },
          { status: 402 }
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          { error: errorData.detail || 'Rate limit exceeded' },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: errorData.detail || 'Search failed' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
