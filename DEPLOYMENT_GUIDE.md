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
# Database (automatic if using Vercel Postgres)
DATABASE_URL=your_connection_string_here

# Solana RPC
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

## Deploy

### First time:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Subsequent deploys:

```bash
git add .
git commit -m "your message"
git push
```

Vercel will automatically detect changes and deploy.

## Database Migrations

After configuring the database in Vercel, run migrations:

```bash
# Option 1: From your local (connected to production DB)
DATABASE_URL="your_vercel_postgres_url" npx prisma db push

# Option 2: Automatic on build (already configured in package.json)
# Runs automatically when Vercel builds
```

## 📋 Pre-Deploy Checklist

- [ ] Environment variables configured in Vercel
- [ ] PostgreSQL database created
- [ ] `DATABASE_URL` established
- [ ] Migrations executed (`prisma db push`)
- [ ] Solana RPC URL configured
- [ ] Successful local build (`npm run build`)

## Local Development

### Initial Setup:

```bash
# 1. Install dependencies
pnpm install

# 2. Configure database
# Edit .env.local with your DATABASE_URL

# 3. Apply schema to database
pnpm prisma:push

# 4. (Optional) Open Prisma Studio to view DB
pnpm prisma:studio

# 5. Start development
pnpm dev
```

### Local Database Options:

**A) Local PostgreSQL (if you have it installed):**

```bash
# macOS with Homebrew
brew install postgresql@14
brew services start postgresql@14

# Create database
createdb amm_db

# In .env.local
DATABASE_URL="postgresql://your_user@localhost:5432/amm_db"
```

**B) Docker (if you have Docker):**

```bash
docker run --name postgres-amm -e POSTGRES_PASSWORD=password -e POSTGRES_DB=amm_db -p 5432:5432 -d postgres:14

# In .env.local
DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"
```

**C) Use Neon/Supabase directly (without local):**

- Create a database in Neon or Supabase
- Use that URL also for local development
- ⚠️ Warning: you'll share DB between local and any other dev

## 🔧 Useful Commands

```bash
# View database in browser
pnpm prisma:studio

# Apply schema changes
pnpm prisma:push

# Create migration
pnpm prisma:migrate

# Regenerate Prisma Client
pnpm prisma:generate

# Production build
pnpm build
```

## 🐛 Troubleshooting

### Error: "Can't reach database server"

- Verify that `DATABASE_URL` is correct
- If local, verify that PostgreSQL is running
- If remote, verify it accepts connections from your IP

### Error: "Prisma Client not generated"

```bash
pnpm prisma:generate
```

### Error in Vercel build

- Verify that `postinstall` script is in package.json
- Verify all environment variables are configured
- Check build logs in Vercel Dashboard

### Table doesn't exist

```bash
# Apply schema
pnpm prisma:push
```

## 📦 Deployment Structure

```
Local Development
  ├── Local/remote database
  ├── Solana devnet (localhost:8899 or api.devnet.solana.com)
  └── Next.js dev server (localhost:3000)

Vercel Production
  ├── Vercel Postgres / Neon / Supabase
  ├── Solana devnet/mainnet
  └── Next.js on Vercel Edge Network
```

## 🎯 Next Step

After deployment:

1. Initialize `global_config` in the Solana program
2. Create the first pool to verify everything works
3. Monitor logs in Vercel Dashboard
4. Configure custom domain (optional)
