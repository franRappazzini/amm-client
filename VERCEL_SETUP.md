# Quick Setup of Prisma 7 + Vercel

## 🎯 For Vercel (Production)

### Step 1: Create Database in Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project (or import it from GitHub)
3. Go to the **Storage** tab
4. Click on **Create Database** → **Postgres**
5. Click on **Create**

✅ **Done!** Vercel automatically:

- Creates the PostgreSQL database
- Configures variables `POSTGRES_URL`, `POSTGRES_PRISMA_URL`, etc.
- Makes them available in all environments

### Step 2: Configure DATABASE_URL Variable

In Vercel Settings → Environment Variables, add or verify:

```bash
# Vercel Postgres automatically creates these variables:
POSTGRES_PRISMA_URL  # This is the one you'll use for DATABASE_URL
POSTGRES_URL
POSTGRES_URL_NON_POOLING

# Create a new variable pointing to POSTGRES_PRISMA_URL:
DATABASE_URL=${POSTGRES_PRISMA_URL}
```

Or simpler, in the Value field of DATABASE_URL, put the value of POSTGRES_PRISMA_URL.

### Step 3: Apply Prisma Schema

```bash
# Run this locally connecting to your Vercel DB
npx vercel env pull .env.local
pnpm prisma db push
```

## 💻 For Local Development

### Option A: Use Vercel Postgres locally too (Recommended)

```bash
# Download environment variables from Vercel
npx vercel env pull .env.local

# Apply schema
pnpm prisma:push

# Start server
pnpm dev
```

### Option B: Local Database with Docker

```bash
# Start PostgreSQL in Docker
docker run --name amm-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=amm_db \
  -p 5432:5432 \
  -d postgres:14

# Edit .env.local and change DATABASE_URL to:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"

# Apply schema
pnpm prisma:push

# Start server
pnpm dev
```

### Option C: PostgreSQL installed locally (macOS)

```bash
# Install PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# Create database
createdb amm_db

# Edit .env.local:
# DATABASE_URL="postgresql://$(whoami)@localhost:5432/amm_db"

# Apply schema
pnpm prisma:push

# Start server
pnpm dev
```

## 🚀 Deploy to Vercel

### First time:

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel

# 4. Follow instructions (connect with GitHub if you want auto-deploys)
```

### Automatic deploys (after connecting GitHub):

```bash
git add .
git commit -m "your message"
git push
```

Vercel will detect the push and deploy automatically.

## 📋 Environment Variables in Vercel

If for some reason you need to add variables manually:

1. Go to **Settings** → **Environment Variables**
2. Add:

```
DATABASE_URL (should already be there if you created Vercel Postgres)
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

## 🛠️ Useful Commands

```bash
# View database in browser
pnpm prisma:studio

# Apply schema changes
pnpm prisma:push

# Download environment variables from Vercel
npx vercel env pull .env.local

# Local build to verify before deploy
pnpm build

# View Vercel logs
vercel logs
```

## ✅ Checklist

Before first deploy:

- [ ] Project imported in Vercel
- [ ] Vercel Postgres database created
- [ ] Schema applied (`prisma db push`)
- [ ] Environment variables configured
- [ ] Successful local build (`pnpm build`)
- [ ] `.env.local` in `.gitignore` (✅ already there)

## ⚡ Quick Start (All in one)

```bash
# 1. Install dependencies
pnpm install

# 2. Configure Vercel and download env vars
npx vercel login
npx vercel link
npx vercel env pull .env.local

# 3. Apply Prisma schema
pnpm prisma:push

# 4. Start development
pnpm dev
```

You're ready! Your app will run at `http://localhost:3000` connected to your database.

## 🐛 Troubleshooting

**Error: Can't reach database server**

```bash
# Verify DATABASE_URL is in .env.local
cat .env.local | grep DATABASE_URL

# If not, download it from Vercel
npx vercel env pull .env.local
```

**Error: Table does not exist**

```bash
# Apply schema
pnpm prisma:push
```

**Error in Vercel build**

- Verify `postinstall` is in package.json (✅ already there)
- Check logs in Vercel Dashboard
- Make sure database is created

**See what's in the database**

```bash
pnpm prisma:studio
# Opens at http://localhost:5555
```

