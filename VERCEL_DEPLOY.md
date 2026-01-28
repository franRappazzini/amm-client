# ⚡ Deploy to Vercel - Step by Step

## 🎯 Option 1: Deploy with GitHub (Recommended)

### 1. Push your code to GitHub

```bash
# If you don't have a repository yet
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/your-repo.git
git push -u origin main
```

### 2. Connect with Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click on **Import Git Repository**
3. Select your repository
4. Click on **Import**

### 3. Configure Environment Variables

On the configuration page, before deploying, add:

```bash
# Database (you'll create it in the next step)
DATABASE_URL=postgresql://...

# Solana
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

### 4. Create Vercel Postgres Database

1. Go to your project in Vercel → **Storage** tab
2. Click **Create Database** → **Postgres**
3. Click **Create**
4. Vercel automatically:
   - Creates the `POSTGRES_PRISMA_URL` variable
   - Connects it to your project
   - Makes it available in production

5. **Important**: Go to Settings → Environment Variables
   - Copy the value of `POSTGRES_PRISMA_URL`
   - Paste it as the value of `DATABASE_URL`

### 5. Deploy!

Click on **Deploy** and wait 2-3 minutes.

### 6. Apply Prisma Schema

```bash
# Download env vars from Vercel
npx vercel env pull .env.local

# Apply schema to production DB
pnpm prisma:push
```

✅ **Done!** Your app is in production.

---

## 🔧 Option 2: Manual Deploy with CLI

### 1. Install Vercel CLI

```bash
npm i -g vercel
```

### 2. Login

```bash
vercel login
```

### 3. Deploy

```bash
# From project root
vercel

# Follow the instructions:
# - Set up and deploy? Y
# - Which scope? (your account)
# - Link to existing project? N
# - Project name? (confirm or change)
# - Directory? ./
# - Override settings? N
```

### 4. Create Database

In Vercel Dashboard:

- Go to your project → **Storage** → **Create Database** → **Postgres**

### 5. Configure Environment Variables

```bash
# Option A: In Dashboard
# Settings → Environment Variables → Add

# Option B: With CLI
vercel env add DATABASE_URL
# Paste the value of POSTGRES_PRISMA_URL

vercel env add NEXT_PUBLIC_SOLANA_RPC_URL
# Paste: https://api.devnet.solana.com

vercel env add NEXT_PUBLIC_SOLANA_NETWORK
# Paste: devnet
```

### 6. Apply Schema

```bash
vercel env pull .env.local
pnpm prisma:push
```

### 7. Redeploy

```bash
vercel --prod
```

---

## 🔄 Subsequent Deploys

### With GitHub connected:

```bash
git add .
git commit -m "your message"
git push
```

Vercel automatically deploys each push to `main`.

### With CLI:

```bash
vercel --prod
```

---

## 🌐 Environment Variables

### Required:

```bash
DATABASE_URL              # PostgreSQL connection string
NEXT_PUBLIC_SOLANA_RPC_URL  # https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK  # devnet or mainnet-beta
```

### Automatic (if using Vercel Postgres):

```bash
POSTGRES_URL
POSTGRES_PRISMA_URL      # Use this for DATABASE_URL
POSTGRES_URL_NON_POOLING
POSTGRES_USER
POSTGRES_HOST
POSTGRES_PASSWORD
POSTGRES_DATABASE
```

---

## 📊 Monitoring

### View logs in real time:

```bash
vercel logs
```

### View logs from Dashboard:

1. Go to your project in Vercel
2. Click on the deployment
3. Click on **Logs** or **Runtime Logs**

---

## 🐛 Troubleshooting

### Error: "Can't reach database server"

**Solution:**

```bash
# Verify DATABASE_URL is configured
vercel env ls

# If not, add it
vercel env add DATABASE_URL

# Redeploy
vercel --prod
```

### Error: "Table does not exist"

**Solution:**

```bash
# Download env vars
vercel env pull .env.local

