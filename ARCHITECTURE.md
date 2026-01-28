# AMM Client Architecture

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                   USER / WALLET                             │
│                    (Phantom/Solflare)                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
        ┌────────────────────────────────┐
        │   WEB CLIENT (Next.js 16)     │
        ├────────────────────────────────┤
        │  UI Pages                      │
        │  - / (Home)                    │
        │  - /create-pool               │
        │  - /pool/[id]                │
        │  - /profile                   │
        └────────────────┬───────────────┘
                         │
        ┌────────────────┴───────────────┐
        │                                │
        ▼                                ▼
    ┌─────────────┐            ┌─────────────────┐
    │ Components  │            │ Hooks           │
    ├─────────────┤            ├─────────────────┤
    │ Navigation  │            │ use-amm         │
    │ PoolList    │            │ use-pools       │
    │ PoolDetail  │            │ useWallet       │
    │ WalletBtn   │            │ useConnection   │
    └─────────────┘            └────────┬────────┘
                                        │
        ┌───────────────────────────────┘
        │
        ▼
    ┌──────────────────────┐
    │  Libraries           │
    ├──────────────────────┤
    │ lib/solana.ts        │
    │ lib/config.ts        │
    │ lib/utils-amm.ts     │
    │ lib/program-client.ts│
    │ lib/types.ts         │
    └──────────┬───────────┘
               │
    ┌──────────┴───────────┐
    │                      │
    ▼                      ▼
┌──────────────┐   ┌──────────────────┐
│ Solana Web3  │   │ Anchor Program   │
│   .js        │   │    Client        │
└──────┬───────┘   └────────┬─────────┘
       │                    │
       └────────┬───────────┘
                │
                ▼
        ┌───────────────────┐
        │  RPC Endpoint     │
        │  localhost:8899   │
        │  (or your network)│
        └────────┬──────────┘
                 │
                 ▼
        ┌──────────────────┐
        │ Solana Blockchain│
        ├──────────────────┤
        │ Your AMM Program  │
        │ - create_pool    │
        │ - deposit        │
        │ - redeem         │
        │ - swap           │
        └──────────────────┘
```

## Main Flows

### 1. Create Liquidity Pool

```
User
   │
   ▼
"Create Pool" Page
   │
   ├─ Input: mintA, mintB, amountA, amountB
   │
   ▼
useAMM Hook
   │
   ├─ createPool()
   │
   ▼
program-client.ts
   │
   ├─ Derive PDAs
   ├─ Create instruction
   │
   ▼
Solana Blockchain
   │
   ├─ Create LiquidityPool PDA
   ├─ Create LP Mint
   ├─ Transfer tokens to vault
   │
   ▼
✓ Pool Created
```

### 2. Deposit Liquidity

```
User
   │
   ▼
Pool Detail Page
   │
   ├─ Select "Deposit Liquidity"
   ├─ Input: amountA, amountB
   │
   ▼
useAMM Hook
   │
   ├─ depositLiquidity()
   │
   ▼
program-client.ts
   │
   ├─ Calculate LP tokens to receive
   ├─ Create deposit instruction
   │
   ▼
Solana Blockchain
   │
   ├─ Transfer tokenA from user to vault
   ├─ Transfer tokenB from user to vault
   ├─ Mint LP tokens to user
   │
   ▼
✓ Liquidity Deposited
```

### 3. Redeem LP Tokens

```
User
   │
   ▼
Pool Detail Page
   │
   ├─ Select "Redeem LP"
   ├─ Input: lpAmount
   │
   ▼
useAMM Hook
   │
   ├─ redeemLP()
   │
   ▼
program-client.ts
   │
   ├─ Calculate tokens to receive
   ├─ Create redemption instruction
   │
   ▼
Solana Blockchain
   │
   ├─ Burn user's LP tokens
   ├─ Transfer tokenA from vault to user
   ├─ Transfer tokenB from vault to user
   │
   ▼
✓ LP Withdrawn
```

### 4. View Profile

```
User
   │
   ▼
Profile Page
   │
   ├─ Get wallet from context
   │
   ▼
