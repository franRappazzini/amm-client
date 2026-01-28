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

1. **Dark Mode** - Cambio de tema claro/oscuro
2. **Vercel Postgres con Prisma** - Persistencia de datos en base de datos

---

## Dark Mode Implementado

### Cambios Realizados

1. **Actualizado `components/theme-provider.tsx`**
   - Configurado NextThemes con Solana con opciones óptimas
   - Soporte automático para detectar preferencia del sistema

2. **Creado `components/theme-toggle.tsx`**
   - Botón con animación suave entre sol/luna
   - Accesible (aria-label)
   - Integrado en navegación

3. **Actualizado `app/layout.tsx`**
   - Envuelto con `ThemeProvider`
   - Añadido `suppressHydrationWarning` en `<html>`
   - Clases de tema en `<body>`

4. **Actualizado `components/navigation.tsx`**
   - Incluido `ThemeToggle` en la barra de navegación
   - Al lado del botón de wallet

5. **Actualizado `app/globals.css`**
   - Nuevas variables de color para tema oscuro
   - Paleta minimalista: azul/teal con neutrales
   - Compatible con tokens Tailwind CSS v4

### Cómo Usar

El tema cambia automáticamente cuando el usuario hace clic en el botón de sol/luna. Las preferencias se guardan en `localStorage`.

---

## Vercel Postgres + Prisma Implementado

### Dependencias Añadidas

```json
"@prisma/client": "^5.8.0",
"@vercel/postgres": "^0.8.0",
"prisma": "^5.8.0"
```

### Archivos Creados

#### 1. Configuración

- **`.env.local`** - Variables de entorno (DATABASE_URL, etc.)
- **`prisma/schema.prisma`** - Definición de datos y relaciones

#### 2. Cliente

- **`lib/prisma.ts`** - Singleton de Prisma para evitar conexiones múltiples

#### 3. Funciones de Base de Datos

- **`lib/db.ts`** - Todas las funciones para interactuar con la base de datos
  - Usuarios: crear, obtener
  - Pools: crear, obtener, actualizar
  - Posiciones: crear, obtener, eliminar
  - Trades: crear, obtener
  - Estadísticas: usuario y pool

#### 4. API Routes

- **`app/api/users/route.ts`** - Endpoints para usuarios
- **`app/api/pools/route.ts`** - Endpoints para pools
- **`app/api/pools/[id]/route.ts`** - Detalles de pool
- **`app/api/trades/route.ts`** - Endpoints para trades
- **`app/api/positions/route.ts`** - Endpoints para posiciones
- **`app/api/stats/route.ts`** - Endpoints para estadísticas

#### 5. Hooks

- **`hooks/use-database.ts`** - Hooks para:
  - Lectura: `useUserData()`, `usePools()`, `usePoolDetail()`, etc.
  - Escritura: `useCreatePool()`, `useCreateTrade()`, `useCreatePosition()`, etc.
  - Todos usan SWR para caché y sincronización automática

#### 6. Documentación

- **`DATABASE_SETUP.md`** - Guía completa para configurar la base de datos

### Modelos de Datos

#### Users

Almacena información del usuario conectado

```
- id (ID único)
- walletAddress (dirección Solana, única)
- createdAt / updatedAt
```

#### LiquidityPools

Información de los pools creados

```
- id, poolIndex, tokenAMint, tokenBMint, lpMintAddress
- tokenAReserve, tokenBReserve, lpTokenSupply
- fee, createdAt, updatedAt
```

#### LiquidityPositions

Posiciones LP del usuario en cada pool

```
- id, userId, poolId
- lpTokenAmount
- createdAt, updatedAt
- Índice único (userId, poolId)
```

#### Trades

Historial de swaps realizados

```
- id, userId, poolId
- tokenInMint, tokenOutMint, tokenInAmount, tokenOutAmount
- fee, priceImpact, slippage
- transactionHash (única), createdAt
```

### API Endpoints Disponibles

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

GET  /api/trades?userId={id} o ?poolId={id}
POST /api/trades

GET  /api/stats?userId={id} o ?poolId={id}
```

### Cómo Usar en Componentes

```typescript
// En tus componentes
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

## Próximos Pasos

### 1. Configurar Vercel Postgres

Ver `DATABASE_SETUP.md` para instrucciones completas:

1. Crear base de datos en Vercel dashboard
2. Copiar `DATABASE_URL` a `.env.local`
3. Ejecutar `npx prisma migrate dev --name init`

### 2. Integrar en Componentes

Reemplaza datos mock con hooks:

- **`pool-list.tsx`**: Usa `usePools()`
- **`pool-detail.tsx`**: Usa `usePoolDetail(poolId)`
- **`profile/page.tsx`**: Usa `useUserStats()`, `useUserPositions()`

### 3. Guardar Trades

Cuando se ejecute un swap en tu programa Anchor:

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

### 4. Sincronizar Reserves del Pool

Después de cada transacción en blockchain:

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

## Características Destacadas

✅ **Dark Mode automático** con detección de preferencia del sistema
✅ **Persistencia de datos** completa
✅ **API RESTful** lista para usar
✅ **Hooks SWR** para caché y sincronización automática
✅ **TypeScript** completo
✅ **Relaciones de base de datos** configuradas
✅ **Índices** optimizados para queries

---

## Notas Importantes

1. Las funciones de `lib/db.ts` son `'use server'` pero los hooks usan fetch para compatibilidad total
2. SWR maneja caché automáticamente, no necesitas hacer refetch manual
3. Los trades se guardan con transactionHash única para evitar duplicados
4. Las posiciones de LP se actualizan automáticamente (upsert)
5. Todos los endpoints tienen manejo de errores

---

## Recursos

- Ver `DATABASE_SETUP.md` para configuración completa
- Ver `lib/db.ts` para todas las funciones disponibles
- Ver `hooks/use-database.ts` para uso de hooks
- Ver `app/api/*/route.ts` para endpoints disponibles
