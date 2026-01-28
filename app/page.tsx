"use client";

import { PoolList } from "@/components/pool-list";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-4">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground">
            Trading Pairs
          </h1>
          <p className="text-lg text-muted-foreground">
            Explore and trade on available liquidity pools. Provide liquidity to earn fees.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Available Pools</h2>
          </div>
          <PoolList />
        </div>
      </div>
    </main>
  );
}
