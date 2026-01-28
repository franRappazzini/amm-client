"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { getAccount, getAssociatedTokenAddress } from "@solana/spl-token";
import { Connection, PublicKey } from "@solana/web3.js";
import { RPC_ENDPOINT } from "@/lib/config";
import { formatAmount } from "@/lib/solana";

interface TokenBalanceResult {
  balance: string;
  balanceRaw: bigint;
  decimals: number;
  isLoading: boolean;
  error: string | null;
}

export function useTokenBalance(
  mintAddress: string | null | undefined,
  decimals: number = 9,
): TokenBalanceResult {
  const { publicKey } = useWallet();
  const [balance, setBalance] = useState<bigint>(BigInt(0));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const fetchBalance = async () => {
      // No wallet connected
      if (!publicKey) {
        setBalance(BigInt(0));
        setIsLoading(false);
        setError(null);
        return;
      }

      // No mint address provided
      if (!mintAddress) {
        setBalance(BigInt(0));
        setIsLoading(false);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const connection = new Connection(RPC_ENDPOINT, "confirmed");
        const mintPubkey = new PublicKey(mintAddress);

        // Get associated token address
        const tokenAccount = await getAssociatedTokenAddress(mintPubkey, publicKey);

        try {
          // Try to get the account
          const accountInfo = await getAccount(connection, tokenAccount);
          setBalance(accountInfo.amount);
        } catch (err) {
          // Account doesn't exist - return 0 balance (not an error)
          setBalance(BigInt(0));
        }
      } catch (err) {
        console.error("Error fetching token balance:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
        setBalance(BigInt(0));
      } finally {
        setIsLoading(false);
      }
    };

    // Initial fetch
    fetchBalance();

    // Set up polling every 10 seconds
    interval = setInterval(fetchBalance, 10000);

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [publicKey, mintAddress, decimals]);

  return {
    balance: formatAmount(balance, decimals),
    balanceRaw: balance,
    decimals,
    isLoading,
    error,
  };
}
