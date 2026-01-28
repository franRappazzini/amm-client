import { PublicKey } from "@solana/web3.js";
import idl from "../idls/amm.json";

export const PROGRAM_ID = new PublicKey(idl.address);
export const RPC_ENDPOINT = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "http://localhost:8899";

export const GLOBAL_CONFIG_SEED = "global_config";
export const LIQUIDITY_POOL_SEED = "liquidity_pool";
export const LP_MINT_SEED = "lp_mint";

// Token Program & Associated Token Program
export const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey(
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
);
export const SYSTEM_PROGRAM_ID = new PublicKey("11111111111111111111111111111111");
export const RENT_SYSVAR_ID = new PublicKey("SysvarRent111111111111111111111111111111111");
