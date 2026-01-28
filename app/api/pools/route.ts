import { NextRequest, NextResponse } from "next/server";
import {
  createLiquidityPool,
  getAllLiquidityPools,
  getLiquidityPoolById,
  getLiquidityPoolByIndex,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const poolId = request.nextUrl.searchParams.get("id");
    const poolIndex = request.nextUrl.searchParams.get("poolIndex");

    if (poolId) {
      const pool = await getLiquidityPoolById(poolId);
      return NextResponse.json(pool);
    }

    if (poolIndex !== null) {
      const pool = await getLiquidityPoolByIndex(Number(poolIndex));
      return NextResponse.json(pool);
    }

    const pools = await getAllLiquidityPools();

    // Pools already have numbers (Float), no conversion needed
    return NextResponse.json(pools);
  } catch (error) {
    console.error("Error fetching pools:", error);
    return NextResponse.json({ error: "Failed to fetch pools" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      poolIndex,
      creator,
      mintA,
      mintB,
      lpMint,
      bump,
      protocolFeeBps,
      feeBps,
      lpSupply,
      amountMintA,
      amountMintB,
      accumulatedProtocolFeeA,
      accumulatedProtocolFeeB,
    } = await request.json();

    if (
      poolIndex === undefined ||
      poolIndex === null ||
      !creator ||
      !mintA ||
      !mintB ||
      !lpMint ||
      bump === undefined
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const pool = await createLiquidityPool(
      Number(poolIndex),
      creator,
      mintA,
      mintB,
      lpMint,
      Number(bump),
      protocolFeeBps !== undefined ? Number(protocolFeeBps) : undefined,
      feeBps !== undefined ? Number(feeBps) : undefined,
      lpSupply !== undefined ? Number(lpSupply) : undefined,
      amountMintA !== undefined ? Number(amountMintA) : undefined,
      amountMintB !== undefined ? Number(amountMintB) : undefined,
      accumulatedProtocolFeeA !== undefined ? Number(accumulatedProtocolFeeA) : undefined,
      accumulatedProtocolFeeB !== undefined ? Number(accumulatedProtocolFeeB) : undefined,
    );

    // Pool already has numbers (Float), no conversion needed
    return NextResponse.json(pool, { status: 201 });
  } catch (error) {
    console.error("Error creating pool:", error);
    return NextResponse.json({ error: "Failed to create pool" }, { status: 500 });
  }
}
