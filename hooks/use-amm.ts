"use client";

import * as anchor from "@anchor-lang/core";

import { ASSOCIATED_TOKEN_PROGRAM_ID, PROGRAM_ID, TOKEN_PROGRAM_ID } from "@/lib/config";
import { ComputeBudgetProgram, PublicKey, SystemProgram } from "@solana/web3.js";
import { getAssociatedTokenAddress, retryDatabaseSync, validateMintForPool } from "@/lib/solana";
import { useCallback, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  useCreatePool as useCreatePoolDB,
  useCreateTrade,
  useUpdatePoolReserves,
  useUpdatePosition,
} from "./use-database";

import { Amm } from "@/lib/program/types";
import { IDL } from "@/lib/idl";
// import { getSimulationComputeUnits } from "@solana-developers/helpers";
import { useToast } from "./use-toast";

interface TransactionResult {
  success: boolean;
  signature?: string;
  error?: string;
}

// Parse Anchor program errors
function parseAnchorError(error: any): string {
  if (error?.error?.errorCode) {
    const code = error.error.errorCode;
    const errorMessages: Record<string, string> = {
      IdenticalMints: "The two mint addresses must be different",
      InvalidMint: "The provided mint is invalid",
      MathOverflow: "Math operation overflowed",
      MathUnderflow: "Math operation underflowed",
      InsufficientLiquidityMinted: "Insufficient liquidity minted",
      InsufficientInputAmount: "Insufficient input amount",
      InsufficientOutputAmount: "Insufficient output amount",
      ExcessiveInputAmount: "Excessive input amount",
      ExcessiveOutputAmount: "Excessive output amount",
      InsufficientReserve: "Insufficient reserve in the liquidity pool",
      DecimalsTooLarge: "Token decimals exceed maximum allowed (12)",
      FeeExceedsMaximum: "Fee exceeds maximum allowed",
      SlippageExceeded: "Slippage tolerance exceeded",
    };

    return errorMessages[code.name] || `Program error: ${code.name}`;
  }

  if (error?.message) {
    return error.message;
  }

  return "Transaction failed. Please try again.";
}

