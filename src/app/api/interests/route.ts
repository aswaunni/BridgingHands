import { NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

const interestSchema = z.object({
  userId: z.string(),
  requestId: z.string(),
  status: z.enum(['pending', 'accepted', 'rejected']),
  note: z.string().nullable().optional(),
});

const replaceSchema = z.object({
  interests: z.array(interestSchema),
});

export async function GET() {
  try {
    const upstream = await fetch(`${DOTNET_API_URL}/api/interests`, {
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Failed to load interests from backend API.' },
        { status: upstream.status }
      );
    }

    const payload = (await upstream.json()) as
      | { interests: unknown[] }
      | unknown[];
    const interests = Array.isArray(payload)
      ? payload
      : (payload.interests ?? []);

    return NextResponse.json({ interests });
  } catch (error) {
    console.error('Failed to load interests:', error);
    return NextResponse.json(
      { error: 'Failed to load interests from backend API.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const parsed = replaceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid interests payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${DOTNET_API_URL}/api/interests`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data.interests),
    });

    if (!upstream.ok) {
      const details = await upstream.text();
      return NextResponse.json(
        { error: 'Failed to save interests to backend API.', details },
        { status: upstream.status }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to save interests:', error);
    return NextResponse.json(
      { error: 'Failed to save interests to backend API.' },
      { status: 500 }
    );
  }
}
