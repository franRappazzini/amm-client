"use client";

import { PoolList } from "@/components/pool-list";

export default function PoolsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Liquidity Pools</h1>
            <p className="text-muted-foreground">
              Browse and interact with available liquidity pools
            </p>
          </div>
        </div>
        <PoolList />
      </div>
    </main>
  );
}
