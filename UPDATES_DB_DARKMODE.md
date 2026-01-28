# Updates: Dark Mode + Vercel Postgres

## Summary of Changes

Two main features have been added:

1. **Dark Mode** - Light/dark theme switching
2. **Vercel Postgres with Prisma** - Database data persistence

---

## Dark Mode Implemented

### Changes Made

1. **Updated `components/theme-provider.tsx`**
   - Configured NextThemes with optimal Solana options
   - Automatic support for system preference detection

2. **Created `components/theme-toggle.tsx`**
   - Button with smooth animation between sun/moon
   - Accessible (aria-label)
   - Integrated in navigation

3. **Updated `app/layout.tsx`**
   - Wrapped with `ThemeProvider`
   - Added `suppressHydrationWarning` in `<html>`
   - Theme classes in `<body>`

4. **Updated `components/navigation.tsx`**
   - Included `ThemeToggle` in navigation bar
   - Next to wallet button

5. **Updated `app/globals.css`**
   - New color variables for dark theme
   - Minimalist palette: blue/teal with neutrals
   - Compatible with Tailwind CSS v4 tokens

### How to Use

The theme automatically changes when the user clicks the sun/moon button. Preferences are saved in `localStorage`.

---

## Vercel Postgres + Prisma Implemented

### Added Dependencies

```json
"@prisma/client": "^5.8.0",
"@vercel/postgres": "^0.8.0",
"prisma": "^5.8.0"
```

### Created Files

#### 1. Configuration

- **`.env.local`** - Environment variables (DATABASE_URL, etc.)
- **`prisma/schema.prisma`** - Data definition and relations

#### 2. Client

- **`lib/prisma.ts`** - Prisma singleton to avoid multiple connections

#### 3. Database Functions

- **`lib/db.ts`** - All functions to interact with the database
  - Users: create, get
  - Pools: create, get, update
  - Positions: create, get, delete
  - Trades: create, get
  - Statistics: user and pool

#### 4. API Routes

- **`app/api/users/route.ts`** - Endpoints for users
- **`app/api/pools/route.ts`** - Endpoints for pools
- **`app/api/pools/[id]/route.ts`** - Pool details
- **`app/api/trades/route.ts`** - Endpoints for trades
- **`app/api/positions/route.ts`** - Endpoints for positions
- **`app/api/stats/route.ts`** - Endpoints for statistics

#### 5. Hooks

- **`hooks/use-database.ts`** - Hooks for:
  - Reading: `useUserData()`, `usePools()`, `usePoolDetail()`, etc.
  - Writing: `useCreatePool()`, `useCreateTrade()`, `useCreatePosition()`, etc.
  - All use SWR for cache and automatic synchronization

#### 6. Documentation

- **`DATABASE_SETUP.md`** - Complete guide to configure the database

### Data Models

#### Users

Stores connected user information

```
- id (unique ID)
- walletAddress (Solana address, unique)
- createdAt / updatedAt
```

#### LiquidityPools

Information about created pools

```
- id, poolIndex, tokenAMint, tokenBMint, lpMintAddress
- tokenAReserve, tokenBReserve, lpTokenSupply
- fee, createdAt, updatedAt
```

#### LiquidityPositions

User LP positions in each pool

```
- id, userId, poolId
- lpTokenAmount
- createdAt, updatedAt
- Unique index (userId, poolId)
```

#### Trades

History of swaps made

```
- id, userId, poolId
- tokenInMint, tokenOutMint, tokenInAmount, tokenOutAmount
- fee, priceImpact, slippage
- transactionHash (unique), createdAt
```

### Available API Endpoints

```
GET  /api/users?wallet={address}
POST /api/users

GET  /api/pools
POST /api/pools
GET  /api/pools/[id]
PATCH /api/pools

GET  /api/positions?userId={id}
POST /api/positions
DELETE /api/positions

GET  /api/trades?userId={id} or ?poolId={id}
POST /api/trades

GET  /api/stats?userId={id} or ?poolId={id}
```

### How to Use in Components

```typescript
// In your components
import { usePools, useUserData, useCreateTrade } from '@/hooks/use-database';

export function MyComponent() {
  const { pools, isLoading } = usePools();
  const { user } = useUserData();
  const createTrade = useCreateTrade();

  return (
    <div>
      {pools.map(pool => (
        <div key={pool.id}>{pool.tokenAMint}</div>
      ))}
    </div>
  );
}
```

