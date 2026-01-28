"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { PoolDetail } from "@/components/pool-detail";
import { SwapCard } from "@/components/swap-card";
import { use } from "react";

interface PoolPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function PoolPage({ params }: PoolPageProps) {
  const { id: poolId } = use(params);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Tabs defaultValue="liquidity" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="liquidity">Liquidity</TabsTrigger>
            <TabsTrigger value="swap">Swap</TabsTrigger>
          </TabsList>

          <TabsContent value="liquidity">
            <PoolDetail poolId={poolId} />
          </TabsContent>

          <TabsContent value="swap">
            <SwapCard poolId={poolId} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