# Apply schema
pnpm prisma:push
```

### Build fails

**Solution:**

1. Verify `postinstall` script is in `package.json`
2. Verify all env vars are configured
3. Do local build: `pnpm build`
4. Check logs in Vercel Dashboard

### Prisma schema changes not applied

**Solution:**

```bash
# Apply changes to production
DATABASE_URL="your_vercel_postgres_url" pnpm prisma:push

# Or use downloaded env var
vercel env pull .env.local
pnpm prisma:push
```

---

## 🎯 Pre-Deploy Checklist

- [ ] Code committed to GitHub (if using option 1)
- [ ] Environment variables configured in Vercel
- [ ] Vercel Postgres database created
- [ ] `DATABASE_URL` points to `POSTGRES_PRISMA_URL`
- [ ] Prisma schema applied (`prisma:push`)
- [ ] Successful local build (`pnpm build`)
- [ ] `.env.local` in `.gitignore` (✅ already there)

---

## 🚀 Next Step

After deployment:

1. **Initialize global_config** in the Solana program
2. **Create first pool** to verify functionality
3. **Configure custom domain** (optional)
4. **Monitor logs** in Vercel Dashboard

---

## 🔗 Useful Links

- [Vercel Dashboard](https://vercel.com/dashboard)
- [Vercel Docs](https://vercel.com/docs)
- [Vercel Postgres Docs](https://vercel.com/docs/storage/vercel-postgres)
- [Prisma Docs](https://www.prisma.io/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 💡 Tips

- **Preview Deployments**: Each branch and PR generates an automatic preview deployment
- **Automatic HTTPS**: Vercel provides free SSL
- **Edge Network**: Your app deploys globally on CDN
- **Rollback**: You can rollback to any previous deployment from the Dashboard
- **Environment Branches**: You can have different env vars for production, preview and development

```bash
# Si aún no tienes repositorio
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/tu-usuario/tu-repo.git
git push -u origin main
```

### 2. Conecta con Vercel

1. Ve a [vercel.com/new](https://vercel.com/new)
2. Click en **Import Git Repository**
3. Selecciona tu repositorio
4. Click en **Import**

### 3. Configurar Variables de Entorno

En la página de configuración, antes de deploying, agrega:

```bash
# Base de datos (la crearás en el siguiente paso)
DATABASE_URL=postgresql://...

# Solana
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
```

### 4. Crear Base de Datos Vercel Postgres

1. Ve a tu proyecto en Vercel → **Storage** tab
2. Click **Create Database** → **Postgres**
3. Click **Create**
4. Vercel automáticamente:
   - Crea la variable `POSTGRES_PRISMA_URL`
   - La conecta a tu proyecto
   - La hace disponible en producción

5. **Importante**: Ve a Settings → Environment Variables
   - Copia el valor de `POSTGRES_PRISMA_URL`
   - Pégalo como valor de `DATABASE_URL`

### 5. Deploy!

Click en **Deploy** y espera 2-3 minutos.

### 6. Aplicar Schema de Prisma

```bash
# Descarga las env vars de Vercel
npx vercel env pull .env.local

# Aplica el schema a la DB de producción
pnpm prisma:push
```

✅ **Listo!** Tu app está en producción.

---

## 🔧 Opción 2: Deploy Manual con CLI

### 1. Instalar Vercel CLI

```bash
npm i -g vercel
```

### 2. Login

```bash
vercel login
```

### 3. Deploy

```bash
# Desde la raíz del proyecto
vercel

# Sigue las instrucciones:
# - Set up and deploy? Y
# - Which scope? (tu cuenta)
# - Link to existing project? N
# - Project name? (confirma o cambia)
# - Directory? ./
# - Override settings? N
```

### 4. Crear Base de Datos

En Vercel Dashboard:

- Ve a tu proyecto → **Storage** → **Create Database** → **Postgres**

### 5. Configurar Variables de Entorno

```bash
# Opción A: En Dashboard
# Settings → Environment Variables → Add