1. Ve a [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecciona tu proyecto (o impórtalo desde GitHub)
3. Ve a la pestaña **Storage**
4. Click en **Create Database** → **Postgres**
5. Click en **Create**

✅ **Listo!** Vercel automáticamente:

- Crea la base de datos PostgreSQL
- Configura las variables `POSTGRES_URL`, `POSTGRES_PRISMA_URL`, etc.
- Las hace disponibles en todos los environments

### Paso 2: Configurar Variable DATABASE_URL

En Vercel Settings → Environment Variables, agrega o verifica:

```bash
# Vercel Postgres automáticamente crea estas variables:
POSTGRES_PRISMA_URL  # Esta es la que usarás para DATABASE_URL
POSTGRES_URL
POSTGRES_URL_NON_POOLING

# Crea una nueva variable apuntando a POSTGRES_PRISMA_URL:
DATABASE_URL=${POSTGRES_PRISMA_URL}
```

O más simple, en el campo Value de DATABASE_URL, pon el valor de POSTGRES_PRISMA_URL.

### Paso 3: Aplicar Schema de Prisma

```bash
# Ejecuta esto localmente conectándote a tu DB de Vercel
npx vercel env pull .env.local
pnpm prisma db push
```

## 💻 Para Desarrollo Local

### Opción A: Usar Vercel Postgres también en local (Recomendado)

```bash
# Descarga las variables de entorno de Vercel
npx vercel env pull .env.local

# Aplica el schema
pnpm prisma:push

# Inicia el servidor
pnpm dev
```

### Opción B: Base de Datos Local con Docker

```bash
# Inicia PostgreSQL en Docker
docker run --name amm-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=amm_db \
  -p 5432:5432 \
  -d postgres:14

# Edita .env.local y cambia DATABASE_URL a:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"

# Aplica el schema
pnpm prisma:push

# Inicia el servidor
pnpm dev
```

### Opción C: PostgreSQL instalado localmente (macOS)

```bash
# Instala PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# Crea la base de datos
createdb amm_db

# Edita .env.local:
# DATABASE_URL="postgresql://$(whoami)@localhost:5432/amm_db"

# Aplica el schema
pnpm prisma:push

# Inicia el servidor
pnpm dev
```

## 🚀 Deploy a Vercel

### Primera vez:

```bash
# 1. Instala Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel

# 4. Sigue las instrucciones (conecta con GitHub si quieres auto-deploys)
```

### Deploys automáticos (después de conectar GitHub):

```bash
git add .
git commit -m "tu mensaje"
git push
```

Vercel detectará el push y desplegará automáticamente.

## 📋 Variables de Entorno en Vercel

Si por alguna razón necesitas agregar variables manualmente:

1. Ve a **Settings** → **Environment Variables**
2. Agrega:

```
DATABASE_URL (ya debe estar si creaste Vercel Postgres)
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

## 🛠️ Comandos Útiles

```bash
# Ver la base de datos en el browser
pnpm prisma:studio

# Aplicar cambios del schema
pnpm prisma:push

# Descargar variables de entorno de Vercel
npx vercel env pull .env.local

# Build local para verificar antes de deploy
pnpm build

# Ver logs de Vercel
vercel logs
```

## ✅ Checklist

Antes del primer deploy:

- [ ] Proyecto importado en Vercel
- [ ] Base de datos Vercel Postgres creada
- [ ] Schema aplicado (`prisma db push`)
- [ ] Variables de entorno configuradas
- [ ] Build local exitoso (`pnpm build`)
- [ ] `.env.local` en `.gitignore` (✅ ya está)

## ⚡ Quick Start (Todo en uno)

```bash
# 1. Instalar dependencias
pnpm install

# 2. Configurar Vercel y descargar env vars
npx vercel login
npx vercel link
npx vercel env pull .env.local

# 3. Aplicar schema de Prisma
pnpm prisma:push

# 4. Iniciar desarrollo
pnpm dev
```

Ya estás listo! Tu app correrá en `http://localhost:3000` conectada a tu base de datos.

## 🐛 Solución de Problemas

**Error: Can't reach database server**

```bash
# Verifica que DATABASE_URL esté en .env.local
cat .env.local | grep DATABASE_URL

# Si no está, descárgala de Vercel
npx vercel env pull .env.local
```

**Error: Table does not exist**

```bash
# Aplica el schema
pnpm prisma:push
```

**Error en build de Vercel**

- Verifica que `postinstall` esté en package.json (✅ ya está)
- Revisa los logs en Vercel Dashboard
- Asegúrate que la base de datos esté creada

**Ver qué hay en la base de datos**

```bash
pnpm prisma:studio
# Abre en http://localhost:5555
```
