# Database Setup - Vercel Postgres

This guide will help you set up Vercel Postgres for your AMM client.

## Prerequisites

- Vercel account (vercel.com)
- Next.js project deployed on Vercel (or local for development)

## Step 1: Create Database on Vercel

1. Go to your Vercel dashboard (https://vercel.com/dashboard)
2. Select your project
3. Go to the "Storage" tab
4. Click "Create Database" → "Postgres"
5. Follow the wizard steps

## Step 2: Configure Environment Variables

Once the database is created, Vercel will automatically provide:

- `DATABASE_URL` - PostgreSQL connection string

These variables will be automatically added to your project.

### For Local Development

If you want to work locally, you need:

1. Download the `.env.local` file from Vercel or copy the `DATABASE_URL`
2. Create a `.env.local` file in your project
3. Add the URL:

```env
DATABASE_URL="postgresql://..."
```

## Step 3: Install Dependencies

```bash
npm install @prisma/client @vercel/postgres prisma
```

The dependencies are already in `package.json`, just run the command.

## Step 4: Run Migrations

Prisma uses migrations to manage database changes.

```bash
# Generate and run initial migration
npx prisma migrate dev --name init

# This will create the tables defined in prisma/schema.prisma
```

## Step 5: Verify the Database

To see the data in your database:

```bash
npx prisma studio
```

This opens a graphical interface at http://localhost:5555 where you can view and manage data.

## Data Structure

### Users

- `id`: Unique ID
- `walletAddress`: Solana wallet address (unique)
- `createdAt`: Creation date
- `updatedAt`: Last update

### LiquidityPools

- `id`: Unique ID
- `poolIndex`: Pool index on blockchain
- `tokenAMint`: Token A mint
- `tokenBMint`: Token B mint
- `lpMintAddress`: LP token mint
- `tokenAReserve`: Token A reserves
- `tokenBReserve`: Token B reserves
- `lpTokenSupply`: Total LP token supply

### LiquidityPositions

- `id`: Unique ID
- `userId`: Reference to user
- `poolId`: Reference to pool
- `lpTokenAmount`: Amount of LP tokens owned
- Unique index on (userId, poolId)

### Trades

- `id`: Unique ID
- `userId`: User who made the trade
- `poolId`: Pool where the trade was made
- `tokenInMint`: Token sent
- `tokenOutMint`: Token received
- `tokenInAmount`: Amount sent
- `tokenOutAmount`: Amount received
- `fee`: Fee paid
- `priceImpact`: Price impact
- `slippage`: Slippage
- `transactionHash`: Transaction hash (unique)
- `createdAt`: Trade timestamp

## API Endpoints

### Users

- `GET /api/users?wallet={walletAddress}` - Get user
- `POST /api/users` - Create/get user (with body: { walletAddress })

### Pools

- `GET /api/pools` - Get all pools
- `POST /api/pools` - Create new pool
- `GET /api/pools/[id]` - Get pool details
- `PATCH /api/pools` - Update pool reserves

### Positions

- `GET /api/positions?userId={id}` - Get user positions
- `GET /api/positions?userId={id}&poolId={id}` - Get specific position
- `POST /api/positions` - Create/update position
- `DELETE /api/positions` - Remove position

### Trades

- `GET /api/trades?userId={id}` - Get user trades
- `GET /api/trades?poolId={id}` - Get pool trades
- `POST /api/trades` - Create new trade

### Stats

- `GET /api/stats?userId={id}` - User statistics
- `GET /api/stats?poolId={id}` - Pool statistics

## Available Hooks

Use these hooks in your components:

```typescript
import {
  useUserData,
  usePools,
  usePoolDetail,
  useUserTrades,
  useUserPositions,
  useUserStats,
  usePoolStats,
  useCreatePool,
  useCreateTrade,
  useCreatePosition,
  useRemovePosition,
} from '@/hooks/use-database';

// In your component
function MyComponent() {
  const { user } = useUserData();
  const { pools } = usePools();

  return <div>{user?.walletAddress}</div>;
}
```

## Troubleshooting

### Error: "Invalid DATABASE_URL"

- Verify that you've copied the URL correctly
- Make sure the URL starts with `postgresql://`

### Error: "FATAL: Ident authentication failed"

- This error occurs when the environment variable is missing
- Verify that `DATABASE_URL` is configured in `.env.local`

### Tables don't exist

- Run `npx prisma migrate dev --name init`
- Verify that the migration completed successfully

### Connection refused

- If using local Postgres, verify that the server is running
- For Vercel Postgres, check your internet connection

## Next Steps

1. Update your AMM client to use the database hooks
2. In `pool-list.tsx`, replace mock data with `usePools()`
3. In `pool-detail.tsx`, use `usePoolDetail()` to load pool data
4. In `profile/page.tsx`, use `useUserStats()` to show statistics
5. When Anchor program functions are executed, save trades using `useCreateTrade()`

## Resources

- [Prisma Docs](https://www.prisma.io/docs/)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)
