import { NextResponse } from 'next/server';
import {
  listProviderConfigs,
  createProviderConfig,
} from '@/lib/ai/providers';

// Helper function to get user ID (replace with your actual auth implementation)
async function getUserIdFromRequest(req: Request): Promise<string | null> {
  // Implement your authentication logic here.
  // This is a placeholder.  Replace with your actual authentication method.
  // For example, you might use cookies, headers, or a session.
  // Example using a hypothetical header:
  const userId = req.headers.get('x-user-id');
  return userId;
}

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const configs = await listProviderConfigs(userId);
    return new NextResponse(JSON.stringify(configs), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Error listing provider configs:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal Server Error', details: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await req.json();
    if (!data) {
      return new NextResponse(JSON.stringify({ error: 'Bad Request', details: 'Missing request body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const newConfig = await createProviderConfig(userId, data);
    return new NextResponse(JSON.stringify(newConfig), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Error creating provider config:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal Server Error', details: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}