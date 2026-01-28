"use server";

import { prisma } from "./prisma";

// ==================== USER FUNCTIONS ====================

export async function getOrCreateUser(walletAddress: string) {
  const user = await prisma.user.upsert({
    where: { walletAddress },
    update: {},
    create: { walletAddress },
  });
  return user;
}

export async function getUserByWallet(walletAddress: string) {
  return await prisma.user.findUnique({
    where: { walletAddress },
    include: {
      liquidityPositions: {
        include: { pool: true },
      },
      trades: {
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });
}

// ==================== LIQUIDITY POOL FUNCTIONS ====================

export async function createLiquidityPool(
  poolIndex: number,
  creator: string,
  mintA: string,
  mintB: string,
  lpMint: string,
  bump: number,
  protocolFeeBps?: number,
  feeBps?: number,
  lpSupply?: number,
  amountMintA?: number,
  amountMintB?: number,
  accumulatedProtocolFeeA?: number,
  accumulatedProtocolFeeB?: number,
) {
  return await prisma.liquidityPool.upsert({
    where: { poolIndex },
    update: {
      creator,
      mintA,
      mintB,
      lpMint,
      bump,
      ...(protocolFeeBps !== undefined && { protocolFeeBps }),
      ...(feeBps !== undefined && { feeBps }),
      ...(lpSupply !== undefined && { lpSupply }),
      ...(amountMintA !== undefined && { amountMintA }),
      ...(amountMintB !== undefined && { amountMintB }),
      ...(accumulatedProtocolFeeA !== undefined && { accumulatedProtocolFeeA }),
      ...(accumulatedProtocolFeeB !== undefined && { accumulatedProtocolFeeB }),
    },
    create: {
      poolIndex,
      creator,
      mintA,
      mintB,
      lpMint,
      bump,
      protocolFeeBps: protocolFeeBps ?? 0,
      feeBps: feeBps ?? 25,
      lpSupply: lpSupply ?? 0,
      amountMintA: amountMintA ?? 0,
      amountMintB: amountMintB ?? 0,
      accumulatedProtocolFeeA: accumulatedProtocolFeeA ?? 0,
      accumulatedProtocolFeeB: accumulatedProtocolFeeB ?? 0,
    },
  });
}

export async function getAllLiquidityPools() {
  return await prisma.liquidityPool.findMany({
    include: {
      positions: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getLiquidityPoolById(poolId: string) {
  return await prisma.liquidityPool.findUnique({
    where: { id: poolId },
    include: {
      positions: {
        include: { user: true },
      },
      trades: {
        orderBy: { createdAt: "desc" },
        take: 100,
      },
    },
  });
}

export async function getLiquidityPoolByIndex(poolIndex: number) {
  return await prisma.liquidityPool.findUnique({
    where: { poolIndex },
    include: {
      positions: {
        include: { user: true },
      },
      trades: {
        orderBy: { createdAt: "desc" },
        take: 100,
      },
    },
  });
}

export async function updatePoolReserves(
  poolIndex: number,
  amountMintA: number,
  amountMintB: number,
  lpSupply: number,
) {
  return await prisma.liquidityPool.update({
    where: { poolIndex },
    data: {
      amountMintA,
      amountMintB,
      lpSupply,
    },
  });
}

// ==================== LIQUIDITY POSITION FUNCTIONS ====================

export async function createOrUpdateLiquidityPosition(
  userId: string,
  poolId: string,
  lpTokenAmount: number,
) {
  return await prisma.liquidityPosition.upsert({
    where: {
      userId_poolId: {
        userId,
        poolId,
      },
    },
    update: { lpTokenAmount },
    create: {
      userId,
      poolId,
      lpTokenAmount,
    },
  });
}

export async function getUserLiquidityPositions(userId: string) {
  return await prisma.liquidityPosition.findMany({
    where: { userId },
    include: { pool: true },
  });
}

export async function getLiquidityPosition(userId: string, poolId: string) {
  return await prisma.liquidityPosition.findUnique({
    where: {
      userId_poolId: {
        userId,
        poolId,
      },
    },
    include: { pool: true },
  });
}

export async function removeLiquidityPosition(userId: string, poolId: string) {
  return await prisma.liquidityPosition.delete({
    where: {
      userId_poolId: {
        userId,
        poolId,
      },
    },
  });
}

// ==================== TRADE FUNCTIONS ====================

export async function createTrade(
  userId: string,
  poolId: string,
  tokenInMint: string,
  tokenOutMint: string,
  tokenInAmount: number,
  tokenOutAmount: number,
  transactionHash: string,
  fee: number = 0,
  priceImpact: number = 0,
  slippage: number = 0,
) {
  // Use upsert to avoid duplicate transaction hash errors on retries
  return await prisma.trade.upsert({
    where: { transactionHash },
    update: {},
    create: {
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
    },
  });
}

export async function getUserTrades(userId: string, limit: number = 50) {
  return await prisma.trade.findMany({
    where: { userId },
    include: { pool: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getPoolTrades(poolId: string, limit: number = 100) {
  return await prisma.trade.findMany({
    where: { poolId },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

// ==================== STATS FUNCTIONS ====================

export async function getUserStats(userId: string) {
  const trades = await prisma.trade.findMany({
    where: { userId },
  });

  const positions = await prisma.liquidityPosition.findMany({
    where: { userId },
  });

  const totalTradesCount = trades.length;
  const totalVolume = trades.reduce((sum, trade) => sum + trade.tokenInAmount, 0n);
  const totalFeesPaid = trades.reduce((sum, trade) => sum + trade.fee, 0n);
  const positionsCount = positions.length;

  return {
    totalTradesCount,
    totalVolume,
    totalFeesPaid,
    positionsCount,
  };
}

export async function getPoolStats(poolId: string) {
  const pool = await prisma.liquidityPool.findUnique({
    where: { id: poolId },
    include: {
      trades: true,
      positions: true,
    },
  });

  if (!pool) return null;

  const totalVolume = pool.trades.reduce((sum, trade) => sum + trade.tokenInAmount, 0n);
  const totalFees = pool.trades.reduce((sum, trade) => sum + trade.fee, 0n);
  const totalLiquidityProviders = pool.positions.length;
  const totalTradeCount = pool.trades.length;

  return {
    totalVolume,
    totalFees,
    totalLiquidityProviders,
    totalTradeCount,
    reserves: {
      tokenA: pool.tokenAReserve,
      tokenB: pool.tokenBReserve,
    },
    lpTokenSupply: pool.lpTokenSupply,
  };
}