Query Blockchain
   │
   ├─ Find all user positions
   ├─ Calculate pool shares
   ├─ Calculate earnings
   │
   ▼
Show Dashboard
   │
   ├─ Wallet address
   ├─ Total liquidity
   ├─ Total earnings
   ├─ Active positions
   │
   ▼
✓ Information Displayed
```

## Directory Structure

```
/
├── app/
│   ├── layout.tsx              # Main layout
│   ├── page.tsx                # Home
│   ├── globals.css             # Global styles
│   ├── create-pool/
│   │   └── page.tsx            # Create pool page
│   ├── pool/
│   │   └── [id]/
│   │       └── page.tsx        # Pool detail
│   └── profile/
│       └── page.tsx            # User profile
│
├── components/
│   ├── navigation.tsx          # Navigation bar
│   ├── pool-list.tsx           # Pool list
│   ├── pool-detail.tsx         # Pool detail
│   ├── wallet-provider.tsx     # Wallet provider
│   ├── wallet-button.tsx       # Wallet button
│   └── ui/                     # shadcn/ui components
│
├── hooks/
│   └── use-amm.ts              # AMM hook
│
├── lib/
│   ├── config.ts               # Configuration
│   ├── types.ts                # TypeScript types
│   ├── solana.ts               # Solana utilities
│   ├── idl.ts                  # Program IDL
│   ├── program-client.ts       # Program client
│   ├── utils-amm.ts            # AMM calculations
│   └── integration-example.ts  # Integration examples
│
├── public/                     # Static assets
├── package.json                # Dependencies
├── next.config.mjs             # Next.js config
├── tsconfig.json               # TypeScript config
├── README.md                   # Usage guide
├── SETUP.md                    # Setup guide
├── ARCHITECTURE.md             # This file
└── RESUMEN.md                  # Executive summary
```

## Transaction Lifecycle

```
┌─────────────────────────────────────┐
│  User triggers action (click)       │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Component calls hook (useAMM)      │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Hook creates instruction with Anchor  │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Wallet signs the transaction       │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Transaction sent to RPC            │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Validator processes transaction    │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Your Program executes logic        │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Blockchain state updated           │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Client receives confirmation       │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  UI updated (data refresh)          │
└─────────────────────────────────────┘
```

## Wallet Connection

```
User opens app
        │
        ▼
Wallet connected?
        │
    ┌───┴───┐
    │       │
   YES     NO
    │       │
    │       ▼
    │   Show "Connect Wallet" button
    │       │
    │       ▼
    │   User clicks
    │       │
    │       ▼
    │   WalletMultiButton shows options
    │   - Phantom
    │   - Solflare
    │   - Others...
    │       │
    │       ▼
    │   User selects wallet
    │       │
    │       ▼
    │   Wallet opens window
    │       │
    │       ▼
    │   User authorizes
    │       │
    └───┬───┘
        │
        ▼
    Store connection
        │
        ▼
    ✓ Wallet Connected
        │
        ▼
    Enable functions
    - Create Pool
    - Deposit
    - Redeem
    - Swap
```

## Global State (Solana Wallet Adapter)

```
┌────────────────────────────────┐
│  WalletProvider Context        │
├────────────────────────────────┤
│ publicKey: PublicKey | null    │
│ connected: boolean             │
│ connecting: boolean            │
│ wallets: Wallet[]              │
│ select(wallet)                 │
│ connect()                      │
│ disconnect()                   │
│ sendTransaction(tx)            │
│ signMessage(message)           │
│ signTransaction(tx)            │
│ signAllTransactions(txs)       │
└────────────────────────────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
 useWallet()  ConnectionProvider
    │              │
    ▼              ▼
Components    RPC Connection
```

## Transaction States

```
IDLE
  │
  ├─ [User triggers action]
  │
  ▼
PENDING
  │
  ├─ [Wallet is processing]
  │ [Transaction on network]
  │
  ▼
CONFIRMED
  │
  ├─ [1 confirmation]
  ▼
FINALIZED
  │
  ├─ [32 confirmations]
  │
  ▼
SUCCESS / ERROR
  │
  ├─ Show notification to user
  ├─ Update UI
  │
  ▼
