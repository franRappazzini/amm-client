"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useUserTrades, useUserPositions, useUserData } from "@/hooks/use-database";
import { useTokenInfo } from "@/hooks/use-token-info";
import { getSolanaExplorerUrl, formatCompactNumber } from "@/lib/utils";
import { formatAmount } from "@/lib/solana";

function TradeRow({ trade }: { trade: any }) {
  const { tokenInfo: tokenIn } = useTokenInfo(trade.tokenInMint);
  const { tokenInfo: tokenOut } = useTokenInfo(trade.tokenOutMint);

  const date = new Date(trade.createdAt);
  const explorerUrl = getSolanaExplorerUrl(trade.transactionHash, "devnet");

  return (
    <TableRow>
      <TableCell className="font-mono text-xs">
        {date.toLocaleDateString()} {date.toLocaleTimeString()}
      </TableCell>
      <TableCell>
        <Badge variant="secondary">Swap</Badge>
      </TableCell>
      <TableCell className="font-medium">
        {tokenIn?.symbol || "TKN"} → {tokenOut?.symbol || "TKN"}
      </TableCell>
      <TableCell className="text-right">
        <div className="space-y-1">
          <div className="text-sm">
            {formatCompactNumber(Number(trade.tokenInAmount))} {tokenIn?.symbol}
          </div>
          <div className="text-sm text-muted-foreground">
            {formatCompactNumber(Number(trade.tokenOutAmount))} {tokenOut?.symbol}
          </div>
        </div>
      </TableCell>
      <TableCell className="text-right">
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          View
          <ExternalLink size={12} />
        </a>
      </TableCell>
    </TableRow>
  );
}

function PositionRow({ position }: { position: any }) {
  // Note: In a full implementation, you'd fetch the pool details
  // and show token symbols, etc.

  return (
    <TableRow>
      <TableCell className="font-medium">Pool {position.poolId}</TableCell>
      <TableCell className="text-right">
        {formatCompactNumber(Number(position.lpTokenAmount))}
      </TableCell>
      <TableCell className="text-right">
        {new Date(position.updatedAt).toLocaleDateString()}
      </TableCell>
    </TableRow>
  );
}

export default function ProfilePage() {
  const { publicKey } = useWallet();
  const { user, isLoading: userLoading } = useUserData();
  const { trades, isLoading: tradesLoading } = useUserTrades(50);
  const { positions, isLoading: positionsLoading } = useUserPositions();
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    if (publicKey) {
      navigator.clipboard.writeText(publicKey.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!publicKey) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">Profile</h1>
            <Alert>
              <AlertDescription>Please connect your wallet to view your profile</AlertDescription>
            </Alert>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Profile</h1>
          <p className="text-muted-foreground">Manage your account and view your activity</p>
        </div>

        {/* Wallet Address Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Wallet Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Wallet Address</label>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 p-3 font-mono text-sm">
                <span className="flex-1 overflow-hidden text-ellipsis">{publicKey.toString()}</span>
                <button
                  onClick={handleCopyAddress}
                  className="rounded-md p-2 hover:bg-secondary transition-colors"
                  title="Copy address"
                >
                  <Copy size={16} className={copied ? "text-primary" : "text-muted-foreground"} />
                </button>
                <a
                  href={`https://explorer.solana.com/address/${publicKey.toString()}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md p-2 hover:bg-secondary transition-colors"
                  title="View on Solana Explorer"
                >
                  <ExternalLink size={16} className="text-muted-foreground" />
                </a>
              </div>
            </div>

            {userLoading && (
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-full" />
              </div>
            )}

            {user && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Member Since</label>
                <div className="text-sm">
                  {new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Liquidity Positions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Liquidity Positions</CardTitle>
            <CardDescription>Your active liquidity provider positions</CardDescription>
          </CardHeader>
          <CardContent>
            {positionsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : positions.length === 0 ? (
              <Alert>
                <AlertDescription>You don't have any liquidity positions yet</AlertDescription>
              </Alert>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pool</TableHead>
                    <TableHead className="text-right">LP Tokens</TableHead>
                    <TableHead className="text-right">Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {positions.map((position: any) => (
                    <PositionRow key={position.id} position={position} />
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Your recent swaps and liquidity operations</CardDescription>
          </CardHeader>
          <CardContent>
            {tradesLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : trades.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No transaction history yet. Start trading to see your activity here!
                </AlertDescription>
              </Alert>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Pool</TableHead>
                      <TableHead className="text-right">Amounts</TableHead>
                      <TableHead className="text-right">Tx</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trades.map((trade: any) => (
                      <TradeRow key={trade.id} trade={trade} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
