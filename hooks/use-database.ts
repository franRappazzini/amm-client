"use client";

import { useCallback } from "react";
import useSWR from "swr";
import { useWallet } from "@solana/wallet-adapter-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function useUserData() {
  const { publicKey } = useWallet();
  const walletAddress = publicKey?.toString();

  const { data, error, isLoading, mutate } = useSWR(
    walletAddress ? `/api/users?wallet=${walletAddress}` : null,
    fetcher,
  );

  return {
    user: data,
    isLoading,
    error,
    refetch: mutate,
  };
}

export function usePools() {
  const { data, error, isLoading, mutate } = useSWR("/api/pools", fetcher);

  return {
    pools: data || [],
    isLoading,
    error,
    refetch: mutate,
  };
}

export function usePoolDetail(poolId: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    poolId ? `/api/pools/${poolId}` : null,
    fetcher,
  );

  return {
    pool: data,
    isLoading,
    error,
    refetch: mutate,
  };
}

export function useUserTrades(limit: number = 50) {
  const { publicKey } = useWallet();
  const { user } = useUserData();
  const userId = user?.id;

  const { data, error, isLoading, mutate } = useSWR(
    userId ? `/api/trades?userId=${userId}&limit=${limit}` : null,
    fetcher,
  );

  return {
    trades: data || [],
    isLoading,
    error,
    refetch: mutate,
  };
}

export function useUserPositions() {
  const { user } = useUserData();
  const userId = user?.id;

  const { data, error, isLoading, mutate } = useSWR(
    userId ? `/api/positions?userId=${userId}` : null,
    fetcher,
  );

  return {
    positions: data || [],
    isLoading,
    error,
    refetch: mutate,
  };
}

export function useUserStats() {
  const { user } = useUserData();
  const userId = user?.id;

  const { data, error, isLoading, mutate } = useSWR(
    userId ? `/api/stats?userId=${userId}` : null,
    fetcher,
  );

  return {
    stats: data,
    isLoading,
    error,
    refetch: mutate,
  };
}

export function usePoolStats(poolId: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    poolId ? `/api/stats?poolId=${poolId}` : null,
    fetcher,
  );

  return {
    stats: data,
    isLoading,
    error,
    refetch: mutate,
  };
}

// Mutation functions
export function useCreatePool() {
  const { mutate: refetchPools } = useSWR("/api/pools", fetcher);

  const createPool = useCallback(
    async (poolData: {
      poolIndex: number;
      creator: string;
      mintA: string;
      mintB: string;
      lpMint: string;
      bump: number;
      protocolFeeBps?: number;
      feeBps?: number;
      lpSupply?: number;
      amountMintA?: number;
      amountMintB?: number;
      accumulatedProtocolFeeA?: number;
      accumulatedProtocolFeeB?: number;
    }) => {
      const response = await fetch("/api/pools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(poolData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to create pool:", errorData);
        throw new Error(errorData.error || `Failed to create pool: ${response.status}`);
      }

      refetchPools();
      return response.json();
    },
    [refetchPools],
  );

  return createPool;
}

export function useCreateTrade() {
  const { mutate: refetchTrades } = useSWR(`/api/trades?userId=`, fetcher);

  const createTrade = useCallback(
    async (tradeData: {
      userId: string;
      poolId: string;
      tokenInMint: string;
      tokenOutMint: string;
      tokenInAmount: string;
      tokenOutAmount: string;
      transactionHash: string;
      fee?: string;
      priceImpact?: number;
      slippage?: number;
    }) => {
      const response = await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tradeData),
      });

      if (!response.ok) {
        throw new Error("Failed to create trade");
      }

      refetchTrades();
      return response.json();
    },
    [refetchTrades],
  );

  return createTrade;
}

export function useCreatePosition() {
  const { user } = useUserData();
  const { mutate: refetchPositions } = useSWR(
    user?.id ? `/api/positions?userId=${user.id}` : null,
    fetcher,
  );

  const createPosition = useCallback(
    async (positionData: { userId: string; poolId: string; lpTokenAmount: string }) => {
      const response = await fetch("/api/positions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(positionData),
      });

      if (!response.ok) {
        throw new Error("Failed to create position");
      }

      refetchPositions();
      return response.json();
    },
    [refetchPositions],
  );

  return createPosition;
}

export function useRemovePosition() {
  const { user } = useUserData();
  const { mutate: refetchPositions } = useSWR(
    user?.id ? `/api/positions?userId=${user.id}` : null,
    fetcher,
  );

  const removePosition = useCallback(
    async (userId: string, poolId: string) => {
      const response = await fetch("/api/positions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, poolId }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove position");
      }

      refetchPositions();
      return response.json();
    },
    [refetchPositions],
  );

  return removePosition;
}

export function useCreateUser() {
  const createUser = useCallback(async (walletAddress: string) => {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ walletAddress }),
    });

    if (!response.ok) {
      throw new Error("Failed to create user");
    }

    return response.json();
  }, []);

  return createUser;
}

export function useUpdatePosition() {
  const { user } = useUserData();
  const { mutate: refetchPositions } = useSWR(
    user?.id ? `/api/positions?userId=${user.id}` : null,
    fetcher,
  );

  const updatePosition = useCallback(
    async (positionData: { userId: string; poolId: string; lpTokenAmount: string }) => {
      const response = await fetch("/api/positions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(positionData),
      });

      if (!response.ok) {
        throw new Error("Failed to update position");
      }

      refetchPositions();
      return response.json();
    },
    [refetchPositions],
  );

  return updatePosition;
}

export function useUpdatePoolReserves() {
  const { mutate: refetchPools } = useSWR("/api/pools", fetcher);

  const updatePoolReserves = useCallback(
    async (poolIndex: string, amountMintA: string, amountMintB: string, lpSupply: string) => {
      const response = await fetch(`/api/pools/update-reserves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poolIndex, amountMintA, amountMintB, lpSupply }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to update pool reserves:", errorData);
        throw new Error(errorData.error || `Failed to update pool reserves: ${response.status}`);
      }

      refetchPools();
      return response.json();
    },
    [refetchPools],
  );

  return updatePoolReserves;
}
