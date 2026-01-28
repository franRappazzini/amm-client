import { NextRequest, NextResponse } from 'next/server';
import { getLiquidityPoolById } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pool = await getLiquidityPoolById(id);

    if (!pool) {
      return NextResponse.json(
        { error: 'Pool not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(pool);
  } catch (error) {
    console.error('Error fetching pool:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pool' },
      { status: 500 }
    );
  }
}
