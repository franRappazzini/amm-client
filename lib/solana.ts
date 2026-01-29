import * as anchor from "@coral-xyz/anchor";

import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  GLOBAL_CONFIG_SEED,
  LIQUIDITY_POOL_SEED,
  LP_MINT_SEED,
  PROGRAM_ID,
  RPC_ENDPOINT,
  TOKEN_PROGRAM_ID,
} from "./config";
import { Connection, PublicKey, SystemProgram } from "@solana/web3.js";

import { getMint } from "@solana/spl-token";

export const getConnection = () => new Connection(RPC_ENDPOINT, "confirmed");

// Token metadata structure
export interface TokenMetadata {
  mint: string;
  name: string;
  symbol: string;
  decimals: number;
  supply: bigint;
}

// Metaplex Token Metadata Program ID
const METADATA_PROGRAM_ID = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");

export const getGlobalConfigPDA = (): [PublicKey, number] => {
  return PublicKey.findProgramAddressSync([Buffer.from(GLOBAL_CONFIG_SEED)], PROGRAM_ID);
};

// poolIndex must be u64 (8 bytes little-endian) to match Anchor program
export const getLiquidityPoolPDA = (poolIndex: number): [PublicKey, number] => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(LIQUIDITY_POOL_SEED), new anchor.BN(poolIndex).toArrayLike(Buffer, "le", 8)],
    PROGRAM_ID,
  );
};

export const getLPMintPDA = (poolIndex: number): [PublicKey, number] => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from(LP_MINT_SEED), new anchor.BN(poolIndex).toArrayLike(Buffer, "le", 8)],
    PROGRAM_ID,
  );
};

export const getVaultPDA = (poolPubkey: PublicKey, mint: PublicKey): [PublicKey, number] => {
  return PublicKey.findProgramAddressSync(
    [poolPubkey.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID,
  );
};

export const getAssociatedTokenAddress = (
  mint: PublicKey,
  owner: PublicKey,
  allowOwnerOffCurve = false,
  programId = TOKEN_PROGRAM_ID,
  associatedTokenProgramId = ASSOCIATED_TOKEN_PROGRAM_ID,
): PublicKey => {
  const [address] = PublicKey.findProgramAddressSync(
    [owner.toBuffer(), programId.toBuffer(), mint.toBuffer()],
    associatedTokenProgramId,
  );
  return address;
};

export const formatAmount = (amount: bigint | number, decimals: number): string => {
  // Si es número, convertir primero
  if (typeof amount === "number") {
    const divisor = Math.pow(10, decimals);
    const value = amount / divisor;
    return value.toFixed(Math.min(6, decimals));
  }

  // Si es bigint, usar la lógica original
  const divisor = BigInt(10 ** decimals);
  const wholePart = amount / divisor;
  const fractionalPart = amount % divisor;

  if (fractionalPart === BigInt(0)) {
    return wholePart.toString();
  }

  const fractionalStr = fractionalPart.toString().padStart(decimals, "0");
  return `${wholePart}.${fractionalStr.slice(0, 6)}`;
};

export const parseAmount = (amount: string, decimals: number): bigint => {
  const [whole, fraction = ""] = amount.split(".");
  const fractionPadded = fraction.padEnd(decimals, "0");
  return BigInt(whole || 0) * BigInt(10 ** decimals) + BigInt(fractionPadded.slice(0, decimals));
};

// Get token metadata with Metaplex fallback
export async function getTokenMetadata(
  connection: Connection,
  mintAddress: PublicKey,
): Promise<TokenMetadata> {
  try {
    // Fetch mint account for decimals and supply
    const mintInfo = await getMint(connection, mintAddress);

    // Validate decimals
    if (mintInfo.decimals <= 0 || mintInfo.decimals > 12) {
      throw new Error(`Token decimals must be between 1 and 12, got ${mintInfo.decimals}`);
    }

    // Try to fetch Metaplex metadata
    let name = "Unknown Token";
    let symbol = `TKN-${mintAddress.toString().slice(0, 4)}`;

    try {
      const [metadataPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("metadata"), METADATA_PROGRAM_ID.toBuffer(), mintAddress.toBuffer()],
        METADATA_PROGRAM_ID,
      );

      const accountInfo = await connection.getAccountInfo(metadataPDA);
      if (accountInfo && accountInfo.data) {
        // Parse Metaplex metadata (simplified - actual parsing is more complex)
        // For production, use @metaplex-foundation/mpl-token-metadata
        const data = accountInfo.data;

        // Try to extract name and symbol from metadata
        // This is a simplified version - actual Metaplex format is borsh-serialized
        try {
          const nameStart = 65; // Approximate offset for name in metadata
          const symbolStart = 65 + 32; // Approximate offset for symbol

          const nameBytes = data.slice(nameStart, nameStart + 32);
          const symbolBytes = data.slice(symbolStart, symbolStart + 10);

          const extractedName = Buffer.from(nameBytes).toString("utf8").replace(/\0/g, "").trim();
          const extractedSymbol = Buffer.from(symbolBytes)
            .toString("utf8")
            .replace(/\0/g, "")
            .trim();

          if (extractedName.length > 0 && extractedName.length < 33) {
            name = extractedName;
          }
          if (extractedSymbol.length > 0 && extractedSymbol.length < 11) {
            symbol = extractedSymbol;
          }
        } catch (parseErr) {
          // Keep fallback values
        }
      }
    } catch (metadataErr) {
      // Metadata doesn't exist, use fallback
    }

    return {
      mint: mintAddress.toString(),
      name,
      symbol,
      decimals: mintInfo.decimals,
      supply: mintInfo.supply,
    };
  } catch (error) {
    throw new Error(
      `Failed to get token metadata: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

// Validate mint for pool creation
export async function validateMintForPool(
  connection: Connection,
  mintAddress: PublicKey,
): Promise<void> {
  // Check if it's the System Program
  if (mintAddress.equals(SystemProgram.programId)) {
    throw new Error("Invalid mint address: Cannot use System Program");
  }

  try {
    const mintInfo = await getMint(connection, mintAddress);
    console.log({ mintInfo });

    // Validate supply
    // if (mintInfo.supply.toString() === "0") {
    //   throw new Error("Invalid mint supply: Token supply must be greater than 0");
    // }

    // Validate decimals
    if (mintInfo.decimals <= 0 || mintInfo.decimals > 12) {
      throw new Error(`Token decimals must be between 1 and 12, got ${mintInfo.decimals}`);
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("Invalid mint")) {
      throw error;
    }
    throw new Error(
      `Failed to validate mint: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

// Retry database sync with exponential backoff
export async function retryDatabaseSync<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
): Promise<T> {
  const delays = [1000, 2000, 4000]; // Exponential backoff

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      console.error(`Database sync attempt ${attempt + 1} failed:`, error);

      if (attempt === maxRetries) {
        throw new Error(`Database sync failed after ${maxRetries + 1} attempts`);
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }

  throw new Error("Database sync failed");
}
