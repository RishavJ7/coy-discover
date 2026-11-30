import { NextResponse } from 'next/server';
import { getFeed } from '@/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profiles = await getFeed();
    
    // Core Privacy Invariant:
    // Ensure absolutely NO private fields (such as incoming like indicators) are returned
    const sanitizedProfiles = profiles.map((p) => ({
      id: p.id,
      name: p.name,
      age: p.age,
      photoUrl: p.photoUrl,
      bio: p.bio,
      location: p.location,
      interests: p.interests,
    }));

    return NextResponse.json(sanitizedProfiles, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (error) {
    console.error('Error fetching feed:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve discover feed' },
      { status: 500 }
    );
  }
}
