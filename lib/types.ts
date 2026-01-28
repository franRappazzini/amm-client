import { PublicKey } from "@solana/web3.js";

export interface LiquidityPool {
  id: string;
  poolIndex: number;
  creator: string;
  mintA: string;
  mintB: string;
  lpMint: string;
  bump: number;
  protocolFeeBps: number;
  feeBps: number;
  lpSupply: string;
  amountMintA: string;
  amountMintB: string;
  accumulatedProtocolFeeA: string;
  accumulatedProtocolFeeB: string;
  createdAt: string;
  updatedAt: string;
}

export interface TokenInfo {
  mint: PublicKey;
  name: string;
  symbol: string;
  decimals: number;
  icon?: string;
}

export interface SwapInfo {
  fromToken: TokenInfo;
  toToken: TokenInfo;
  fromAmount: bigint;
  toAmount: bigint;
  priceImpact: number;
  fee: bigint;
}

export interface UserLPPosition {
  poolId: number;
  lpTokenAmount: bigint;
  shareOfPool: number;
  estimatedTokenA: bigint;
  estimatedTokenB: bigint;
}
