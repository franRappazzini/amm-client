"use client";

import { SwapCard } from "@/components/swap-card";

export default function SwapPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Swap Tokens</h1>
          <p className="text-muted-foreground">Exchange tokens using available liquidity pools</p>
        </div>
        <SwapCard />
      </div>
    </main>
  );
}
