import { NextRequest, NextResponse } from 'next/server';
import { getUserStats, getPoolStats } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    const poolId = request.nextUrl.searchParams.get('poolId');

    if (userId) {
      const stats = await getUserStats(userId);
      return NextResponse.json(stats);
    }

    if (poolId) {
      const stats = await getPoolStats(poolId);
      return NextResponse.json(stats);
    }

    return NextResponse.json(
      { error: 'Either userId or poolId is required' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
