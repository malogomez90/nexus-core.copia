import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Create response
    const res = NextResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 }
    );

    // Delete the auth_token cookie
    res.cookies.delete('auth_token');

    return res;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