# Opción B: Con CLI
vercel env add DATABASE_URL
# Pega el valor de POSTGRES_PRISMA_URL

vercel env add NEXT_PUBLIC_SOLANA_RPC_URL
# Pega: https://api.devnet.solana.com

vercel env add NEXT_PUBLIC_SOLANA_NETWORK
# Pega: devnet
```

### 6. Aplicar Schema

```bash
vercel env pull .env.local
pnpm prisma:push
```

### 7. Redeploy

```bash
vercel --prod
```

---

## 🔄 Deploys Subsecuentes

### Con GitHub conectado:

```bash
git add .
git commit -m "tu mensaje"
git push
```

Vercel automáticamente despliega cada push a `main`.

### Con CLI:

```bash
vercel --prod
```

---

## 🌐 Variables de Entorno

### Necesarias:

```bash
DATABASE_URL              # Connection string de PostgreSQL
NEXT_PUBLIC_SOLANA_RPC_URL  # https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK  # devnet o mainnet-beta
```

### Automáticas (si usas Vercel Postgres):

```bash
POSTGRES_URL
POSTGRES_PRISMA_URL      # Usa esta para DATABASE_URL
POSTGRES_URL_NON_POOLING
POSTGRES_USER
POSTGRES_HOST
POSTGRES_PASSWORD
POSTGRES_DATABASE
```

---

## 📊 Monitoreo

### Ver logs en tiempo real:

```bash
vercel logs
```

### Ver logs desde Dashboard:

1. Ve a tu proyecto en Vercel
2. Click en el deployment
3. Click en **Logs** o **Runtime Logs**

---

## 🐛 Troubleshooting

### Error: "Can't reach database server"

**Solución:**

```bash
# Verifica que DATABASE_URL esté configurada
vercel env ls

# Si no está, agrégala
vercel env add DATABASE_URL

# Redeploy
vercel --prod
```

### Error: "Table does not exist"

**Solución:**

```bash
# Descarga env vars
vercel env pull .env.local

# Aplica schema
pnpm prisma:push
```

### Build falla

**Solución:**

1. Verifica que `postinstall` script esté en `package.json`
2. Verifica que todas las env vars estén configuradas
3. Haz build local: `pnpm build`
4. Revisa los logs en Vercel Dashboard

### Cambios en schema de Prisma no se aplican

**Solución:**

```bash
# Aplica cambios a producción
DATABASE_URL="tu_vercel_postgres_url" pnpm prisma:push

# O usa la env var descargada
vercel env pull .env.local
pnpm prisma:push
```

---

## 🎯 Checklist Pre-Deploy

- [ ] Código commiteado en GitHub (si usas opción 1)
- [ ] Variables de entorno configuradas en Vercel
- [ ] Base de datos Vercel Postgres creada
- [ ] `DATABASE_URL` apunta a `POSTGRES_PRISMA_URL`
- [ ] Schema de Prisma aplicado (`prisma:push`)
- [ ] Build local exitoso (`pnpm build`)
- [ ] `.env.local` en `.gitignore` (✅ ya está)

---

## 🚀 Siguiente Paso

Después del deploy:

1. **Inicializar global_config** en el programa Solana
2. **Crear primer pool** para verificar funcionamiento
3. **Configurar dominio personalizado** (opcional)
4. **Monitorear logs** en Vercel Dashboard

---

## 🔗 Links Útiles

- [Vercel Dashboard](https://vercel.com/dashboard)
- [Vercel Docs](https://vercel.com/docs)
- [Vercel Postgres Docs](https://vercel.com/docs/storage/vercel-postgres)
- [Prisma Docs](https://www.prisma.io/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 💡 Tips

- **Preview Deployments**: Cada branch y PR genera un preview deployment automático
- **Automatic HTTPS**: Vercel proporciona SSL gratis
- **Edge Network**: Tu app se despliega globalmente en CDN
- **Rollback**: Puedes hacer rollback a cualquier deployment anterior desde el Dashboard
- **Environment Branches**: Puedes tener diferentes env vars para production, preview y development
