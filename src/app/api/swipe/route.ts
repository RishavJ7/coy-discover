import { NextRequest, NextResponse } from 'next/server';
import { recordSwipe, getUser, hasAlreadySwiped } from '@/db';
import { LOGGED_IN_USER_ID } from '@/db/seedData';
import { SwipeAction } from '@/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request body. Expected JSON object.' },
        { status: 400 }
      );
    }

    const { targetUserId, action } = body as { targetUserId?: string; action?: SwipeAction };

    // Validate targetUserId
    if (!targetUserId || typeof targetUserId !== 'string' || !targetUserId.trim()) {
      return NextResponse.json(
        { error: 'Missing or invalid targetUserId parameter.' },
        { status: 400 }
      );
    }

    // Validate action
    if (action !== 'like' && action !== 'pass') {
      return NextResponse.json(
        { error: "Invalid action. Must be 'like' or 'pass'." },
        { status: 400 }
      );
    }

    // Prevent swiping on oneself
    if (targetUserId === LOGGED_IN_USER_ID) {
      return NextResponse.json(
        { error: 'Cannot swipe on your own profile.' },
        { status: 400 }
      );
    }

    // Validate target user exists
    const targetProfile = await getUser(targetUserId);
    if (!targetProfile) {
      return NextResponse.json(
        { error: `User with id "${targetUserId}" not found.` },
        { status: 404 }
      );
    }

    // Idempotency: Prevent duplicate swipes
    const alreadySwiped = await hasAlreadySwiped(LOGGED_IN_USER_ID, targetUserId);
    if (alreadySwiped) {
      return NextResponse.json(
        {
          error: 'Already swiped on this profile.',
          code: 'DUPLICATE_SWIPE',
        },
        { status: 409 }
      );
    }

    // Record swipe and execute strict server-side match resolution
    const result = await recordSwipe(LOGGED_IN_USER_ID, targetUserId, action);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Error recording swipe:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing swipe.' },
      { status: 500 }
    );
  }
}
