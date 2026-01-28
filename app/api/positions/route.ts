import { NextRequest, NextResponse } from "next/server";
import {
  createOrUpdateLiquidityPosition,
  getLiquidityPosition,
  getUserLiquidityPositions,
  removeLiquidityPosition,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const poolId = request.nextUrl.searchParams.get("poolId");

    if (userId && poolId) {
      const position = await getLiquidityPosition(userId, poolId);
      return NextResponse.json(position);
    }

    if (userId) {
      const positions = await getUserLiquidityPositions(userId);
      return NextResponse.json(positions);
    }

    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  } catch (error) {
    console.error("Error fetching positions:", error);
    return NextResponse.json({ error: "Failed to fetch positions" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, poolId, lpTokenAmount } = await request.json();

    if (!userId || !poolId || lpTokenAmount === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const position = await createOrUpdateLiquidityPosition(userId, poolId, Number(lpTokenAmount));

    return NextResponse.json(position, { status: 201 });
  } catch (error) {
    console.error("Error creating/updating position:", error);
    return NextResponse.json({ error: "Failed to create/update position" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId, poolId } = await request.json();

    if (!userId || !poolId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await removeLiquidityPosition(userId, poolId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting position:", error);
    return NextResponse.json({ error: "Failed to delete position" }, { status: 500 });
  }
}
