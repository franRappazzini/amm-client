import { NextRequest, NextResponse } from "next/server";

import { updatePoolReserves } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const { poolIndex, amountMintA, amountMintB, lpSupply } = await request.json();

    if (
      poolIndex === undefined ||
      poolIndex === null ||
      amountMintA === undefined ||
      amountMintB === undefined
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const pool = await updatePoolReserves(
      Number(poolIndex),
      Number(amountMintA),
      Number(amountMintB),
      Number(lpSupply || 0),
    );

    return NextResponse.json(pool);
  } catch (error) {
    console.error("Error updating pool reserves:", error);
    return NextResponse.json({ error: "Failed to update pool reserves" }, { status: 500 });
  }
}
