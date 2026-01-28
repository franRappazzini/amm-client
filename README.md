# AMM Client for Solana

**Solana Program (Anchor)**: https://github.com/franRappazzini/amm

A complete Automated Market Maker (AMM) client for Solana built with Next.js, featuring a modern interface and PostgreSQL database integration.

## Features

- **Create Liquidity Pools**: Initialize new pools with token pairs and initial liquidity
- **Add Liquidity**: Deposit tokens into pools and receive LP tokens in return
- **Remove Liquidity**: Redeem LP tokens to withdraw your share from pools
- **Token Swaps**: Swap between tokens with real-time price calculations and slippage protection
- **User Profiles**: Track your positions, trades history, and portfolio performance
- **Database Integration**: Automatic synchronization of pools, trades, and positions
- **Wallet Support**: Connect with Phantom, Solflare, and other Solana wallets
- **Dark/Light Mode**: Toggle between themes with system preference support
- **Token Metadata**: Automatic fetching of token symbols, names, and decimals from Metaplex

## Quick Start

### Automated Setup (Recommended)

```bash
# 1. Run setup script (starts PostgreSQL in Docker and configures everything)
./setup-local.sh

# 2. Start development
pnpm dev
```

Your app will be running at `http://localhost:3000`

### Manual Setup

**Option A: PostgreSQL with Docker**

```bash
docker run --name amm-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=amm_db \
  -p 5432:5432 \
  -d postgres:14

pnpm install
pnpm prisma:push
pnpm dev
```

**Option B: Vercel Postgres**

```bash
vercel login
vercel link
vercel env pull .env.local
pnpm prisma:push
pnpm dev
```

**Option C: Neon (Free)**

1. Create account at [neon.tech](https://neon.tech)
2. Copy connection string to `.env.local`
3. `pnpm install && pnpm prisma:push && pnpm dev`

## Available Commands

```bash
pnpm dev              # Development server
pnpm build            # Production build
pnpm start            # Production server
pnpm prisma:studio    # View database in browser
pnpm prisma:push      # Apply schema to DB
pnpm prisma:generate  # Regenerate Prisma Client
```

## Project Structure

```
├── app/
│   ├── layout.tsx          # Main layout with navigation
│   ├── page.tsx            # Home - list of available pools
│   ├── create-pool/        # Create pool page
│   ├── pool/[id]/          # Pool detail page
│   └── profile/            # User profile page
├── components/
│   ├── wallet-provider.tsx # Wallet provider
│   ├── wallet-button.tsx   # Connection button
│   ├── navigation.tsx      # Navigation bar
│   ├── pool-list.tsx       # Pools list
│   └── pool-detail.tsx     # Pool details
├── lib/
│   ├── config.ts          # Configuration (Program ID, RPC, etc.)
│   ├── types.ts           # TypeScript types
│   ├── solana.ts          # Solana utilities
│   ├── idl.ts             # Program IDL
│   ├── program-client.ts  # Program client
│   ├── prisma.ts          # Prisma client (singleton)
│   ├── db.ts              # Database functions
│   └── utils-amm.ts       # AMM utilities
├── app/api/               # API Routes
│   ├── users/
│   ├── pools/
│   ├── trades/
│   ├── positions/
│   └── stats/
├── hooks/
│   ├── use-amm.ts         # Hooks to interact with the program
│   └── use-database.ts    # Database hooks (SWR)
├── prisma/
│   └── schema.prisma      # Database schema
└── app/globals.css        # Global styles
```

## Configuration

### 1. Configure your Program ID and RPC

In `lib/config.ts`:

```typescript
export const PROGRAM_ID = new PublicKey("92NnZLZ8TS5Ay1UwAnQmtbYWbAFcEWtZcn7MwVkLhhMZ");
export const RPC_ENDPOINT = "http://localhost:8899"; // For localhost
```

### 2. Connect your IDL

Make sure the `lib/idl.ts` file contains the correct IDL from your program. You can generate it with:

```bash
anchor build
```

### 3. Install dependencies

```bash
pnpm install
```

## Development

Start the development server:

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Troubleshooting

### "Cannot find module '@anchor-lang/anchor'"

Install the dependency: `pnpm install @anchor-lang/anchor`

### Wallet won't connect

Make sure that:

1. The RPC_ENDPOINT in `lib/config.ts` is correct
2. You have a wallet installed (Phantom or Solflare)
3. The local validator is running (if using localhost)

### Transactions fail

Verify that:

1. The Program ID is correct
2. All required accounts are included
3. Token mints exist
4. You have enough tokens for the transactions

---

Built with Next.js, Solana Web3.js, Prisma, and Anchor