IDLE
```

## Security: Data Validation

```
User Input
     │
     ▼
Client Validation?
     │
 ┌───┴────┐
 │        │
YES      NO
 │
 ▼
Show error
Prevent submission
     │
     ▼
Create Transaction
     │
     ▼
Program Validation?
     │
 ┌───┴────┐
 │        │
YES      NO
 │
 ▼
Reject TX
Save fees
     │
     ▼
Error Report
```

## Performance: Optimizations

```
1. Lazy Loading
   - Components loaded on demand

2. Caching
   - Data cached with SWR (if applicable)
   - Pool data refreshed periodically

3. Rendering
   - Client components only where necessary
   - Server components for layout

4. Bundling
   - Automatic tree-shaking
   - Minification in production
   - Code splitting by route

5. Network
   - Optimized RPC requests
   - Batch requests when possible
```

---

This architecture is designed to be:

- **Scalable**: Easy to add new features
- **Maintainable**: Clean and documented code
- **Secure**: Validation at multiple levels
- **Performant**: Optimized for users
- **Sustainable**: Easily updatable and patchable

## Main Flows

### 1. Create Liquidity Pool

```
User
   │
   ▼
"Create Pool" Page
   │
   ├─ Input: mintA, mintB, amountA, amountB
   │
   ▼
useAMM Hook
   │
   ├─ createPool()
   │
   ▼
program-client.ts
   │
   ├─ Derive PDAs
   ├─ Create instruction
   │
   ▼
Solana Blockchain
   │
   ├─ Create LiquidityPool PDA
   ├─ Create LP Mint
   ├─ Transfer tokens to vault
   │
   ▼
✓ Pool Created
```

### 2. Deposit Liquidity

```
User
   │
   ▼
Pool Detail Page
   │
   ├─ Select "Deposit Liquidity"
   ├─ Input: amountA, amountB
   │
   ▼
useAMM Hook
   │
   ├─ depositLiquidity()
   │
   ▼
program-client.ts
   │
   ├─ Calculate LP tokens to receive
   ├─ Create deposit instruction
   │
   ▼
Solana Blockchain
   │
   ├─ Transfer tokenA from user to vault
   ├─ Transfer tokenB from user to vault
   ├─ Mint LP tokens to user
   │
   ▼
✓ Liquidity Deposited
```

### 3. Redeem LP Tokens

```
User
   │
   ▼
Pool Detail Page
   │
   ├─ Select "Redeem LP"
   ├─ Input: lpAmount
   │
   ▼
useAMM Hook
   │
   ├─ redeemLP()
   │
   ▼
program-client.ts
   │
   ├─ Calculate tokens to receive
   ├─ Create redemption instruction
   │
   ▼
Solana Blockchain
   │
   ├─ Burn user's LP tokens
   ├─ Transfer tokenA from vault to user
   ├─ Transfer tokenB from vault to user
   │
   ▼
✓ LP Withdrawn
```

### 4. View Profile

```
User
   │
   ▼
Profile Page
   │
   ├─ Get wallet from context
   │
   ▼
Query Blockchain
   │
   ├─ Find all user positions
   ├─ Calculate pool shares
   ├─ Calculate earnings
   │
   ▼
Show Dashboard
   │
   ├─ Wallet address
   ├─ Total liquidity
   ├─ Total earnings
   ├─ Active positions
   │
   ▼
