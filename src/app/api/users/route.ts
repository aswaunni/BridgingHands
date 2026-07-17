import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

export async function GET() {
  try {
    const upstream = await fetch(`${DOTNET_API_URL}/api/users`, {
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Failed to load users from backend API.' },
        { status: upstream.status }
      );
    }

    const users = await upstream.json();
    return NextResponse.json({ users });
  } catch (error) {
    console.error('Failed to load users:', error);
    return NextResponse.json(
      { error: 'Failed to load users from backend API.' },
      { status: 500 }
    );
  }
}
