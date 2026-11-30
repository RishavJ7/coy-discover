import { NextResponse } from 'next/server';
import { getMatches } from '@/db';
import { LOGGED_IN_USER_ID } from '@/db/seedData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const matches = await getMatches(LOGGED_IN_USER_ID);

    return NextResponse.json(
      {
        matches,
        count: matches.length,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve mutual matches' },
      { status: 500 }
    );
  }
}
