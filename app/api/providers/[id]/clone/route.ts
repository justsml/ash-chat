import { NextResponse } from 'next/server';
import { cloneProviderConfig } from '@/lib/ai/providers'; // Assuming this is the correct path

// Helper function to get user ID (replace with your actual auth implementation)
async function getUserIdFromRequest(req: Request): Promise<string | null> {
  // Implement your authentication logic here.
  // This is a placeholder.  Replace with your actual authentication method.
  const userId = req.headers.get('x-user-id');
  return userId;
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { id } = params;
    const { newName } = await req.json();

    if (!newName) {
      return new NextResponse(JSON.stringify({ error: 'Bad Request', details: 'Missing newName in request body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const clonedConfig = await cloneProviderConfig(userId, id, newName);

    return new NextResponse(JSON.stringify(clonedConfig), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Error cloning provider config:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal Server Error', details: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}