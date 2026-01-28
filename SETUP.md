# Setup Guide - AMM Client for Solana

## Steps to Complete Integration

### 1. Verify Your Anchor Program

First, make sure your program is compiled:

```bash
# In your Anchor project
anchor build
```

After compiling, your IDL should be in `target/idl/amm.json`

### 2. Get the Program ID and IDL

#### Program ID:

```bash
# In your Anchor project
solana program show <ADDRESS>
```

Or copy it from your `Anchor.toml`:

```toml
[programs.localnet]
amm = "<YOUR_PROGRAM_ID>"
```

#### IDL:

Copy the contents of `target/idl/amm.json` and update `lib/idl.ts` with the correct structure.

### 3. Update Configuration

In `lib/config.ts`, replace:

```typescript
export const PROGRAM_ID = new PublicKey("92NnZLZ8TS5Ay1UwAnQmtbYWbAFcEWtZcn7MwVkLhhMZ");
export const RPC_ENDPOINT = "http://localhost:8899"; // Adjust according to your network
```

### 4. Implement Integration Functions

In `lib/program-client.ts`, use the examples from `lib/integration-example.ts` to implement:

- `createPoolInstruction()`
- `depositLiquidityInstruction()`
- `redeemLpInstruction()`
- `swapInstruction()`

**Example:**

```typescript
export const createPoolInstruction = async (
  creator: PublicKey,
  mintA: PublicKey,
  mintB: PublicKey,
  amountA: bigint,
  amountB: bigint,
  connection: any,
  wallet: any,
): Promise<string> => {
  // Import createPoolExample from integration-example.ts
  return createPoolExample(creator, mintA, mintB, amountA, amountB, wallet);
};
```

### 5. Integrate with Your Components

#### In `app/create-pool/page.tsx`:

```typescript
"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useAMM } from "@/hooks/use-amm";
import { PublicKey } from "@solana/web3.js";

export default function CreatePoolPage() {
  const { publicKey } = useWallet();
  const { createPool, loading, error } = useAMM();

  const handleCreatePool = async () => {
    if (!formData.mintA || !formData.mintB) return;

    const tx = await createPool(
      formData.mintA,
      formData.mintB,
      BigInt(formData.amountA),
      BigInt(formData.amountB),
    );

    if (tx) {
      console.log("Pool created:", tx);
      // Update the UI
    }
  };

  // ... rest of component
}
```

#### In `components/pool-detail.tsx`:

```typescript
const { depositLiquidity, redeemLP, loading } = useAMM();

const handleDeposit = async () => {
  const tx = await depositLiquidity(
    poolId,
    BigInt(depositAmount),
    BigInt(depositAmount), // Amount B (calculate proportion)
    BigInt(0), // minLpOut
  );
};
```

### 6. Real-Time Data Fetching

To get real data from the blockchain, create a hook:

```typescript
// hooks/use-pools.ts
"use client";

import { useEffect, useState } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import * as anchor from "@anchor-lang/anchor";
import { IDL } from "@/lib/idl";
import { PROGRAM_ID } from "@/lib/config";

export function usePools() {
  const { connection } = useConnection();
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPools = async () => {
      const provider = new anchor.AnchorProvider(connection, { publicKey: null } as any, {
        commitment: "confirmed",
      });

      const program = new anchor.Program(IDL as any, PROGRAM_ID, provider);

      // Find all accounts of type LiquidityPool
      const accounts = await program.account.liquidityPool.all();
      setPools(accounts);
      setLoading(false);
    };

    fetchPools();
  }, [connection]);

  return { pools, loading };
}
```

Then use it in `components/pool-list.tsx`:

```typescript
import { usePools } from '@/hooks/use-pools';

export function PoolList() {
  const { pools, loading } = usePools();

  if (loading) return <div>Loading pools...</div>;

  return (
    <div className="grid gap-4">
      {pools.map((pool, idx) => (
        // Render the pool
      ))}
    </div>
  );
}
```

### 7. Local Testing

To test locally:

1. **Start the local validator:**

```bash
solana-test-validator
```

2. **Deploy your program:**

```bash
anchor deploy
```

3. **Start the client:**

```bash
npm run dev
```

4. **Connect your wallet:**
   - Install Phantom or Solflare
   - Switch to localhost in the wallet
   - Request test SOL: `solana airdrop 10`

### 8. Test the Functions

**Create a Pool:**

1. Go to `/create-pool`
2. Enter two mint addresses (you can create test tokens with `spl-token`)
3. Enter initial amounts
4. Click "Create Pool"

**Deposit Liquidity:**

1. Go to `/`
2. Click on a pool
3. Enter amounts and click "Deposit Liquidity"

**Redeem LP:**

1. Go to pool details
2. Click on the "Redeem LP" tab
3. Enter the amount of LP tokens
4. Click "Redeem LP"

### 9. Error Handling

Make sure to handle common errors:

```typescript
try {
  // Program call
} catch (error) {
  if (error.code === 6000) {
    // Program error
  } else if (error.code === -32602) {
    // RPC error
  }
  setError(error.message);
}
```

### 10. Production Deployment

To deploy to mainnet:

1. Replace the RPC_ENDPOINT:

```typescript
export const RPC_ENDPOINT = "https://api.mainnet-beta.solana.com";
```

2. Use the mainnet Program ID

3. Update metadata in `app/layout.tsx`

4. Deploy with:

```bash
npm run build
npm start
```

## Expected Data Structure

Your program should have these accounts:

```rust
pub struct LiquidityPool {
    pub id: u64,
    pub mint_a: Pubkey,
    pub mint_b: Pubkey,
    pub lp_mint: Pubkey,
    pub vault_a: Pubkey,
    pub vault_b: Pubkey,
    pub reserve_a: u64,
    pub reserve_b: u64,
    pub lp_supply: u64,
}

pub struct GlobalConfig {
    pub pool_count: u64,
    pub fee_bps: u16,
    pub protocol_fee_bps: u16,
}
```

## Common Troubleshooting

### Error: "Cannot find module"

```bash
npm install
npm run dev
```

### Wallet won't connect

- Verify you're on the correct network
- Make sure RPC_ENDPOINT is accessible
- Reload the page after connecting

### Transaction rejected

- Verify you have enough SOL for fees
- Check that accounts exist
- Review the order of accounts in instructions

### PDA Error

- Make sure to use the exact seeds from the program
- Verify the program ID is correct
- Seeds must match your Anchor program

## Useful Resources

- [Anchor Book](https://book.anchor-lang.com/)
- [Solana Web3.js Docs](https://solana-labs.github.io/solana-web3.js/)
- [Solana Dev Docs](https://docs.solana.com/)

---

That's it! Your AMM client should be fully functional. If you have problems, check the console logs and your Anchor program.