---

## Next Steps

### 1. Configure Vercel Postgres

See `DATABASE_SETUP.md` for complete instructions:

1. Create database in Vercel dashboard
2. Copy `DATABASE_URL` to `.env.local`
3. Run `npx prisma migrate dev --name init`

### 2. Integrate in Components

Replace mock data with hooks:

- **`pool-list.tsx`**: Use `usePools()`
- **`pool-detail.tsx`**: Use `usePoolDetail(poolId)`
- **`profile/page.tsx`**: Use `useUserStats()`, `useUserPositions()`

### 3. Save Trades

When a swap is executed in your Anchor program:

```typescript
const createTrade = useCreateTrade();

await createTrade({
  userId,
  poolId,
  tokenInMint,
  tokenOutMint,
  tokenInAmount,
  tokenOutAmount,
  transactionHash,
  fee,
  priceImpact,
  slippage,
});
```

### 4. Synchronize Pool Reserves

After each blockchain transaction:

```typescript
await fetch("/api/pools", {
  method: "PATCH",
  body: JSON.stringify({
    poolId,
    tokenAReserve,
    tokenBReserve,
    lpTokenSupply,
  }),
});
```

---

## Highlighted Features

✅ **Automatic Dark Mode** with system preference detection
✅ **Complete data persistence**
✅ **RESTful API** ready to use
✅ **SWR Hooks** for cache and automatic synchronization
✅ **Complete TypeScript**
✅ **Database relations** configured
✅ **Indexes** optimized for queries

---

## Important Notes

1. Functions in `lib/db.ts` are `'use server'` but hooks use fetch for full compatibility
2. SWR handles cache automatically, no manual refetch needed
3. Trades are saved with unique transactionHash to avoid duplicates
4. LP positions are automatically updated (upsert)
5. All endpoints have error handling

---

## Resources

- See `DATABASE_SETUP.md` for complete configuration
- See `lib/db.ts` for all available functions
- See `hooks/use-database.ts` for hook usage
- See `app/api/*/route.ts` for available endpoints

## Summary of Changes

Two main features have been added:

1. **Dark Mode** - Light/dark theme switching
2. **Vercel Postgres with Prisma** - Data persistence in database

---

## Dark Mode Implemented

### Changes Made

1. **Updated `components/theme-provider.tsx`**
   - Configured NextThemes with optimal Solana options
   - Automatic support to detect system preference

2. **Created `components/theme-toggle.tsx`**
   - Button with smooth sun/moon animation
   - Accessible (aria-label)
   - Integrated into navigation

3. **Updated `app/layout.tsx`**
   - Wrapped with `ThemeProvider`
   - Added `suppressHydrationWarning` in `<html>`
   - Theme classes in `<body>`

4. **Updated `components/navigation.tsx`**
   - Included `ThemeToggle` in navigation bar
   - Next to wallet button

5. **Updated `app/globals.css`**
   - New color variables for dark theme
   - Minimalist palette: blue/teal with neutrals
   - Compatible with Tailwind CSS v4 tokens

### How to Use

The theme changes automatically when the user clicks the sun/moon button. Preferences are saved in `localStorage`.

---

## Vercel Postgres + Prisma Implemented

### Dependencies Added

```json
"@prisma/client": "^5.8.0",
"@vercel/postgres": "^0.8.0",
"prisma": "^5.8.0"
```

### Files Created

#### 1. Configuration

- **`.env.local`** - Environment variables (DATABASE_URL, etc.)
- **`prisma/schema.prisma`** - Data and relationships definition

#### 2. Client

- **`lib/prisma.ts`** - Prisma singleton to avoid multiple connections

#### 3. Database Functions

- **`lib/db.ts`** - All functions to interact with the database
  - Users: create, get
  - Pools: create, get, update
  - Positions: create, get, delete
  - Trades: create, get
  - Statistics: user and pool

#### 4. API Routes

- **`app/api/users/route.ts`** - Endpoints for users
- **`app/api/pools/route.ts`** - Endpoints for pools
- **`app/api/pools/[id]/route.ts`** - Pool details
- **`app/api/trades/route.ts`** - Endpoints for trades
- **`app/api/positions/route.ts`** - Endpoints for positions
- **`app/api/stats/route.ts`** - Endpoints for statistics

