import { NextResponse } from 'next/server';
import { resetDatabase } from '@/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await resetDatabase();
    return NextResponse.json(
      {
        success: true,
        message: 'Demo state successfully reset to initial seed values.',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error resetting demo state:', error);
    return NextResponse.json(
      { error: 'Failed to reset demo state' },
      { status: 500 }
    );
  }
}
