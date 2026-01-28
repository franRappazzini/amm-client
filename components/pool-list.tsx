"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { calculatePoolValue } from "@/lib/utils-amm";
import { formatCompactNumber } from "@/lib/utils";
import { usePools } from "@/hooks/use-database";
import { useTokenInfo } from "@/hooks/use-token-info";

interface PoolCardProps {
  pool: any;
}

function PoolCard({ pool }: PoolCardProps) {
  const { tokenInfo: tokenAInfo, isLoading: loadingA } = useTokenInfo(pool.mintA);
  const { tokenInfo: tokenBInfo, isLoading: loadingB } = useTokenInfo(pool.mintB);

  console.log({ pool });

  const hasNoLiquidity = Number(pool.amountMintA) === 0 || Number(pool.amountMintB) === 0;

  // Calculate TVL (simplified - would need token prices for accurate USD value)
  const tvl = useMemo(() => {
    if (!tokenAInfo || !tokenBInfo) return null;
    try {
      const value = calculatePoolValue(
        Number(pool.amountMintA),
        Number(pool.amountMintB),
        1, // Price B in terms of A (would need oracle for USD)
      );
      return formatCompactNumber(Number(value));
    } catch {
      return null;
    }
  }, [pool, tokenAInfo, tokenBInfo]);

  if (loadingA || loadingB) {
    return (
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-8 w-32" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`/pool/${pool.id}`}
      className="group rounded-lg border border-border bg-card p-4 transition-all hover:border-primary hover:shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-xs font-mono">
              {tokenAInfo?.symbol.slice(0, 3) || "TKN"}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-xs font-mono">
              {tokenBInfo?.symbol.slice(0, 3) || "TKN"}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="font-semibold text-foreground">
              {tokenAInfo?.symbol || "Token A"}/{tokenBInfo?.symbol || "Token B"}
            </div>
            <div className="text-xs text-muted-foreground">
              Pool {pool.poolIndex} • Fee: {((pool.feeBps + pool.protocolFeeBps) / 100).toFixed(2)}%
            </div>
            {hasNoLiquidity && (
              <Badge variant="destructive" className="w-fit text-xs">
                ⚠️ No Liquidity
              </Badge>
            )}
          </div>
        </div>

        <div className="hidden gap-8 md:flex">
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Reserves</div>
            <div className="font-semibold text-foreground text-sm">
              {formatCompactNumber(Number(pool.amountMintA))} /{" "}
              {formatCompactNumber(Number(pool.amountMintB))}
            </div>
          </div>
          {tvl && (
            <div className="text-right">
              <div className="text-sm text-muted-foreground">TVL (est.)</div>
              <div className="font-semibold text-foreground">${tvl}</div>
            </div>
          )}
        </div>

        <ArrowRight
          className="text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary"
          size={20}
        />
      </div>
    </Link>
  );
}

export function PoolList() {
  const { pools, isLoading, error, refetch } = usePools();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Failed to load pools. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (!pools || pools.length === 0) {
    return (
      <Alert>
        <AlertDescription>No liquidity pools found. Be the first to create one!</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">
          {pools.length} pool{pools.length !== 1 ? "s" : ""} available
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
          {isRefreshing ? (
            <>
              <Spinner className="mr-2 h-4 w-4" />
              Refreshing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-4">
        {pools.map((pool: any) => (
          <PoolCard key={pool.id} pool={pool} />
        ))}
      </div>
    </div>
  );
}
