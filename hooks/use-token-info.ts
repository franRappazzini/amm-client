"use client";

import useSWR from "swr";
import { PublicKey } from "@solana/web3.js";
import { getConnection, getTokenMetadata, TokenMetadata } from "@/lib/solana";

const fetcher = async (mintAddress: string): Promise<TokenMetadata> => {
  const connection = getConnection();
  const mint = new PublicKey(mintAddress);
  return getTokenMetadata(connection, mint);
};

export function useTokenInfo(mintAddress: string | null | undefined) {
  const { data, error, isLoading, mutate } = useSWR(
    mintAddress ? `token-${mintAddress}` : null,
    () => fetcher(mintAddress!),
    {
      revalidateOnFocus: false,
      dedupingInterval: 3600000, // 1 hour cache
      shouldRetryOnError: false,
    },
  );

  return {
    tokenInfo: data,
    isLoading,
    error,
    refetch: mutate,
  };
}
