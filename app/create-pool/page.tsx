"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { parseAmount } from "@/lib/solana";
import { useAMM } from "@/hooks/use-amm";
import { useRouter } from "next/navigation";
import { useTokenBalance } from "@/hooks/use-token-balance";
import { useTokenInfo } from "@/hooks/use-token-info";
import { useWallet } from "@solana/wallet-adapter-react";

export default function CreatePoolPage() {
  const { publicKey } = useWallet();
  const router = useRouter();
  const { createPool, loading } = useAMM();

  const [formData, setFormData] = useState({
    mintA: "",
    mintB: "",
    amountA: "",
    amountB: "",
  });
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch token info for both mints
  const { tokenInfo: tokenAInfo, isLoading: loadingA } = useTokenInfo(formData.mintA || null);
  const { tokenInfo: tokenBInfo, isLoading: loadingB } = useTokenInfo(formData.mintB || null);

  // Fetch token balances
  const tokenABalance = useTokenBalance(formData.mintA || null, tokenAInfo?.decimals);
  const tokenBBalance = useTokenBalance(formData.mintB || null, tokenBInfo?.decimals);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleCreatePool = async () => {
    if (!publicKey) {
      setError("Please connect your wallet first");
      return;
    }

    if (!formData.mintA || !formData.mintB || !formData.amountA || !formData.amountB) {
      setError("Please fill in all fields");
      return;
    }

    if (formData.mintA === formData.mintB) {
      setError("Token A and Token B must be different");
      return;
    }

    const amountA = parseFloat(formData.amountA);
    const amountB = parseFloat(formData.amountB);

    if (amountA <= 0 || amountB <= 0) {
      setError("Amounts must be greater than 0");
      return;
    }

    if (!tokenAInfo || !tokenBInfo) {
      setError("Unable to load token metadata. Please check the mint addresses.");
      return;
    }

    setIsValidating(true);
    setError(null);

    try {
      // Parse amounts with proper decimals
      const amountABigInt = parseAmount(formData.amountA, tokenAInfo.decimals);
      const amountBBigInt = parseAmount(formData.amountB, tokenBInfo.decimals);

      // Check balances before creating pool
      if (tokenABalance.balanceRaw < amountABigInt) {
        setError(`Insufficient ${tokenAInfo.symbol}. You have ${tokenABalance.balance}`);
        return;
      }

      if (tokenBBalance.balanceRaw < amountBBigInt) {
        setError(`Insufficient ${tokenBInfo.symbol}. You have ${tokenBBalance.balance}`);
        return;
      }

      // Create pool
      const result = await createPool(formData.mintA, formData.mintB, amountABigInt, amountBBigInt);

      if (result.success) {
        // Navigate to pools list
        router.push("/pools");
      } else if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setIsValidating(false);
    }
  };

  const isFormValid =
    formData.mintA &&
    formData.mintB &&
    formData.amountA &&
    formData.amountB &&
    tokenAInfo &&
    tokenBInfo;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Create Liquidity Pool
          </h1>
          <p className="text-muted-foreground">
            Create a new liquidity pool by providing initial token amounts
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Pool Configuration</CardTitle>
            <CardDescription>Enter the details for your new liquidity pool</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Token A Mint Address</label>
              <Input
                name="mintA"
                placeholder="11111111111111111111111111111112"
                value={formData.mintA}
                onChange={handleInputChange}
                className="font-mono text-sm"
                disabled={loading}
              />
              {loadingA && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Spinner className="h-3 w-3" />
                  Loading token info...
                </div>
              )}
              {tokenAInfo && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{tokenAInfo.symbol}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {tokenAInfo.name} • {tokenAInfo.decimals} decimals
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Token B Mint Address</label>
              <Input
                name="mintB"
                placeholder="11111111111111111111111111111112"
                value={formData.mintB}
                onChange={handleInputChange}
                className="font-mono text-sm"
                disabled={loading}
              />
              {loadingB && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Spinner className="h-3 w-3" />
                  Loading token info...
                </div>
              )}
              {tokenBInfo && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{tokenBInfo.symbol}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {tokenBInfo.name} • {tokenBInfo.decimals} decimals
                  </span>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">
                    Initial Amount {tokenAInfo?.symbol || "A"}
                  </label>
                  {publicKey && tokenAInfo && (
                    <span className="text-xs text-muted-foreground">
                      Balance: {tokenABalance.balance} {tokenAInfo.symbol}
                    </span>
                  )}
                </div>
                <Input
                  name="amountA"
                  type="number"
                  placeholder="0.00"
                  value={formData.amountA}
                  onChange={handleInputChange}
                  step="0.01"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">
                    Initial Amount {tokenBInfo?.symbol || "B"}
                  </label>
                  {publicKey && tokenBInfo && (
                    <span className="text-xs text-muted-foreground">
                      Balance: {tokenBBalance.balance} {tokenBInfo.symbol}
                    </span>
                  )}
                </div>
                <Input
                  name="amountB"
                  type="number"
                  placeholder="0.00"
                  value={formData.amountB}
                  onChange={handleInputChange}
                  step="0.01"
                  disabled={loading}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive bg-destructive/5 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              onClick={handleCreatePool}
              disabled={loading || isValidating || !publicKey || !isFormValid}
              className="w-full"
              size="lg"
            >
              {(loading || isValidating) && <Spinner className="mr-2 h-4 w-4" />}
              {isValidating ? "Validating..." : loading ? "Creating Pool..." : "Create Pool"}
            </Button>

            {!publicKey && (
              <div className="rounded-lg border border-secondary bg-secondary/5 p-3 text-sm text-secondary-foreground">
                Please connect your wallet to create a pool
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