#### 5. Hooks

- **`hooks/use-database.ts`** - Hooks for:
  - Reading: `useUserData()`, `usePools()`, `usePoolDetail()`, etc.
  - Writing: `useCreatePool()`, `useCreateTrade()`, `useCreatePosition()`, etc.
  - All use SWR for cache and automatic synchronization

#### 6. Documentation

- **`DATABASE_SETUP.md`** - Complete guide to configure the database

### Data Models

#### Users

Stores connected user information

```
- id (unique ID)
- walletAddress (Solana address, unique)
- createdAt / updatedAt
```

#### LiquidityPools

Information about created pools

```
- id, poolIndex, tokenAMint, tokenBMint, lpMintAddress
- tokenAReserve, tokenBReserve, lpTokenSupply
- fee, createdAt, updatedAt
```

#### LiquidityPositions

User LP positions in each pool

```
- id, userId, poolId
- lpTokenAmount
- createdAt, updatedAt
- Unique index (userId, poolId)
```

#### Trades

History of swaps performed

```
- id, userId, poolId
- tokenInMint, tokenOutMint, tokenInAmount, tokenOutAmount
- fee, priceImpact, slippage
- transactionHash (unique), createdAt
```

### Available API Endpoints

```
GET  /api/users?wallet={address}
POST /api/users

GET  /api/pools
POST /api/pools
GET  /api/pools/[id]
PATCH /api/pools

GET  /api/positions?userId={id}
POST /api/positions
DELETE /api/positions

GET  /api/trades?userId={id} or ?poolId={id}
POST /api/trades

GET  /api/stats?userId={id} or ?poolId={id}
```

### How to Use in Components

```typescript
// In your components
import { usePools, useUserData, useCreateTrade } from '@/hooks/use-database';

export function MyComponent() {
  const { pools, isLoading } = usePools();
  const { user } = useUserData();
  const createTrade = useCreateTrade();

  return (
    <div>
      {pools.map(pool => (
        <div key={pool.id}>{pool.tokenAMint}</div>
      ))}
    </div>
  );
}
```

---

## Next Steps

### 1. Configure Vercel Postgres

See `DATABASE_SETUP.md` for complete instructions:

1. Create database in Vercel dashboard
2. Copy `DATABASE_URL` to `.env.local`
3. Run `npx prisma migrate dev --name init`

### 2. Integrate in Components

Replace mock data with hooks:

- **`pool-list.tsx`**: Use `usePools()`
- **`pool-detail.tsx`**: Use `usePoolDetail(poolId)`
- **`profile/page.tsx`**: Use `useUserStats()`, `useUserPositions()`

### 3. Save Trades

When a swap is executed in your Anchor program:

```typescript
const createTrade = useCreateTrade();

await createTrade({
  userId,
  poolId,
  tokenInMint,
  tokenOutMint,
  tokenInAmount,
  tokenOutAmount,
  transactionHash,
  fee,
  priceImpact,
  slippage,
});
```

### 4. Synchronize Pool Reserves

After each blockchain transaction:

```typescript
await fetch("/api/pools", {
  method: "PATCH",
  body: JSON.stringify({
    poolId,
    tokenAReserve,
    tokenBReserve,
    lpTokenSupply,
  }),
});
```

---

## Highlighted Features

✅ **Automatic Dark Mode** with system preference detection
✅ **Complete data persistence**
✅ **RESTful API** ready to use
✅ **SWR Hooks** for cache and automatic synchronization
✅ **Complete TypeScript**
✅ **Database relations** configured
✅ **Optimized indexes** for queries

---

## Important Notes

1. Functions in `lib/db.ts` are `'use server'` but hooks use fetch for full compatibility
2. SWR handles cache automatically, no manual refetch needed
3. Trades are saved with unique transactionHash to avoid duplicates
4. LP positions are automatically updated (upsert)
5. All endpoints have error handling

---

## Resources

- See `DATABASE_SETUP.md` for complete configuration
- See `lib/db.ts` for all available functions
- See `hooks/use-database.ts` for hook usage
- See `app/api/*/route.ts` for available endpoints
