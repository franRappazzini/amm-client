"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowDownUp, RefreshCw, Settings } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculatePriceImpact, calculateSwapOutput, formatPercent } from "@/lib/utils-amm";
import { formatAmount, parseAmount } from "@/lib/solana";
import { getUserPreferences, saveUserPreferences } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import { usePoolDetail, usePools, useUserData } from "@/hooks/use-database";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useAMM } from "@/hooks/use-amm";
import { useToast } from "@/hooks/use-toast";
import { useTokenBalance } from "@/hooks/use-token-balance";
import { useTokenInfo } from "@/hooks/use-token-info";
import { useWallet } from "@solana/wallet-adapter-react";

interface SwapCardProps {
  poolId?: string;
}

export function SwapCard({ poolId: initialPoolId }: SwapCardProps) {
  const { publicKey } = useWallet();
  const { swap, loading: ammLoading } = useAMM();
  const { pools, isLoading: poolsLoading } = usePools();
  const { user } = useUserData();
  const { toast } = useToast();

  const [selectedPoolId, setSelectedPoolId] = useState<string>(initialPoolId || "");
  const [inputAmount, setInputAmount] = useState("");
  const [isSwapAtoB, setIsSwapAtoB] = useState(true);
  const [isExactIn, setIsExactIn] = useState(true);
  const [slippage, setSlippage] = useState(0.5);
  const [showSlippageSettings, setShowSlippageSettings] = useState(false);
  const [showHighImpactWarning, setShowHighImpactWarning] = useState(false);
  const [acceptedRisk, setAcceptedRisk] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { pool, isLoading: poolLoading, refetch } = usePoolDetail(selectedPoolId || null);

  // Fetch token info
  const { tokenInfo: tokenAInfo } = useTokenInfo(pool?.mintA);
  const { tokenInfo: tokenBInfo } = useTokenInfo(pool?.mintB);

  // Fetch token balances
  const tokenABalance = useTokenBalance(pool?.mintA, tokenAInfo?.decimals);
  const tokenBBalance = useTokenBalance(pool?.mintB, tokenBInfo?.decimals);

  // Load user slippage preference
  useEffect(() => {
    if (publicKey) {
      const prefs = getUserPreferences(publicKey.toString());
      setSlippage(prefs.slippage);
    }
  }, [publicKey]);

  // Calculate swap output and price impact
  const swapPreview = useMemo(() => {
    if (!pool || !inputAmount || !tokenAInfo || !tokenBInfo) {
      return null;
    }

    try {
      const inputMint = isSwapAtoB ? pool.mintA : pool.mintB;
      const outputMint = isSwapAtoB ? pool.mintB : pool.mintA;
      const inputDecimals = isSwapAtoB ? tokenAInfo.decimals : tokenBInfo.decimals;
      const outputDecimals = isSwapAtoB ? tokenBInfo.decimals : tokenAInfo.decimals;

      const feeBps = pool.feeBps;
      const feePercentage = feeBps / 100;

      let inputAmountCalc: number;
      let outputAmountCalc: number;
      let priceImpact: number;

      if (isExactIn) {
        // User enters input amount, calculate output
        const reserveIn = Number(isSwapAtoB ? pool.amountMintA : pool.amountMintB);
        const reserveOut = Number(isSwapAtoB ? pool.amountMintB : pool.amountMintA);

        inputAmountCalc = Number(parseAmount(inputAmount, inputDecimals));
        outputAmountCalc = calculateSwapOutput(
          inputAmountCalc,
          reserveIn,
          reserveOut,
          feePercentage,
        ) as number;
        priceImpact = calculatePriceImpact(
          inputAmountCalc,
          reserveIn,
          outputAmountCalc,
          reserveOut,
        );
      } else {
        // User enters output amount, calculate input needed
        const reserveIn = Number(isSwapAtoB ? pool.amountMintA : pool.amountMintB);
        const reserveOut = Number(isSwapAtoB ? pool.amountMintB : pool.amountMintA);

        outputAmountCalc = Number(parseAmount(inputAmount, outputDecimals));
        // Calculate input needed: inputAmount = (reserveIn * outputAmount) / ((reserveOut - outputAmount) * (1 - fee))
        const numerator = reserveIn * outputAmountCalc;
        const denominator = (reserveOut - outputAmountCalc) * (1 - feePercentage / 100);
        inputAmountCalc = numerator / denominator;
        priceImpact = calculatePriceImpact(
          inputAmountCalc,
          reserveIn,
          outputAmountCalc,
          reserveOut,
        );
      }

      // Calculate slippage limit
      const slippageLimit = isExactIn
        ? Math.floor(outputAmountCalc * (1 - slippage / 100)) // Min output for exactIn
        : Math.floor(inputAmountCalc * (1 + slippage / 100)); // Max input for exactOut

      // Calculate fee
      const feeAmount = Math.floor((inputAmountCalc * feeBps) / 10000);

      return {
        inputAmount: formatAmount(inputAmountCalc, inputDecimals),
        inputAmountRaw: Math.floor(inputAmountCalc),
        outputAmount: formatAmount(outputAmountCalc, outputDecimals),
        outputAmountRaw: Math.floor(outputAmountCalc),
        slippageLimit,
        slippageLimitFormatted: isExactIn
          ? formatAmount(slippageLimit, outputDecimals)
          : formatAmount(slippageLimit, inputDecimals),
        priceImpact,
        priceImpactFormatted: formatPercent(priceImpact),
        feeAmount: formatAmount(feeAmount, inputDecimals),
        inputMint,
        outputMint,
        inputDecimals,
        outputDecimals,
      };
    } catch (err) {
      console.error("Error calculating swap:", err);
      return null;
    }
  }, [pool, inputAmount, tokenAInfo, tokenBInfo, isSwapAtoB, isExactIn, slippage]);

  // Check if liquidity is sufficient
  const hasInsufficientLiquidity = useMemo(() => {
    if (!pool || !inputAmount || !swapPreview) return false;

    const reserveOut = Number(isSwapAtoB ? pool.amountMintB : pool.amountMintA);
    const requiredReserve = Math.floor((swapPreview.outputAmountRaw * 101) / 100); // 1% buffer

    return reserveOut < requiredReserve;
  }, [pool, inputAmount, swapPreview, isSwapAtoB]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const handleSwapDirection = () => {
    setIsSwapAtoB(!isSwapAtoB);
    setInputAmount("");
  };

  const handleSlippageChange = (value: string) => {
    const newSlippage = parseFloat(value);
    setSlippage(newSlippage);
    if (publicKey) {
      saveUserPreferences(publicKey.toString(), { slippage: newSlippage });
    }
  };

  const handleSwap = async () => {
    if (!publicKey || !user || !pool || !swapPreview) {
      return;
    }

    // Check balance before swap
    const inputBalance = isSwapAtoB ? tokenABalance.balanceRaw : tokenBBalance.balanceRaw;
    const inputAmountBigInt = BigInt(swapPreview.inputAmountRaw);

    if (inputBalance < inputAmountBigInt) {
      toast({
        title: "Insufficient balance",
        description: `You need ${swapPreview.inputAmount} ${inputToken?.symbol} but only have ${isSwapAtoB ? tokenABalance.balance : tokenBBalance.balance}`,
        variant: "destructive",
      });
      return;
    }

    // Check for high price impact
    if (swapPreview.priceImpact > 10 && !acceptedRisk) {
      setShowHighImpactWarning(true);
      return;
    }

    try {
      const result = await swap(
        pool.poolIndex,
        swapPreview.inputMint,
        swapPreview.outputMint,
        BigInt(swapPreview.inputAmountRaw),
        BigInt(swapPreview.outputAmountRaw),
        Math.floor(slippage * 100),
        isExactIn,
        user.id,
        selectedPoolId,
      );

      if (result.success) {
        setInputAmount("");
        setAcceptedRisk(false);
        await refetch();
      }
    } catch (err) {
      console.error("Error executing swap:", err);
    }
  };

  const confirmHighImpactSwap = () => {
    setShowHighImpactWarning(false);
    setAcceptedRisk(true);
    handleSwap();
  };

  const getPriceImpactBadge = (impact: number) => {
    if (impact < 1) return { variant: "secondary" as const, emoji: "🟢", color: "text-green-600" };
    if (impact < 3) return { variant: "secondary" as const, emoji: "🟡", color: "text-yellow-600" };
    if (impact < 10)
      return { variant: "secondary" as const, emoji: "🟠", color: "text-orange-600" };
    return { variant: "destructive" as const, emoji: "🔴", color: "text-red-600" };
  };

  const inputToken = isSwapAtoB ? tokenAInfo : tokenBInfo;
  const outputToken = isSwapAtoB ? tokenBInfo : tokenAInfo;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Swap Tokens</CardTitle>
            <CardDescription>Exchange tokens in liquidity pools</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSlippageSettings(!showSlippageSettings)}
            >
              <Settings className="h-4 w-4" />
            </Button>
            {selectedPoolId && (
              <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
                {isRefreshing ? <Spinner className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Pool Selection */}
        {!initialPoolId && (
          <div className="space-y-2">
            <Label>Select Pool</Label>
            <Select value={selectedPoolId} onValueChange={setSelectedPoolId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a liquidity pool" />
              </SelectTrigger>
              <SelectContent>
                {poolsLoading ? (
                  <div className="flex items-center justify-center p-4">
                    <Spinner className="h-4 w-4" />
                  </div>
                ) : pools.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground">No pools available</div>
                ) : (
                  pools.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>
                      Pool {p.poolIndex}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Slippage Settings */}
        {showSlippageSettings && (
          <Card>
            <CardContent className="pt-4 space-y-2">
              <Label>Slippage Protection</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={slippage}
                  onChange={(e) => handleSlippageChange(e.target.value)}
                  step="0.1"
                  min="0.1"
                  max="50"
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground flex items-center">%</span>
              </div>
              <div className="flex gap-2">
                {[0.1, 0.5, 1.0].map((val) => (
                  <Button
                    key={val}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSlippageChange(val.toString())}
                  >
                    {val}%
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {pool && (
          <>
            {/* No liquidity warning */}
            {(Number(pool.amountMintA) === 0 || Number(pool.amountMintB) === 0) && (
              <Alert variant="destructive">
                <AlertDescription>
                  ⚠️ This pool has insufficient liquidity for swaps
                </AlertDescription>
              </Alert>
            )}

            {/* Input Token */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{isExactIn ? "You Pay" : "You Pay (estimated)"}</Label>
                {publicKey && inputToken && (
                  <span className="text-xs text-muted-foreground">
                    Balance: {isSwapAtoB ? tokenABalance.balance : tokenBBalance.balance}{" "}
                    {inputToken.symbol}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="0.00"
                  value={isExactIn ? inputAmount : swapPreview?.inputAmount || ""}
                  onChange={(e) => {
                    if (isExactIn) {
                      setInputAmount(e.target.value);
                      setAcceptedRisk(false);
                    }
                  }}
                  step={inputToken ? `${1 / Math.pow(10, inputToken.decimals)}` : "0.01"}
                  disabled={ammLoading || !isExactIn}
                  className="flex-1"
                />
                <Badge variant="secondary" className="px-4">
                  {inputToken?.symbol || (isSwapAtoB ? "Token A" : "Token B")}
                </Badge>
              </div>
            </div>

            {/* Swap Direction Button */}
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSwapDirection}
                disabled={ammLoading}
              >
                <ArrowDownUp className="h-4 w-4" />
              </Button>
            </div>

            {/* Output Token */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{isExactIn ? "You Receive (estimated)" : "You Receive"}</Label>
                {publicKey && outputToken && (
                  <span className="text-xs text-muted-foreground">
                    Balance: {isSwapAtoB ? tokenBBalance.balance : tokenABalance.balance}{" "}
                    {outputToken.symbol}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="0.00"
                  value={isExactIn ? swapPreview?.outputAmount || "" : inputAmount}
                  onChange={(e) => {
                    if (!isExactIn) {
                      setInputAmount(e.target.value);
                      setAcceptedRisk(false);
                    }
                  }}
                  step={outputToken ? `${1 / Math.pow(10, outputToken.decimals)}` : "0.01"}
                  disabled={ammLoading || isExactIn}
                  className="flex-1"
                />
                <Badge variant="secondary" className="px-4">
                  {outputToken?.symbol || (isSwapAtoB ? "Token B" : "Token A")}
                </Badge>
              </div>
            </div>

            {/* Swap Details */}
            {swapPreview && (
              <div className="rounded-lg bg-secondary/20 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {isExactIn ? "Min. received" : "Max. you will pay"}
                  </span>
                  <span className="font-medium">
                    {swapPreview.slippageLimitFormatted}{" "}
                    {isExactIn ? outputToken?.symbol : inputToken?.symbol}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Price Impact</span>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={getPriceImpactBadge(swapPreview.priceImpact).variant}
                      className={getPriceImpactBadge(swapPreview.priceImpact).color}
                    >
                      {getPriceImpactBadge(swapPreview.priceImpact).emoji}{" "}
                      {swapPreview.priceImpactFormatted}
                    </Badge>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Fee ({(pool.feeBps + pool.protocolFeeBps) / 100}%)
                  </span>
                  <span className="font-medium">
                    {swapPreview.feeAmount} {inputToken?.symbol}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Slippage Protection</span>
                  <span className="font-medium">{slippage}%</span>
                </div>
              </div>
            )}

            {/* Insufficient Liquidity Warning */}
            {hasInsufficientLiquidity && (
              <Alert variant="destructive">
                <AlertDescription>Insufficient pool liquidity for this trade size</AlertDescription>
              </Alert>
            )}

            {/* Exact In/Out Toggle */}
            <div className="flex items-center space-x-2">
              <Switch id="exact-mode" checked={isExactIn} onCheckedChange={setIsExactIn} />
              <Label htmlFor="exact-mode">{isExactIn ? "Exact Input" : "Exact Output"}</Label>
            </div>

            <Button
              onClick={handleSwap}
              disabled={
                ammLoading ||
                !publicKey ||
                !inputAmount ||
                !swapPreview ||
                hasInsufficientLiquidity ||
                Number(pool.amountMintA) === 0 ||
                Number(pool.amountMintB) === 0
              }
              className="w-full"
              size="lg"
            >
              {ammLoading && <Spinner className="mr-2 h-4 w-4" />}
              {ammLoading ? "Swapping..." : "Swap"}
            </Button>

            {!publicKey && (
              <Alert>
                <AlertDescription>Please connect your wallet to swap tokens</AlertDescription>
              </Alert>
            )}
          </>
        )}

        {!selectedPoolId && !initialPoolId && (
          <Alert>
            <AlertDescription>Please select a pool to start swapping</AlertDescription>
          </Alert>
        )}
      </CardContent>

      {/* High Price Impact Warning Dialog */}
      <AlertDialog open={showHighImpactWarning} onOpenChange={setShowHighImpactWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>🔴 High Price Impact Warning</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  This swap will have a price impact of{" "}
                  <strong>{swapPreview?.priceImpactFormatted}</strong>. You may receive
                  significantly less than expected.
                </p>
                <p className="text-sm text-muted-foreground">
                  Consider splitting your trade into smaller amounts or waiting for more liquidity.
                </p>
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="accept-risk"
                    checked={acceptedRisk}
                    onCheckedChange={(checked) => setAcceptedRisk(checked as boolean)}
                  />
                  <label
                    htmlFor="accept-risk"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    I understand the risks and want to proceed
                  </label>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAcceptedRisk(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmHighImpactSwap} disabled={!acceptedRisk}>
              Swap Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
