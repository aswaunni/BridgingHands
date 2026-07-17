import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

  try {
    const upstream = await fetch(
      `${DOTNET_API_URL}/api/users/${encodeURIComponent(userId)}`,
      { cache: 'no-store' }
    );

    if (!upstream.ok) {
      const details = await upstream.text();
      return NextResponse.json(
        { error: 'Failed to load user from backend API.', details },
        { status: upstream.status }
      );
    }

    const user = await upstream.json();
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Failed to load user:', error);
    return NextResponse.json(
      { error: 'Failed to load user from backend API.' },
      { status: 500 }
    );
  }
}
