import { NextResponse } from 'next/server';
import { z } from 'zod';

export const runtime = 'nodejs';

const DOTNET_API_URL =
  process.env.DOTNET_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

const updateRequestSchema = z.object({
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
  userId: z.string().min(1),
});

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const { requestId } = await params;
    const body = await req.json();
    const parsed = updateRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { userId, ...updatePayload } = parsed.data;

    const upstream = await fetch(`${DOTNET_API_URL}/api/requests/${requestId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
      },
      body: JSON.stringify(updatePayload),
    });

    if (!upstream.ok) {
      const contentType = upstream.headers.get('content-type') ?? '';
      const details = contentType.includes('application/json')
        ? await upstream.json()
        : await upstream.text();
      return NextResponse.json(
        { error: 'Failed to update request in backend API.', details },
        { status: upstream.status }
      );
    }

    const updated = await upstream.json();
    return NextResponse.json({ request: updated });
  } catch (error) {
    console.error('Failed to update request:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    const isConnectivityIssue =
      message.includes('ECONNREFUSED') || message.includes('fetch failed');
    return NextResponse.json(
      {
        error: isConnectivityIssue
          ? 'Backend API is not reachable.'
          : 'Failed to update request in backend API.',
        details: message,
      },
      { status: isConnectivityIssue ? 503 : 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  try {
    const { requestId } = await params;
    const userId = req.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing user id for delete operation.' },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${DOTNET_API_URL}/api/requests/${requestId}`, {
      method: 'DELETE',
      headers: {
        'x-user-id': userId,
      },
    });

    if (!upstream.ok) {
      const contentType = upstream.headers.get('content-type') ?? '';
      const details = contentType.includes('application/json')
        ? await upstream.json()
        : await upstream.text();
      return NextResponse.json(
        { error: 'Failed to delete request in backend API.', details },
        { status: upstream.status }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Failed to delete request:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    const isConnectivityIssue =
      message.includes('ECONNREFUSED') || message.includes('fetch failed');
    return NextResponse.json(
      {
        error: isConnectivityIssue
          ? 'Backend API is not reachable.'
          : 'Failed to delete request in backend API.',
        details: message,
      },
      { status: isConnectivityIssue ? 503 : 500 }
    );
  }
}
