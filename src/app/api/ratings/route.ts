import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const toUserId = searchParams.get('toUserId');
  const query = toUserId
    ? `?toUserId=${encodeURIComponent(toUserId)}`
    : '';

  try {
    const upstream = await fetch(`${DOTNET_API_URL}/api/ratings${query}`, {
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Failed to load ratings from backend API.' },
        { status: upstream.status }
      );
    }

    const ratings = await upstream.json();
    return NextResponse.json({ ratings });
  } catch (error) {
    console.error('Failed to load ratings:', error);
    return NextResponse.json(
      { error: 'Failed to load ratings from backend API.' },
      { status: 500 }
    );
  }
}
