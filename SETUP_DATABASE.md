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

### ⚡ Opción 1: Vercel Postgres (RECOMENDADO - Más Fácil)

```bash
# 1. Instala Vercel CLI
npm i -g vercel

# 2. Conecta tu proyecto
vercel login
vercel link

# 3. En Vercel Dashboard:
#    - Ve a tu proyecto → Storage → Create Database → Postgres
#    - Esto crea automáticamente la base de datos

# 4. Descarga las variables de entorno
vercel env pull .env.local

# 5. Aplica el schema a la base de datos
pnpm prisma:push

# 6. Inicia el proyecto
pnpm dev
```

✅ **Listo!** Tu app está corriendo en `http://localhost:3000` conectada a Vercel Postgres.

---

### 🐳 Opción 2: PostgreSQL con Docker (Local)

```bash
# 1. Inicia PostgreSQL en Docker
docker run --name amm-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=amm_db \
  -p 5432:5432 \
  -d postgres:14

# 2. Edita .env.local
# Cambia DATABASE_URL a:
DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"

# 3. Aplica el schema
pnpm prisma:push

# 4. Inicia el proyecto
pnpm dev
```

---

### 💻 Opción 3: PostgreSQL Instalado (macOS)

```bash
# 1. Instala PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# 2. Crea la base de datos
createdb amm_db

# 3. Edita .env.local
# Cambia DATABASE_URL a:
DATABASE_URL="postgresql://$(whoami)@localhost:5432/amm_db"

# 4. Aplica el schema
pnpm prisma:push

# 5. Inicia el proyecto
pnpm dev
```

---

### 🌐 Opción 4: Neon (Gratis, Sin Docker)

```bash
# 1. Crea cuenta en https://neon.tech
# 2. Crea un proyecto nuevo
# 3. Copia la connection string

# 4. Edita .env.local
# Pega tu connection string:
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname"

# 5. Aplica el schema
pnpm prisma:push

# 6. Inicia el proyecto
pnpm dev
```

---

## 📋 Comandos Útiles

```bash
# Ver la base de datos en el browser
pnpm prisma:studio

# Aplicar cambios al schema
pnpm prisma:push

# Regenerar Prisma Client
pnpm prisma:generate

# Build de producción
pnpm build
```

---

## 🚀 Deploy a Vercel

```bash
# Primera vez
vercel

# Deploys automáticos (conecta GitHub en Vercel Dashboard)
git push  # Auto-deploya en cada push
```

---

## ⚠️ Importante

- **NO** commitees `.env.local` (ya está en `.gitignore`)
- La `DATABASE_URL` en `.env.local` es para desarrollo local
- Vercel usará automáticamente `POSTGRES_PRISMA_URL` en producción
- Si cambias el schema de Prisma, ejecuta `pnpm prisma:push`

---

## 🐛 Problemas Comunes

**"Can't reach database server"**

```bash
# Verifica que DATABASE_URL esté configurada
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

## 📖 Más Información

- Guía completa de Vercel: `VERCEL_SETUP.md`
- Guía completa de deployment: `DEPLOYMENT_GUIDE.md`
- Documentación de Prisma 7: https://pris.ly/d/prisma7
- Vercel Postgres: https://vercel.com/docs/storage/vercel-postgres

---

## ✅ Checklist

Antes de empezar a desarrollar:

- [ ] Base de datos configurada (Vercel/Docker/Local/Neon)
- [ ] Archivo `.env.local` con `DATABASE_URL` correcta
- [ ] Schema aplicado (`pnpm prisma:push`)
- [ ] Prisma Client generado (`pnpm prisma:generate`)
- [ ] Servidor corriendo (`pnpm dev`)

**Cuando todo esté ✅, tu app estará en http://localhost:3000** 🎉
