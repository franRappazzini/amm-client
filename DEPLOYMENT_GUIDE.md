# 🚀 Vercel Deployment Guide

## Database Configuration

### Option 1: Vercel Postgres (Recommended) ✅

1. **Go to your project in Vercel Dashboard**
2. **Storage Tab** → **Create Database** → **Postgres**
3. Vercel will automatically create the database and set environment variables

### Option 2: Neon (Free alternative)

1. Create account at [Neon](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Add it as an environment variable in Vercel

### Option 3: Supabase

1. Create account at [Supabase](https://supabase.com)
2. Create new project
3. Go to Settings → Database → Connection String
4. Copy the connection string ("Transaction" mode)
5. Add it as an environment variable in Vercel

## Environment Variables in Vercel

Go to your project → **Settings** → **Environment Variables** and add:

```bash
# Database (automático si usas Vercel Postgres)
DATABASE_URL=tu_connection_string_aqui

# Solana RPC
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

## Deploy

### Primera vez:

```bash
# Instala Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Subsecuentes deploys:

```bash
git add .
git commit -m "tu mensaje"
git push
```

Vercel detectará automáticamente los cambios y desplegará.

## Migraciones de Base de Datos

Después de configurar la base de datos en Vercel, ejecuta las migraciones:

```bash
# Option 1: From your local (connected to production DB)
DATABASE_URL="your_vercel_postgres_url" npx prisma db push

# Option 2: Automatic on build (already configured in package.json)
# Runs automatically when Vercel builds
```

## 📋 Checklist Pre-Deploy

- [ ] Variables de entorno configuradas en Vercel
- [ ] Base de datos PostgreSQL creada
- [ ] `DATABASE_URL` establecida
- [ ] Migraciones ejecutadas (`prisma db push`)
- [ ] Solana RPC URL configurada
- [ ] Build local exitoso (`npm run build`)

## Desarrollo Local

### Setup Inicial:

```bash
# 1. Instalar dependencias
pnpm install

# 2. Configurar base de datos
# Edita .env.local con tu DATABASE_URL

# 3. Aplicar schema a la base de datos
pnpm prisma:push

# 4. (Opcional) Abrir Prisma Studio para ver la DB
pnpm prisma:studio

# 5. Iniciar desarrollo
pnpm dev
```

### Opciones de Base de Datos Local:

**A) PostgreSQL Local (si lo tienes instalado):**

```bash
# macOS con Homebrew
brew install postgresql@14
brew services start postgresql@14

# Crear base de datos
createdb amm_db

# En .env.local
DATABASE_URL="postgresql://tu_usuario@localhost:5432/amm_db"
```

**B) Docker (si tienes Docker):**

```bash
docker run --name postgres-amm -e POSTGRES_PASSWORD=password -e POSTGRES_DB=amm_db -p 5432:5432 -d postgres:14

# En .env.local
DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"
```

**C) Usar directamente Neon/Supabase (sin local):**

- Crea una base de datos en Neon o Supabase
- Usa esa URL también para desarrollo local
- ⚠️ Cuidado: compartirás DB entre local y cualquier otro dev

## 🔧 Comandos Útiles

```bash
# Ver base de datos en browser
pnpm prisma:studio

# Aplicar cambios al schema
pnpm prisma:push

# Crear migración
pnpm prisma:migrate

# Regenerar Prisma Client
pnpm prisma:generate

# Build de producción
pnpm build
```

## 🐛 Troubleshooting

### Error: "Can't reach database server"

- Verifica que la `DATABASE_URL` sea correcta
- Si es local, verifica que PostgreSQL esté corriendo
- Si es remota, verifica que acepte conexiones desde tu IP

### Error: "Prisma Client not generated"

```bash
pnpm prisma:generate
```

### Error en Vercel build

- Verifica que `postinstall` script esté en package.json
- Verifica que todas las variables de entorno estén configuradas
- Revisa los logs de build en Vercel Dashboard

### Tabla no existe

```bash
# Aplicar schema
pnpm prisma:push
```

## 📦 Estructura de Deployment

```
Desarrollo Local
  ├── Base de datos local/remota
  ├── Solana devnet (localhost:8899 o api.devnet.solana.com)
  └── Next.js dev server (localhost:3000)

Producción Vercel
  ├── Vercel Postgres / Neon / Supabase
  ├── Solana devnet/mainnet
  └── Next.js en Vercel Edge Network
```

## 🎯 Next Step

After deployment:

1. Initialize `global_config` in the Solana program
2. Create the first pool to verify everything works
3. Monitor logs in Vercel Dashboard
4. Configure custom domain (optional)