export function useAMM() {
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const { connection } = useConnection();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const createPoolDB = useCreatePoolDB();
  const createTradeDB = useCreateTrade();
  const updatePositionDB = useUpdatePosition();
  const updatePoolReservesDB = useUpdatePoolReserves();

  // Provider should update when wallet changes
  const provider = useMemo(() => {
    if (!publicKey || !signTransaction) return null;

    const wallet = {
      publicKey,
      signTransaction,
      signAllTransactions: async (txs: anchor.web3.Transaction[]) => {
        if (!signTransaction) throw new Error("Wallet not connected");
        return Promise.all(txs.map((tx: anchor.web3.Transaction) => signTransaction(tx)));
      },
    };

    return new anchor.AnchorProvider(connection, wallet as anchor.Wallet, {
      preflightCommitment: "confirmed",
      commitment: "confirmed",
    });
  }, [publicKey, signTransaction, connection]);

  // Program should update when provider changes
  const program = useMemo(() => {
    if (!provider) return null;
    return new anchor.Program(IDL as any, provider) as anchor.Program<Amm>;
  }, [provider]);

  const createPool = useCallback(
    async (
      mintA: string,
      mintB: string,
      amountA: bigint,
      amountB: bigint,
    ): Promise<TransactionResult> => {
      if (!publicKey) {
        const msg = "Wallet not connected";
        setError(msg);
        toast({ title: "Error", description: msg, variant: "destructive" });
        return { success: false, error: msg };
      }

      setLoading(true);
      setError(null);

      try {
        if (!program || !provider) throw new Error("Program not initialized");

        const mintAPubkey = new PublicKey(mintA);
        const mintBPubkey = new PublicKey(mintB);

        // Validate mints
        if (mintA === mintB) {
          throw new Error("The two mint addresses must be different");
        }

        
        await validateMintForPool(connection, mintAPubkey);
        await validateMintForPool(connection, mintBPubkey);
        
        // Derive PDAs
        const [globalConfig] = PublicKey.findProgramAddressSync(
          [Buffer.from("global_config")],
          PROGRAM_ID,
        );
        
        // Fetch global config to get pool count
        const globalConfigAccount = await program.account.globalConfig.fetch(globalConfig);
        const poolIndex = globalConfigAccount.poolCount;
        
        console.log("falla aca");
        
        // Validate poolIndex doesn't exceed safe integer range
        if (poolIndex.gt(new anchor.BN(Number.MAX_SAFE_INTEGER))) {
          throw new Error("Pool count exceeds safe integer range");
        }

        console.log({ poolIndex: poolIndex.toNumber() });

        const [liquidityPool] = PublicKey.findProgramAddressSync(
          [Buffer.from("liquidity_pool"), new anchor.BN(poolIndex).toArrayLike(Buffer, "le", 8)],
          PROGRAM_ID,
        );

        const [lpMint] = PublicKey.findProgramAddressSync(
          [Buffer.from("lp_mint"), new anchor.BN(poolIndex).toArrayLike(Buffer, "le", 8)],
          PROGRAM_ID,
        );

        // Send transaction
        const ix = await program.methods
          .createLiquidityPool(new anchor.BN(amountA.toString()), new anchor.BN(amountB.toString()))
          .accounts({
            creator: publicKey,
            mintA: mintAPubkey,
            mintB: mintBPubkey,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .instruction();

        // const computeUnits = await getSimulationComputeUnits(connection, [ix], publicKey, []);

        // console.log("Estimated compute units:", computeUnits);

        const computeUnitIx = ComputeBudgetProgram.setComputeUnitLimit({
          // units: computeUnits || 0,
          units: 450_000,
        });

        const tx = new anchor.web3.Transaction().add(computeUnitIx, ix);

        const { blockhash } = await connection.getLatestBlockhash();
        tx.recentBlockhash = blockhash;
        tx.feePayer = provider.publicKey;

        const signer = await provider.wallet.signTransaction(tx);
        const signature = await connection.sendRawTransaction(signer.serialize(), {
          skipPreflight: false,
          preflightCommitment: "confirmed",
        });

        console.log("Pool created:", signature);

        await new Promise((resolve) => setTimeout(resolve, 2000));

        console.log("pasa");

        // Refetch pool data from blockchain
        const poolAccount = await program.account.liquidityPool.fetch(liquidityPool);

        // Get creator's LP token balance
        const { getAccount } = await import("@solana/spl-token");
        const creatorLpAta = getAssociatedTokenAddress(lpMint, publicKey);
        const creatorLpAccount = await getAccount(provider.connection, creatorLpAta);
        const creatorLpBalance = creatorLpAccount.amount;

        // Sync to database with retries
        await retryDatabaseSync(async () => {
          const poolData = await createPoolDB({
            poolIndex: poolIndex.toNumber(),
            creator: publicKey.toString(),
            mintA: mintA,
            mintB: mintB,
            lpMint: lpMint.toString(),
            bump: poolAccount.bump,
            protocolFeeBps: poolAccount.protocolFeeBps,
            feeBps: poolAccount.feeBps,
            lpSupply: poolAccount.lpSupply.toNumber(),
            amountMintA: poolAccount.amountMintA.toNumber(),
            amountMintB: poolAccount.amountMintB.toNumber(),
            accumulatedProtocolFeeA: poolAccount.accumulatedProtocolFeeA.toNumber(),
            accumulatedProtocolFeeB: poolAccount.accumulatedProtocolFeeB.toNumber(),
          });

          // Get user from database
          const userResponse = await fetch(`/api/users?wallet=${publicKey.toString()}`);
          const userData = await userResponse.json();

          // Create liquidity position for the pool creator
          if (userData?.id && poolData?.id) {
            await updatePositionDB({
              userId: userData.id,
              poolId: poolData.id,
              lpTokenAmount: creatorLpBalance.toString(),
            });
          }
        });

        toast({
          title: "Success",
          description: "Pool created successfully!",
        });

        return { success: true, signature };
      } catch (err) {
        console.error("Error creating pool:", err);
        const message = parseAnchorError(err);
        setError(message);
        toast({ title: "Error", description: message, variant: "destructive" });
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [publicKey, program?.account, provider, createPoolDB, updatePositionDB, toast],
  );

  const depositLiquidity = useCallback(
    async (
      poolId: number,
      amountA: bigint,
      amountB: bigint,
      minLpOut: bigint,
      userId: string,
    ): Promise<TransactionResult> => {
      if (!publicKey) {
        const msg = "Wallet not connected";
        setError(msg);
        toast({ title: "Error", description: msg, variant: "destructive" });
        return { success: false, error: msg };
      }

      setLoading(true);
      setError(null);

      console.log({ poolId });

      try {
        if (!program || !provider) throw new Error("Program not initialized");

        const [liquidityPool] = PublicKey.findProgramAddressSync(
          [Buffer.from("liquidity_pool"), new anchor.BN(poolId).toArrayLike(Buffer, "le", 8)],
          PROGRAM_ID,
        );

        // Fetch pool account
        const poolAccount = await program.account.liquidityPool.fetch(liquidityPool);
        const mintA = poolAccount.mintA;
        const mintB = poolAccount.mintB;
        const lpMint = poolAccount.lpMint;

        // const SPL_TOKEN_PROGRAM = new PublicKey(
        //   "TokenkegQfeZyiNwAJbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
        // );
        const SPL_TOKEN_PROGRAM = TOKEN_PROGRAM_ID;

        const [mintAVault] = PublicKey.findProgramAddressSync(
          [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintA.toBuffer()],
          SPL_TOKEN_PROGRAM,
        );

        const [mintBVault] = PublicKey.findProgramAddressSync(
          [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintB.toBuffer()],
          SPL_TOKEN_PROGRAM,
        );

        const providerAta = getAssociatedTokenAddress(mintA, publicKey);
        const providerBta = getAssociatedTokenAddress(mintB, publicKey);
        const providerLpAta = getAssociatedTokenAddress(lpMint, publicKey);

        const signature = await program.methods
          .depositLiquidity(
            new anchor.BN(poolId),
            new anchor.BN(amountA.toString()),
            new anchor.BN(amountB.toString()),
            new anchor.BN(minLpOut.toString()),
          )
          .accounts({
            provider: publicKey,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .rpc();

        console.log("Liquidity deposited:", signature);

        // Refetch pool data
        const updatedPool = await program.account.liquidityPool.fetch(liquidityPool);

        // Get user's LP token balance
        const { getAccount } = await import("@solana/spl-token");
        const userLpAccount = await getAccount(provider.connection, providerLpAta);
        const userLpBalance = userLpAccount.amount;

        // Sync to database with retries
        await retryDatabaseSync(async () => {
          // Update pool reserves using poolIndex
          await updatePoolReservesDB(
            poolId.toString(),
            updatedPool.amountMintA.toString(),
            updatedPool.amountMintB.toString(),
            updatedPool.lpSupply.toString(),
          );

          // Get the database pool ID (CUID) using poolIndex
          const poolFromDB = await fetch(`/api/pools?poolIndex=${poolId}`);
          const poolData = await poolFromDB.json();
          const dbPoolId = poolData?.id;

          if (!dbPoolId) {
            throw new Error(`Pool with poolIndex ${poolId} not found in database`);
          }

          // Update user position using database poolId (CUID) and user's actual LP balance
          await updatePositionDB({
            userId,
            poolId: dbPoolId,
            lpTokenAmount: userLpBalance.toString(),
          });
        });

        toast({
          title: "Success",
          description: "Liquidity deposited successfully!",
        });

        return { success: true, signature };
      } catch (err) {
        console.error("Error depositing liquidity:", err);
        const message = parseAnchorError(err);
        setError(message);
        toast({ title: "Error", description: message, variant: "destructive" });
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [publicKey, program, provider, updatePoolReservesDB, updatePositionDB, toast],
  );

  const redeemLP = useCallback(
    async (poolId: number, lpAmount: bigint, userId: string): Promise<TransactionResult> => {
      if (!publicKey) {
        const msg = "Wallet not connected";
        setError(msg);
        toast({ title: "Error", description: msg, variant: "destructive" });
        return { success: false, error: msg };
      }

      setLoading(true);
      setError(null);

      try {
        if (!program || !provider) throw new Error("Program not initialized");

        const [liquidityPool] = PublicKey.findProgramAddressSync(
          [Buffer.from("liquidity_pool"), new anchor.BN(poolId).toArrayLike(Buffer, "le", 8)],
          PROGRAM_ID,
        );

        const poolAccount = await program.account.liquidityPool.fetch(liquidityPool);
        const lpMint = poolAccount.lpMint;
        const mintA = poolAccount.mintA;
        const mintB = poolAccount.mintB;

        const SPL_TOKEN_PROGRAM = new PublicKey(
          "TokenkegQfeZyiNwAJbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
        );

        const [mintAVault] = PublicKey.findProgramAddressSync(
          [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintA.toBuffer()],
          SPL_TOKEN_PROGRAM,
        );

        const [mintBVault] = PublicKey.findProgramAddressSync(
          [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mintB.toBuffer()],
          SPL_TOKEN_PROGRAM,
        );

        const redeemerLpAta = getAssociatedTokenAddress(lpMint, publicKey);
        const redeemerAta = getAssociatedTokenAddress(mintA, publicKey);
        const redeemerBta = getAssociatedTokenAddress(mintB, publicKey);

        const signature = await program.methods
          .redeemLp(new anchor.BN(poolId), new anchor.BN(lpAmount.toString()))
          .accountsPartial({
            redeemer: publicKey,
            liquidityPool: liquidityPool,
            mintA: mintA,
            mintB: mintB,
            lpMint: lpMint,
            mintAVault: mintAVault,
            mintBVault: mintBVault,
            redeemerAAta: redeemerAta,
            redeemerBAta: redeemerBta,
            redeemerLpAta: redeemerLpAta,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .rpc();

        console.log("LP redeemed:", signature);

        // Refetch pool data
        const updatedPool = await program.account.liquidityPool.fetch(liquidityPool);

        // Get user's remaining LP token balance
        const { getAccount } = await import("@solana/spl-token");
        let userLpBalance = BigInt(0);
        try {
          const userLpAccount = await getAccount(provider.connection, redeemerLpAta);
          userLpBalance = userLpAccount.amount;
        } catch (err) {
          // Account may not exist if fully redeemed
          userLpBalance = BigInt(0);
        }

        // Sync to database with retries
        await retryDatabaseSync(async () => {
          // Update pool reserves using poolIndex
          await updatePoolReservesDB(
            poolId.toString(),
            updatedPool.amountMintA.toString(),
            updatedPool.amountMintB.toString(),
            updatedPool.lpSupply.toString(),
          );

          // Get the database pool ID (CUID) using poolIndex
          const poolFromDB = await fetch(`/api/pools?poolIndex=${poolId}`);
          const poolData = await poolFromDB.json();
          const dbPoolId = poolData?.id;

          if (!dbPoolId) {
            throw new Error(`Pool with poolIndex ${poolId} not found in database`);
          }

          // Update user position using database poolId (CUID) and user's actual LP balance
          await updatePositionDB({
            userId,
            poolId: dbPoolId,
            lpTokenAmount: userLpBalance.toString(),
          });
        });

        toast({
          title: "Success",
          description: "LP tokens redeemed successfully!",
        });

        return { success: true, signature };
      } catch (err) {
        console.error("Error redeeming LP:", err);
        const message = parseAnchorError(err);
        setError(message);
        toast({ title: "Error", description: message, variant: "destructive" });
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [publicKey, program, provider, updatePoolReservesDB, updatePositionDB, toast],
  );

  const swap = useCallback(
    async (
      poolId: number,
      inputMint: string,
      outputMint: string,
      inputAmount: bigint,
      outputAmount: bigint,
      slippageBps: number,
      isExactIn: boolean,
      userId: string,
      poolIdStr: string,
    ): Promise<TransactionResult> => {
      if (!publicKey) {
        const msg = "Wallet not connected";
        setError(msg);
        toast({ title: "Error", description: msg, variant: "destructive" });
        return { success: false, error: msg };
      }

      setLoading(true);
      setError(null);

      try {
        if (!program || !provider) throw new Error("Program not initialized");

        // Validate mint addresses
        if (!inputMint || !outputMint) {
          throw new Error("Invalid mint addresses");
        }

        console.log("Swap params:", { inputMint, outputMint, poolId });

        const inputMintPubkey = new PublicKey(inputMint);
        const outputMintPubkey = new PublicKey(outputMint);

        const [liquidityPool] = PublicKey.findProgramAddressSync(
          [Buffer.from("liquidity_pool"), new anchor.BN(poolId).toArrayLike(Buffer, "le", 8)],
          PROGRAM_ID,
        );

        const SPL_TOKEN_PROGRAM = TOKEN_PROGRAM_ID;

        const [inputMintVault] = PublicKey.findProgramAddressSync(
          [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), inputMintPubkey.toBuffer()],
          SPL_TOKEN_PROGRAM,
        );

        const [outputMintVault] = PublicKey.findProgramAddressSync(
          [liquidityPool.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), outputMintPubkey.toBuffer()],
          SPL_TOKEN_PROGRAM,
        );

        const signerInputAta = getAssociatedTokenAddress(inputMintPubkey, publicKey);
        const signerOutputAta = getAssociatedTokenAddress(outputMintPubkey, publicKey);

        // Calculate slippage limit based on swap type
        // slippageBps is in basis points (e.g., 50 = 0.5%)
        let slippageLimit: anchor.BN;
        if (isExactIn) {
          // For exactIn: slippage_limit is minimum output amount we accept
          // minOutput = expectedOutput * (1 - slippage/10000)
          const minOutput = (outputAmount * BigInt(10000 - slippageBps)) / BigInt(10000);
          slippageLimit = new anchor.BN(minOutput.toString());
        } else {
          // For exactOut: slippage_limit is maximum input amount we accept
          // maxInput = expectedInput * (1 + slippage/10000)
          const maxInput = (inputAmount * BigInt(10000 + slippageBps)) / BigInt(10000);
          slippageLimit = new anchor.BN(maxInput.toString());
        }

        // Prepare swap params based on type
        const swapParams = isExactIn
          ? { exactIn: { inputAmount: new anchor.BN(inputAmount.toString()) } }
          : { exactOut: { outputAmount: new anchor.BN(outputAmount.toString()) } };

        const signature = await program.methods
          .swap(new anchor.BN(poolId), swapParams, slippageLimit)
          .accounts({
            signer: publicKey,
            inputMint: inputMintPubkey,
            outputMint: outputMint,
            tokenProgram: TOKEN_PROGRAM_ID,
          })
          .rpc();

        console.log("Swap executed:", signature);

        // Refetch pool data
        const updatedPool = await program.account.liquidityPool.fetch(liquidityPool);

        // Sync to database with retries
        await retryDatabaseSync(async () => {
          // Create trade record
          await createTradeDB({
            userId,
            poolId: poolIdStr,
            tokenInMint: inputMint,
            tokenOutMint: outputMint,
            tokenInAmount: inputAmount.toString(),
            tokenOutAmount: outputAmount.toString(),
            transactionHash: signature,
            fee: "0", // Calculate from pool fee
            priceImpact: 0, // Calculate
            slippage: slippageBps / 100,
          });

          // Update pool reserves using poolIndex (number from blockchain)
          await updatePoolReservesDB(
            poolId.toString(),
            updatedPool.amountMintA.toString(),
            updatedPool.amountMintB.toString(),
            updatedPool.lpSupply.toString(),
          );
        });

        toast({
          title: "Success",
          description: "Swap executed successfully!",
        });

        return { success: true, signature };
      } catch (err) {
        console.error("Error executing swap:", err);
        const message = parseAnchorError(err);
        setError(message);
        toast({ title: "Error", description: message, variant: "destructive" });
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [publicKey, program, provider, createTradeDB, updatePoolReservesDB, toast],
  );

  return {
    program,
    provider,
    connection,
    createPool,
    depositLiquidity,
    redeemLP,
    swap,
    loading,
    error,
    clearError: () => setError(null),
  };
}
