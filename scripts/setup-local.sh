#!/bin/bash

set -e  # Exit on error

echo "🚀 Configurando AMM Client localmente..."
echo ""

# ==========================================
# 1. VERIFICAR REQUISITOS
# ==========================================
echo "🔍 Verificando requisitos..."
echo ""

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    echo "   Por favor instala Node.js desde https://nodejs.org/"
    exit 1
fi
NODE_VERSION=$(node -v)
echo "✓ Node.js instalado: $NODE_VERSION"

# Verificar pnpm
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm no está instalado"
    echo "   Instalando pnpm..."
    npm install -g pnpm
fi
PNPM_VERSION=$(pnpm -v)
echo "✓ pnpm instalado: $PNPM_VERSION"

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker no está instalado"
    echo "   Por favor instala Docker Desktop desde https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Verificar que Docker está corriendo
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker no está corriendo"
    echo "   Por favor inicia Docker Desktop"
    exit 1
fi

DOCKER_VERSION=$(docker --version)
echo "✓ Docker instalado y corriendo: $DOCKER_VERSION"

echo ""

# ==========================================
# 2. CONFIGURAR VARIABLES DE ENTORNO
# ==========================================
if [ ! -f .env.local ]; then
    echo "📝 Creando archivo .env.local..."
    cat > .env.local << 'EOF'
POSTGRES_URL="postgresql://postgres:password@localhost:5432/amm_db"
DATABASE_URL="postgresql://postgres:password@localhost:5432/amm_db"
NEXT_PUBLIC_SOLANA_RPC_URL="http://localhost:8899"
NEXT_PUBLIC_SOLANA_NETWORK="devnet"
EOF
    echo "✓ .env.local creado"
else
    echo "✓ .env.local ya existe"
fi

echo ""

# ==========================================
# 3. CONFIGURAR DOCKER Y POSTGRESQL
# ==========================================
echo "🐳 Configurando PostgreSQL en Docker..."
# Verificar si el contenedor existe
if docker ps -a --filter "name=amm-postgres" --format "{{.Names}}" | grep -q "^amm-postgres$"; then
    echo "✓ Contenedor PostgreSQL ya existe"
    
    # Verificar si está corriendo
    if ! docker ps --filter "name=amm-postgres" --format "{{.Names}}" | grep -q "^amm-postgres$"; then
        echo "🔄 Iniciando contenedor PostgreSQL..."
        docker start amm-postgres
    fi
else
    # Crear nuevo contenedor de PostgreSQL
    echo "🐳 Creando nuevo contenedor PostgreSQL..."
    docker run -d \
        --name amm-postgres \
        -e POSTGRES_PASSWORD=password \
        -e POSTGRES_DB=amm_db \
        -p 5432:5432 \
        postgres:14-alpine
fi

# Esperar a que PostgreSQL esté listo
echo "⏳ Esperando a que PostgreSQL esté listo..."
for i in {1..30}; do
    if docker exec amm-postgres pg_isready -U postgres > /dev/null 2>&1; then
        echo "✓ PostgreSQL está listo"
        sleep 2  # Espera adicional para asegurar que esté completamente inicializado
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Timeout esperando PostgreSQL"
        echo "Logs del contenedor:"
        docker logs amm-postgres
        exit 1
    fi
    sleep 1
done

echo ""

# ==========================================
# 4. INSTALAR DEPENDENCIAS
# ==========================================
# echo "📦 Instalando dependencias del proyecto..."
# pnpm install
# echo "✓ Dependencias instaladas"

# echo ""

# ==========================================
# 5. CONFIGURAR PRISMA Y BASE DE DATOS
# ==========================================
echo "🗄️  Configurando base de datos..."

# Limpiar migraciones antiguas
if [ -d "prisma/migrations" ]; then
    echo "🧹 Limpiando migraciones antiguas..."
    rm -rf prisma/migrations
    echo "✓ Migraciones limpias"
fi

# Generar cliente de Prisma
echo "⚙️  Generando cliente de Prisma..."
pnpm prisma generate
echo "✓ Cliente de Prisma generado"

# Aplicar schema a la base de datos
echo "📝 Aplicando schema a la base de datos..."
pnpm prisma db push --accept-data-loss
echo "✓ Schema aplicado"

echo ""

# ==========================================
# 6. VERIFICAR CONFIGURACIÓN
# ==========================================
echo "✅ Verificando que las tablas se crearon..."
echo ""

TABLES=$(docker exec amm-postgres psql -U postgres -d amm_db -t -c "SELECT tablename FROM pg_tables WHERE schemaname='public';" 2>/dev/null | grep -v '^$' | wc -l | tr -d ' ')

if [ "$TABLES" -gt 0 ]; then
    echo "✓ Base de datos configurada correctamente con $TABLES tabla(s):"
    docker exec amm-postgres psql -U postgres -d amm_db -c "\dt"
else
    echo "⚠️  Advertencia: No se detectaron tablas en la base de datos"
    echo "   Esto podría ser normal si el schema está vacío"
fi

echo ""
echo "====================================="
echo "✅ ¡Setup completo y exitoso!"
echo "====================================="
echo ""
echo "📋 Siguiente pasos:"
echo "   1. Ejecuta: pnpm dev"
echo "   2. Abre: http://localhost:3000"
echo ""
echo "🛠️  Comandos útiles:"
echo "   - Ver base de datos: pnpm prisma studio"
echo "   - Ver logs de Docker: docker logs amm-postgres"
echo "   - Reiniciar PostgreSQL: docker restart amm-postgres"
echo "   - Detener PostgreSQL: docker stop amm-postgres"
echo ""

pnpm prisma:studio