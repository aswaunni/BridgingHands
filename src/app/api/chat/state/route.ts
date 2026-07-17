import { NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

const messageSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  senderId: z.string(),
  text: z.string(),
  timestamp: z.string(),
  read: z.boolean(),
});

const conversationSchema = z.object({
  id: z.string(),
  participantIds: z.array(z.string()),
  requestId: z.string(),
  lastMessage: messageSchema.nullable().optional(),
});

const replaceSchema = z.object({
  conversations: z.array(conversationSchema),
  messages: z.array(messageSchema),
});

export async function GET() {
  try {
    const upstream = await fetch(`${DOTNET_API_URL}/api/chat/state`, {
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Failed to load chat state from backend API.' },
        { status: upstream.status }
      );
    }

    const state = await upstream.json();
    return NextResponse.json(state);
  } catch (error) {
    console.error('Failed to load chat state:', error);
    return NextResponse.json(
      { error: 'Failed to load chat state from backend API.' },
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
        { error: 'Invalid chat payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${DOTNET_API_URL}/api/chat/state`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    });

    if (!upstream.ok) {
      const details = await upstream.text();
      return NextResponse.json(
        { error: 'Failed to save chat state to backend API.', details },
        { status: upstream.status }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to save chat state:', error);
    return NextResponse.json(
      { error: 'Failed to save chat state to backend API.' },
      { status: 500 }
    );
  }
}