✓ Information Displayed
```

## Directory Structure

```
/
├── app/
│   ├── layout.tsx              # Main layout
│   ├── page.tsx                # Home
│   ├── globals.css             # Global styles
│   ├── create-pool/
│   │   └── page.tsx            # Create pool page
│   ├── pool/
│   │   └── [id]/
│   │       └── page.tsx        # Pool detail
│   └── profile/
│       └── page.tsx            # User profile
│
├── components/
│   ├── navigation.tsx          # Navigation bar
│   ├── pool-list.tsx           # Pool list
│   ├── pool-detail.tsx         # Pool detail
│   ├── wallet-provider.tsx     # Wallet provider
│   ├── wallet-button.tsx       # Wallet button
│   └── ui/                     # shadcn/ui components
│
├── hooks/
│   └── use-amm.ts              # AMM hook
│
├── lib/
│   ├── config.ts               # Configuration
│   ├── types.ts                # TypeScript types
│   ├── solana.ts               # Solana utilities
│   ├── idl.ts                  # Program IDL
│   ├── program-client.ts       # Program client
│   ├── utils-amm.ts            # AMM calculations
│   └── integration-example.ts  # Integration examples
│
├── public/                     # Static assets
├── package.json                # Dependencies
├── next.config.mjs             # Next.js config
├── tsconfig.json               # TypeScript config
├── README.md                   # Usage guide
├── SETUP.md                    # Setup guide
├── ARCHITECTURE.md             # This file
└── RESUMEN.md                  # Executive summary
```

## Transaction Lifecycle

```
┌─────────────────────────────────────┐
│  User triggers action (click)     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Component calls hook (useAMM)    │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Hook creates instruction with Anchor  │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Wallet signs the transaction       │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Transaction sent to RPC         │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Validator processes transaction     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Your Program executes logic        │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Blockchain state updated     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Client receives confirmation       │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  UI updated (data refresh)  │
└─────────────────────────────────────┘
```

## Wallet Connection

```
User opens app
        │
        ▼
Wallet connected?
        │
    ┌───┴───┐
    │       │
   YES     NO
    │       │
    │       ▼
    │   Show "Connect Wallet" button
    │       │
    │       ▼
    │   User clicks
    │       │
    │       ▼
    │   WalletMultiButton shows options
    │   - Phantom
    │   - Solflare
    │   - Others...
    │       │
    │       ▼
    │   User selects wallet
    │       │
    │       ▼
    │   Wallet opens window
    │       │
    │       ▼
    │   User authorizes
    │       │
    └───┬───┘
        │
        ▼
    Store connection
        │
        ▼
    ✓ Wallet Connected
        │
        ▼
    Enable functions
    - Create Pool
    - Deposit
    - Redeem
    - Swap
```

## Global State (Solana Wallet Adapter)

```
┌────────────────────────────────┐
│  WalletProvider Context        │
├────────────────────────────────┤
│ publicKey: PublicKey | null    │
│ connected: boolean             │
│ connecting: boolean            │
│ wallets: Wallet[]              │
│ select(wallet)                 │
│ connect()                      │
│ disconnect()                   │
│ sendTransaction(tx)            │
│ signMessage(message)           │
│ signTransaction(tx)            │
│ signAllTransactions(txs)       │
└────────────────────────────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
 useWallet()  ConnectionProvider
    │              │
    ▼              ▼
Components    RPC Connection
```

## Transaction States

```
IDLE
  │
  ├─ [User triggers action]
  │
  ▼
PENDING
  │
  ├─ [Wallet is processing]
  │ [Transaction on network]
  │
  ▼
CONFIRMED
  │
  ├─ [1 confirmation]
  ▼
FINALIZED
  │
  ├─ [32 confirmations]
  │
  ▼
SUCCESS / ERROR
  │
  ├─ Show notification to user
  ├─ Update UI
  │
  ▼
IDLE
```

## Security: Data Validation

```
User Input
     │
     ▼
Client Validation?
     │
 ┌───┴────┐
 │        │
YES      NO
 │
 ▼
Show error
Prevent submission
     │
     ▼
Create Transaction
     │
     ▼
Program Validation?
     │
 ┌───┴────┐
 │        │
YES      NO
 │
 ▼
Reject TX
Save fees
     │
     ▼
Error Report
```

## Performance: Optimizations

```
1. Lazy Loading
   - Components loaded on demand

2. Caching
   - Data cached with SWR (if applicable)
   - Pool data refreshed periodically

3. Rendering
   - Client components only where necessary
   - Server components for layout

4. Bundling
   - Automatic tree-shaking
   - Minification in production
   - Code splitting by route

5. Network
   - Optimized RPC requests
   - Batch requests when possible
```

---

This architecture is designed to be:

- **Scalable**: Easy to add new features
- **Maintainable**: Clean and documented code
- **Secure**: Validation at multiple levels
- **Performant**: Optimized for users
- **Sustainable**: Easily updatable and patchable
