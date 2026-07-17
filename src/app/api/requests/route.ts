import { NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

const createRequestSchema = z.object({
  title: z.string().min(10),
  description: z.string().min(20),
  category: z.enum([
    'Errands',
    'Tech',
    'Support',
    'Gardening',
    'Moving',
    'Other',
  ]),
  location: z.string().min(3),
  date: z.string().datetime(),
  createdBy: z.string().optional(),
});

export async function GET() {
  try {
    const upstream = await fetch(`${DOTNET_API_URL}/api/requests`, {
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Failed to load requests from backend API.' },
        { status: upstream.status }
      );
    }

    const payload = (await upstream.json()) as
      | { requests: unknown[] }
      | unknown[];
    const requests = Array.isArray(payload)
      ? payload
      : (payload.requests ?? []);

    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Failed to load requests:', error);
    return NextResponse.json(
      { error: 'Failed to load requests from backend API.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${DOTNET_API_URL}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    });

    if (!upstream.ok) {
      const details = await upstream.text();
      return NextResponse.json(
        { error: 'Failed to create request in backend API.', details },
        { status: upstream.status }
      );
    }

    const created = await upstream.json();
    return NextResponse.json({ request: created }, { status: 201 });
  } catch (error) {
    console.error('Failed to create request:', error);
    return NextResponse.json(
      { error: 'Failed to create request in backend API.' },
      { status: 500 }
    );
  }
}
