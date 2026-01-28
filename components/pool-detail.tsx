"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calculateLPTokens, calculateRedeemAmounts } from "@/lib/utils-amm";
import { formatAmount, parseAmount } from "@/lib/solana";
import { useEffect, useMemo, useState } from "react";
import { usePoolDetail, useUserData } from "@/hooks/use-database";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { getUserPreferences } from "@/lib/utils";
import { useAMM } from "@/hooks/use-amm";
import { useTokenBalance } from "@/hooks/use-token-balance";
import { useTokenInfo } from "@/hooks/use-token-info";
import { useWallet } from "@solana/wallet-adapter-react";

interface PoolDetailProps {
  poolId: string;
}

export function PoolDetail({ poolId }: PoolDetailProps) {
  const { publicKey } = useWallet();
  const { depositLiquidity, redeemLP, loading: ammLoading } = useAMM();
  const { pool, isLoading: poolLoading, refetch } = usePoolDetail(poolId);
  const { user } = useUserData();

  useEffect(() => console.log({ pool }), [pool]);

  const [activeTab, setActiveTab] = useState("deposit");
  const [depositAmountA, setDepositAmountA] = useState("");
  const [depositAmountB, setDepositAmountB] = useState("");
  const [redeemAmount, setRedeemAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch token info
  const { tokenInfo: tokenAInfo, isLoading: loadingA } = useTokenInfo(pool?.mintA);
  const { tokenInfo: tokenBInfo, isLoading: loadingB } = useTokenInfo(pool?.mintB);

  // Fetch token balances
  const tokenABalance = useTokenBalance(pool?.mintA, tokenAInfo?.decimals);
  const tokenBBalance = useTokenBalance(pool?.mintB, tokenBInfo?.decimals);
  const lpBalance = useTokenBalance(pool?.lpMint, 9);

  // Get user slippage preference
  const slippage = publicKey ? getUserPreferences(publicKey.toString()).slippage : 0.5;

  // Calculate preview values for deposits
  const depositPreview = useMemo(() => {
    if (!pool || !depositAmountA || !depositAmountB || !tokenAInfo || !tokenBInfo) {
      return null;
    }

    try {
      const amountA = Number(parseAmount(depositAmountA, tokenAInfo.decimals));
      const amountB = Number(parseAmount(depositAmountB, tokenBInfo.decimals));
      const reserveA = Number(pool.amountMintA);
      const reserveB = Number(pool.amountMintB);
      const lpSupply = Number(pool.lpSupply);

      const lpTokens = calculateLPTokens(amountA, amountB, reserveA, reserveB, lpSupply) as number;
      const minLpOut = (lpTokens * Math.floor((100 - slippage) * 100)) / 10000;

      return {
        lpTokens: formatAmount(lpTokens, 9), // LP tokens typically have 9 decimals
        minLpOut,
      };
    } catch (err) {
      return null;
    }
  }, [pool, depositAmountA, depositAmountB, tokenAInfo, tokenBInfo, slippage]);

  // Calculate preview values for redemptions
  const redeemPreview = useMemo(() => {
    if (!pool || !redeemAmount || !tokenAInfo || !tokenBInfo) {
      return null;
    }

    try {
      const lpAmount = Number(parseAmount(redeemAmount, 9)); // LP tokens typically have 9 decimals
      const reserveA = Number(pool.amountMintA);
      const reserveB = Number(pool.amountMintB);
      const lpSupply = Number(pool.lpSupply);

      const { amountA, amountB } = calculateRedeemAmounts(
        lpAmount,
        reserveA,
        reserveB,
        lpSupply,
      ) as { amountA: number; amountB: number };

      return {
        amountA: formatAmount(amountA, tokenAInfo.decimals),
        amountB: formatAmount(amountB, tokenBInfo.decimals),
      };
    } catch (err) {
      return null;
    }
  }, [pool, redeemAmount, tokenAInfo, tokenBInfo]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const handleDeposit = async () => {
    if (!publicKey || !user) {
      setError("Please connect your wallet");
      return;
    }
    if (!depositAmountA || !depositAmountB) {
      setError("Please enter both amounts");
      return;
    }
    if (!pool || !tokenAInfo || !tokenBInfo || !depositPreview) {
      setError("Pool data not loaded");
      return;
    }

    setError(null);

    try {
      const amountA = parseAmount(depositAmountA, tokenAInfo.decimals);
      const amountB = parseAmount(depositAmountB, tokenBInfo.decimals);

      // Check balances before deposit
      if (tokenABalance.balanceRaw < amountA) {
        setError(`Insufficient ${tokenAInfo.symbol}. You have ${tokenABalance.balance}`);
        return;
      }

      if (tokenBBalance.balanceRaw < amountB) {
        setError(`Insufficient ${tokenBInfo.symbol}. You have ${tokenBBalance.balance}`);
        return;
      }

      const result = await depositLiquidity(
        pool.poolIndex,
        amountA,
        amountB,
        BigInt(Math.floor(depositPreview.minLpOut)),
        user.id,
      );

      if (result.success) {
        setDepositAmountA("");
        setDepositAmountB("");
        await refetch();
      } else if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  const handleRedeem = async () => {
    if (!publicKey || !user) {
      setError("Please connect your wallet");
      return;
    }
    if (!redeemAmount) {
      setError("Please enter LP amount");
      return;
    }
    if (!pool) {
      setError("Pool data not loaded");
      return;
    }

    setError(null);

    try {
      const lpAmount = parseAmount(redeemAmount, 9);

      // Check LP balance before redeem
      if (lpBalance.balanceRaw < lpAmount) {
        setError(`Insufficient LP tokens. You have ${lpBalance.balance}`);
        return;
      }

      const result = await redeemLP(parseInt(poolId), lpAmount, user.id);

      if (result.success) {
        setRedeemAmount("");
        await refetch();
      } else if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  const hasNoLiquidity = pool && (Number(pool.amountMintA) === 0 || Number(pool.amountMintB) === 0);

  if (poolLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!pool) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Pool not found</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pool Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <CardTitle className="text-2xl">
                  {tokenAInfo?.symbol || "Token A"}/{tokenBInfo?.symbol || "Token B"}
                </CardTitle>
                <CardDescription>Pool Index: {pool.poolIndex}</CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
              {isRefreshing ? <Spinner className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {hasNoLiquidity && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>
                ⚠️ This pool has no liquidity. Swaps are not possible.
              </AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-sm text-muted-foreground">Fee</div>
              <div className="text-2xl font-bold">
                {((pool.feeBps + pool.protocolFeeBps) / 100).toFixed(2)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">
                {tokenAInfo?.symbol || "Token A"} Reserve
              </div>
              <div className="text-2xl font-bold">
                {tokenAInfo
                  ? formatAmount(Number(pool.amountMintA), tokenAInfo.decimals)
                  : pool.amountMintA}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">
                {tokenBInfo?.symbol || "Token B"} Reserve
              </div>
              <div className="text-2xl font-bold">
                {tokenBInfo
                  ? formatAmount(Number(pool.amountMintB), tokenBInfo.decimals)
                  : pool.amountMintB}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">LP Supply</div>
              <div className="text-2xl font-bold">{formatAmount(Number(pool.lpSupply), 9)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Deposit/Redeem */}
      <Card>
        <CardHeader>
          <CardTitle>Liquidity Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="deposit">Add Liquidity</TabsTrigger>
              <TabsTrigger value="redeem">Remove Liquidity</TabsTrigger>
            </TabsList>

            {/* Deposit Tab */}
            <TabsContent value="deposit" className="space-y-4 pt-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">
                    {tokenAInfo?.symbol || "Token A"} Amount
                  </label>
                  {publicKey && tokenAInfo && (
                    <span className="text-xs text-muted-foreground">
                      Balance: {tokenABalance.balance} {tokenAInfo.symbol}
                    </span>
                  )}
                </div>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={depositAmountA}
                  onChange={(e) => {
                    setDepositAmountA(e.target.value);
                    setError(null);
                  }}
                  step={tokenAInfo ? `${1 / Math.pow(10, tokenAInfo.decimals)}` : "0.01"}
                  disabled={ammLoading}
                />
                {loadingA && <Spinner className="h-4 w-4" />}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">
                    {tokenBInfo?.symbol || "Token B"} Amount
                  </label>
                  {publicKey && tokenBInfo && (
                    <span className="text-xs text-muted-foreground">
                      Balance: {tokenBBalance.balance} {tokenBInfo.symbol}
                    </span>
                  )}
                </div>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={depositAmountB}
                  onChange={(e) => {
                    setDepositAmountB(e.target.value);
                    setError(null);
                  }}
                  step={tokenBInfo ? `${1 / Math.pow(10, tokenBInfo.decimals)}` : "0.01"}
                  disabled={ammLoading}
                />
                {loadingB && <Spinner className="h-4 w-4" />}
              </div>

              {depositPreview && (
                <div className="rounded-lg bg-secondary/20 p-3">
                  <div className="text-sm text-muted-foreground">You will receive (estimated)</div>
                  <div className="text-lg font-semibold">~{depositPreview.lpTokens} LP</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Min LP with {slippage}% slippage: {formatAmount(depositPreview.minLpOut, 9)}
                  </div>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleDeposit}
                disabled={ammLoading || !publicKey || !depositAmountA || !depositAmountB}
                className="w-full"
              >
                {ammLoading && <Spinner className="mr-2 h-4 w-4" />}
                {ammLoading ? "Processing..." : "Add Liquidity"}
              </Button>
            </TabsContent>

            {/* Redeem Tab */}
            <TabsContent value="redeem" className="space-y-4 pt-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">LP Token Amount</label>
                  {publicKey && (
                    <span className="text-xs text-muted-foreground">
                      Balance: {lpBalance.balance} LP
                    </span>
                  )}
                </div>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={redeemAmount}
                  onChange={(e) => {
                    setRedeemAmount(e.target.value);
                    setError(null);
                  }}
                  step="0.000000001"
                  disabled={ammLoading}
                />
              </div>

              {redeemPreview && (
                <div className="rounded-lg bg-secondary/20 p-3 space-y-2">
                  <div className="text-sm text-muted-foreground mb-2">
                    You will receive (estimated):
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">{tokenAInfo?.symbol || "Token A"}</span>
                    <span className="font-semibold">~{redeemPreview.amountA}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">{tokenBInfo?.symbol || "Token B"}</span>
                    <span className="font-semibold">~{redeemPreview.amountB}</span>
                  </div>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleRedeem}
                disabled={ammLoading || !publicKey || !redeemAmount}
                className="w-full"
              >
                {ammLoading && <Spinner className="mr-2 h-4 w-4" />}
                {ammLoading ? "Processing..." : "Remove Liquidity"}
              </Button>
            </TabsContent>
          </Tabs>

          {!publicKey && (
            <Alert className="mt-4">
              <AlertDescription>Please connect your wallet to manage liquidity</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
