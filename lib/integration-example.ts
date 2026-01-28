/**
 * EJEMPLO DE INTEGRACIÓN CON ANCHOR
 *
 * Este archivo muestra cómo implementar completamente las funciones
 * de integración con tu programa de Anchor. Copia el código relevante
 * a lib/program-client.ts y adáptalo a tu necesidad.
 */

import * as anchor from "@anchor-lang/core";

import { ASSOCIATED_TOKEN_PROGRAM_ID, PROGRAM_ID, TOKEN_PROGRAM_ID } from "./config";
import { Keypair, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import { getAssociatedTokenAddress, getConnection } from "./solana";

import { Amm } from "./program/types";
import { IDL } from "./idl";

// Ejemplo completo de create_liquidity_pool
export async function createPoolExample(
  creator: PublicKey,
  mintA: PublicKey,
  mintB: PublicKey,
  amountA: bigint,
  amountB: bigint,
  wallet: any,
) {
  const connection = getConnection();
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });

  const program = new anchor.Program(IDL as any);

  // Derivar PDAs
  const [globalConfig] = PublicKey.findProgramAddressSync(
    [Buffer.from("global_config")],
    PROGRAM_ID,
  );

  const [liquidityPool] = PublicKey.findProgramAddressSync(
    [Buffer.from("liquidity_pool"), Buffer.from([0])], // pool_count
    PROGRAM_ID,
  );

  const [lpMint] = PublicKey.findProgramAddressSync(
    [Buffer.from("lp_mint"), Buffer.from([0])],
    PROGRAM_ID,
  );

  // Vault PDAs (ATA para los tokens)
  const [mintAVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintA.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  const [mintBVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintB.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  const [lpMintVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), lpMint.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  // ATAs del creador
  const creatorAta = getAssociatedTokenAddress(mintA, creator);
  const creatorBta = getAssociatedTokenAddress(mintB, creator);
  const creatorLpAta = getAssociatedTokenAddress(lpMint, creator);

  try {
    const tx = await program.methods
      .createLiquidityPool(new anchor.BN(amountA.toString()), new anchor.BN(amountB.toString()))
      .accounts({
        creator,
        globalConfig,
        liquidityPool,
        mintA,
        mintB,
        lpMint,
        mintAVault,
        mintBVault,
        lpMintVault,
        creatorAAta: creatorAta,
        creatorBAta: creatorBta,
        creatorLpAta: creatorLpAta,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log("Pool creado:", tx);
    return tx;
  } catch (error) {
    console.error("Error al crear pool:", error);
    throw error;
  }
}

// Ejemplo completo de deposit_liquidity
export async function depositLiquidityExample(
  provider: PublicKey,
  poolId: number,
  amountA: bigint,
  amountB: bigint,
  minLpOut: bigint,
  wallet: any,
) {
  const connection = getConnection();
  const anchorProvider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });

  const program = new anchor.Program(IDL as any, anchorProvider) as anchor.Program<Amm>;

  const [liquidityPool] = PublicKey.findProgramAddressSync(
    [Buffer.from("liquidity_pool"), Buffer.from([poolId])],
    PROGRAM_ID,
  );

  // Leer la cuenta del pool para obtener los mints
  const poolAccount = await program.account.liquidityPool.fetch(liquidityPool);
  const mintA = poolAccount.mintA;
  const mintB = poolAccount.mintB;
  const lpMint = poolAccount.lpMint;

  const [mintAVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintA.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  const [mintBVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintB.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  const providerAta = getAssociatedTokenAddress(mintA, provider);
  const providerBta = getAssociatedTokenAddress(mintB, provider);
  const providerLpAta = getAssociatedTokenAddress(lpMint, provider);

  try {
    const tx = await program.methods
      .depositLiquidity(
        new anchor.BN(poolId),
        new anchor.BN(amountA.toString()),
        new anchor.BN(amountB.toString()),
        new anchor.BN(minLpOut.toString()),
      )
      .accounts({
        provider,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();

    console.log("Liquidez depositada:", tx);
    return tx;
  } catch (error) {
    console.error("Error al depositar liquidez:", error);
    throw error;
  }
}

// Ejemplo completo de redeem_lp
export async function redeemLpExample(
  redeemer: PublicKey,
  poolId: number,
  lpAmount: bigint,
  minAmountA: bigint,
  minAmountB: bigint,
  wallet: any,
) {
  const connection = getConnection();
  const provider = new anchor.AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });

  const program = new anchor.Program(IDL as any, provider) as anchor.Program<Amm>;

  const [liquidityPool] = PublicKey.findProgramAddressSync(
    [Buffer.from("liquidity_pool"), Buffer.from([poolId])],
    PROGRAM_ID,
  );

  const poolAccount = await program.account.liquidityPool.fetch(liquidityPool);
  const lpMint = poolAccount.lpMint;
  const mintA = poolAccount.mintA;
  const mintB = poolAccount.mintB;

  const [mintAVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintA.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  const [mintBVault] = PublicKey.findProgramAddressSync(
    [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintB.toBuffer()],
    new PublicKey("TokenkegQfeZyiNwAJsyFbPVwwQfQZzQy8xPH2YNrg"),
  );

  const redeemerLpAta = getAssociatedTokenAddress(lpMint, redeemer);
  const redeemerAta = getAssociatedTokenAddress(mintA, redeemer);
  const redeemerBta = getAssociatedTokenAddress(mintB, redeemer);

  try {
    const tx = await program.methods
      .redeemLp(new anchor.BN(poolId), new anchor.BN(lpAmount.toString()))
      .accounts({
        redeemer,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .rpc();

    console.log("LP retirado:", tx);
    return tx;
  } catch (error) {
    console.error("Error al redimir LP:", error);
    throw error;
  }
}

// Función auxiliar para obtener datos del pool desde chain
export async function getPoolData(poolId: number) {
  const connection = getConnection();
  const provider = new anchor.AnchorProvider(
    connection,
    { signTransaction: async (tx) => tx, signAllTransactions: async (txs) => txs },
    { commitment: "confirmed" },
  );

  const program = new anchor.Program(IDL as any, provider) as anchor.Program<Amm>;

  const [liquidityPool] = PublicKey.findProgramAddressSync(
    [Buffer.from("liquidity_pool"), Buffer.from([poolId])],
    PROGRAM_ID,
  );

  try {
    const poolAccount = await program.account.liquidityPool.fetch(liquidityPool);
    return poolAccount;
  } catch (error) {
    console.error("Error al obtener datos del pool:", error);
    return null;
  }
}

/**
 * NOTAS DE INTEGRACIÓN:
 *
 * 1. Reemplaza `wallet` con el walletAdapter que obtienes de useWallet()
 * 2. Los BN (BigNumber) de Anchor son para representar números grandes
 * 3. Las cuentas deben estar en el mismo orden que en tu programa
 * 4. Verifica que tu IDL esté actualizado con los tipos exactos
 * 5. El poolId probablemente comience en 0, aumenta con cada pool creado
 * 6. Maneja los errores apropiadamente en producción
 * 7. Considera usar try-catch y mostrar errores al usuario
 */
