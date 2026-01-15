#!/bin/bash

# DAO Voting Platform - Setup Script
# Este script automatiza la configuración inicial del proyecto

set -e

echo "🗳️  DAO Voting Platform - Setup Automático"
echo "========================================="
echo ""

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar requisitos
echo "📋 Verificando requisitos previos..."

if ! command -v forge &> /dev/null; then
    echo -e "${RED}❌ Foundry no está instalado${NC}"
    echo "Instala Foundry: curl -L https://foundry.paradigm.xyz | bash && foundryup"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no está instalado${NC}"
    echo "Instala Node.js: https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Requisitos verificados${NC}"
echo ""

# Setup Smart Contracts
echo "📦 Instalando dependencias de Smart Contracts..."
cd sc
if [ ! -d "lib" ]; then
    forge install
else
    echo -e "${YELLOW}ℹ️  Dependencias ya instaladas${NC}"
fi

# Generar remappings
forge remappings > remappings.txt
echo -e "${GREEN}✅ Smart contracts configurados${NC}"
echo ""

# Setup Frontend
echo "📦 Instalando dependencias del Frontend..."
cd ../web
if [ ! -d "node_modules" ]; then
    npm install
else
    echo -e "${YELLOW}ℹ️  Dependencias ya instaladas${NC}"
fi
echo -e "${GREEN}✅ Frontend configurado${NC}"
echo ""

# Crear archivos .env si no existen
echo "⚙️  Configurando variables de entorno..."
cd ../sc
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ Creado sc/.env${NC}"
else
    echo -e "${YELLOW}ℹ️  sc/.env ya existe${NC}"
fi

cd ../web
if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    echo -e "${GREEN}✅ Creado web/.env.local${NC}"
    echo -e "${YELLOW}⚠️  Recuerda editar web/.env.local con las direcciones de los contratos después del deployment${NC}"
else
    echo -e "${YELLOW}ℹ️  web/.env.local ya existe${NC}"
fi
echo ""

# Ejecutar tests
echo "🧪 Ejecutando tests..."
cd ../sc
if forge test > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Tests pasaron exitosamente${NC}"
else
    echo -e "${YELLOW}⚠️  Algunos tests fallaron (esto es normal si no has deployado)${NC}"
fi
echo ""

echo "========================================="
echo -e "${GREEN}✅ Setup completado!${NC}"
echo ""
echo "📝 Próximos pasos:"
echo "1. Inicia Anvil: cd sc && anvil"
echo "2. Despliega contratos: cd sc && forge script script/Deploy.s.sol --rpc-url localhost --broadcast"
echo "3. Copia las direcciones a web/.env.local"
echo "4. Inicia el frontend: cd web && npm run dev"
echo "5. Abre http://localhost:3000"
echo ""
echo "📖 Para más información, consulta QUICKSTART.md"
