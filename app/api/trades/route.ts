import { NextRequest, NextResponse } from "next/server";
import { createTrade, getUserTrades, getPoolTrades } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const poolId = request.nextUrl.searchParams.get("poolId");
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "50", 10);

    if (userId) {
      const trades = await getUserTrades(userId, limit);
      return NextResponse.json(trades);
    }

    if (poolId) {
      const trades = await getPoolTrades(poolId, limit);
      return NextResponse.json(trades);
    }

    return NextResponse.json({ error: "Either userId or poolId is required" }, { status: 400 });
  } catch (error) {
    console.error("Error fetching trades:", error);
    return NextResponse.json({ error: "Failed to fetch trades" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      userId,
      poolId,
      tokenInMint,
      tokenOutMint,
      tokenInAmount,
      tokenOutAmount,
      transactionHash,
      fee,
      priceImpact,
      slippage,
    } = await request.json();

    if (
      !userId ||
      !poolId ||
      !tokenInMint ||
      !tokenOutMint ||
      !tokenInAmount ||
      !tokenOutAmount ||
      !transactionHash
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const trade = await createTrade(
      userId,
      poolId,
      tokenInMint,
      tokenOutMint,
      Number(tokenInAmount),
      Number(tokenOutAmount),
      transactionHash,
      Number(fee || 0),
      priceImpact || 0,
      slippage || 0,
    );

    return NextResponse.json(trade, { status: 201 });
  } catch (error) {
    console.error("Error creating trade:", error);
    return NextResponse.json({ error: "Failed to create trade" }, { status: 500 });
  }
}
