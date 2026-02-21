import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config/env';

export async function GET(request: NextRequest) {
  try {
    // Get token from HTTP-only cookie
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Call backend /users/me endpoint with the token
    const response = await fetch(`${config.backendUrl}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Token is invalid or expired - clear the cookie
        const res = NextResponse.json(
          { error: 'Invalid or expired token' },
          { status: 401 }
        );
        res.cookies.delete('auth_token');
        return res;
      }

      const errorData = await response.json().catch(() => ({ detail: 'Failed to fetch user data' }));
      return NextResponse.json(
        { error: errorData.detail || 'Failed to fetch user data' },
        { status: response.status }
      );
    }

    const userData = await response.json();

    // Map backend fields to frontend interface (full_name -> username)
    return NextResponse.json({
      username: userData.full_name,
      email: userData.email,
      credits_remaining: userData.credits_remaining,
      subscription_tier: userData.subscription_tier,
    }, { status: 200 });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
