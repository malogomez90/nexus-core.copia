import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config/env';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password, email, full_name, referral_code } = body;

    if (!username || !password || !email) {
      return NextResponse.json(
        { error: 'Username, email, and password are required' },
        { status: 400 }
      );
    }

    // Call backend register endpoint
    const response = await fetch(`${config.backendUrl}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        full_name: full_name || username,
        referral_code: referral_code || null,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Registration failed' }));
      const detail = errorData?.detail;
      const backendError = Array.isArray(detail)
        ? detail
            .map((item) => (typeof item === 'string' ? item : item?.msg || item?.message))
            .filter(Boolean)
            .join(', ')
        : typeof detail === 'string'
          ? detail
          : detail?.message;

      return NextResponse.json(
        {
          error:
            response.status === 422
              ? backendError || 'Validation error'
              : backendError || 'Registration failed',
        },
        { status: response.status }
      );
    }

    const userData = await response.json();

    // After successful registration, log the user in automatically
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const loginResponse = await fetch(`${config.backendUrl}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    });

    if (!loginResponse.ok) {
      // Registration succeeded but login failed - still return success
      return NextResponse.json(
        { message: 'Registration successful. Please log in.', user: userData },
        { status: 201 }
      );
    }

    const loginData = await loginResponse.json();
    const token = loginData.access_token;

    // Create response with HTTP-only cookie
    const res = NextResponse.json(
      { message: 'Registration and login successful', user: userData },
      { status: 201 }
    );

    // Set HTTP-only cookie with the token
    res.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return res;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
