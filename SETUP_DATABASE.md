# 🚀 Quick Setup - READ THIS FIRST

## Database Configuration

Your project uses **Prisma 7** + **PostgreSQL**. You need to configure a database before you can use the app.

### ⚡ Option 1: Vercel Postgres (RECOMMENDED - Easiest)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Connect your project
vercel login
vercel link

# 3. In Vercel Dashboard:
#    - Go to your project → Storage → Create Database → Postgres
#    - This automatically creates the database

# 4. Download environment variables
vercel env pull .env.local

# 5. Apply schema to database
pnpm prisma:push

# 6. Start project
pnpm dev
```

✅ **Done!** Your app is running at `http://localhost:3000` connected to Vercel Postgres.

---

### 🐳 Option 2: PostgreSQL with Docker (Local)

```bash
# 1. Start PostgreSQL in Docker
docker run --name amm-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=amm_db \
  -p 5432:5432 \
  -d postgres:14

# 2. Edit .env.local
# Change DATABASE_URL to:
DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"

# 3. Apply schema
pnpm prisma:push

# 4. Start project
pnpm dev
```

---

### 💻 Option 3: PostgreSQL Installed (macOS)

```bash
# 1. Install PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# 2. Create database
createdb amm_db

# 3. Edit .env.local
# Change DATABASE_URL to:
DATABASE_URL="postgresql://$(whoami)@localhost:5432/amm_db"

# 4. Apply schema
pnpm prisma:push

# 5. Start project
pnpm dev
```

---

### 🌐 Option 4: Neon (Free, No Docker)

```bash
# 1. Create account at https://neon.tech
# 2. Create a new project
# 3. Copy connection string

# 4. Edit .env.local
# Paste your connection string:
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname"

# 5. Apply schema
pnpm prisma:push

# 6. Start project
pnpm dev
```

---

## 📋 Useful Commands

```bash
# View database in browser
pnpm prisma:studio

# Apply schema changes
pnpm prisma:push

# Regenerate Prisma Client
pnpm prisma:generate

# Production build
pnpm build
```

---

## 🚀 Deploy to Vercel

```bash
# First time
vercel

# Automatic deploys (connect GitHub in Vercel Dashboard)
git push  # Auto-deploys on each push
```

---

## ⚠️ Important

- **DO NOT** commit `.env.local` (already in `.gitignore`)
- `DATABASE_URL` in `.env.local` is for local development
- Vercel will automatically use `POSTGRES_PRISMA_URL` in production
- If you change Prisma schema, run `pnpm prisma:push`

---

## 🐛 Common Problems

**"Can't reach database server"**

```bash
# Verify DATABASE_URL is configured
cat .env.local | grep DATABASE_URL
```

**"Table does not exist"**

```bash
pnpm prisma:push
```

**"Prisma Client not found"**

```bash
pnpm prisma:generate
```

---

## 📖 More Information

- Complete Vercel guide: `VERCEL_SETUP.md`
- Complete deployment guide: `DEPLOYMENT_GUIDE.md`
- Prisma 7 documentation: https://pris.ly/d/prisma7
- Vercel Postgres: https://vercel.com/docs/storage/vercel-postgres

---

## ✅ Checklist

Before starting development:

- [ ] Database configured (Vercel/Docker/Local/Neon)
- [ ] `.env.local` file with correct `DATABASE_URL`
- [ ] Schema applied (`pnpm prisma:push`)
- [ ] Prisma Client generated (`pnpm prisma:generate`)
- [ ] Server running (`pnpm dev`)

**When everything is ✅, your app will be at http://localhost:3000** 🎉

### ⚡ Option 1: Vercel Postgres (RECOMMENDED - Easiest)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Connect your project
vercel login
vercel link

# 3. In Vercel Dashboard:
#    - Go to your project → Storage → Create Database → Postgres
#    - This automatically creates the database

# 4. Download environment variables
vercel env pull .env.local

# 5. Apply schema to database
pnpm prisma:push

# 6. Start project
pnpm dev
```

✅ **Done!** Your app is running at `http://localhost:3000` connected to Vercel Postgres.

---

### 🐳 Option 2: PostgreSQL with Docker (Local)

```bash
# 1. Start PostgreSQL in Docker
docker run --name amm-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=amm_db \
  -p 5432:5432 \
  -d postgres:14

# 2. Edit .env.local
# Change DATABASE_URL to:
DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"

# 3. Apply schema
pnpm prisma:push

# 4. Start project
pnpm dev
```

---

### 💻 Option 3: PostgreSQL Installed (macOS)

```bash
# 1. Install PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# 2. Create database
createdb amm_db

# 3. Edit .env.local
# Change DATABASE_URL to:
DATABASE_URL="postgresql://$(whoami)@localhost:5432/amm_db"

# 4. Apply schema
pnpm prisma:push

# 5. Start project
pnpm dev
```

---

### 🌐 Option 4: Neon (Free, No Docker)

```bash
# 1. Create account at https://neon.tech
# 2. Create a new project
# 3. Copy connection string

# 4. Edit .env.local
# Paste your connection string:
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname"

# 5. Apply schema
pnpm prisma:push

# 6. Start project
pnpm dev
```

---

## 📋 Useful Commands

```bash
# View database in browser
pnpm prisma:studio

# Apply schema changes
pnpm prisma:push

# Regenerate Prisma Client
pnpm prisma:generate

# Production build
pnpm build
```

---

## 🚀 Deploy to Vercel

```bash
# First time
vercel

# Automatic deploys (connect GitHub in Vercel Dashboard)
git push  # Auto-deploys on each push
```

---

## ⚠️ Important

- **DO NOT** commit `.env.local` (already in `.gitignore`)
- `DATABASE_URL` in `.env.local` is for local development
- Vercel will automatically use `POSTGRES_PRISMA_URL` in production
- If you change Prisma schema, run `pnpm prisma:push`

---

## 🐛 Common Problems

**"Can't reach database server"**

```bash
# Verify DATABASE_URL is configured
cat .env.local | grep DATABASE_URL
```

**"Table does not exist"**

```bash
pnpm prisma:push
```

**"Prisma Client not found"**

```bash
pnpm prisma:generate
```

---

## 📖 More Information

- Complete Vercel guide: `VERCEL_SETUP.md`
- Complete deployment guide: `DEPLOYMENT_GUIDE.md`
- Prisma 7 documentation: https://pris.ly/d/prisma7
- Vercel Postgres: https://vercel.com/docs/storage/vercel-postgres

---

## ✅ Checklist

Before starting development:

- [ ] Database configured (Vercel/Docker/Local/Neon)
- [ ] `.env.local` file with correct `DATABASE_URL`
- [ ] Schema applied (`pnpm prisma:push`)
- [ ] Prisma Client generated (`pnpm prisma:generate`)
- [ ] Server running (`pnpm dev`)

**When everything is ✅, your app will be at http://localhost:3000** 🎉
