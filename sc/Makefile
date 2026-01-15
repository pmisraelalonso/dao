# DAO Voting Platform - Makefile
# Comandos útiles para desarrollo y deployment

.PHONY: help install test build deploy verify clean anvil

# Variables
RPC_URL ?= http://127.0.0.1:8545
PRIVATE_KEY ?= $(shell grep PRIVATE_KEY .env | cut -d '=' -f2)

help: ## Mostrar ayuda
	@echo "DAO Voting Platform - Comandos Disponibles"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Instalar dependencias
	@echo "📦 Instalando dependencias..."
	forge install
	forge remappings > remappings.txt
	@echo "✅ Dependencias instaladas"

test: ## Ejecutar tests
	@echo "🧪 Ejecutando tests..."
	forge test -vv

test-verbose: ## Ejecutar tests con output detallado
	@echo "🧪 Ejecutando tests (verbose)..."
	forge test -vvvv

coverage: ## Generar reporte de coverage
	@echo "📊 Generando coverage..."
	forge coverage

build: ## Compilar contratos
	@echo "🔨 Compilando contratos..."
	forge build

clean: ## Limpiar archivos generados
	@echo "🧹 Limpiando..."
	forge clean
	rm -rf broadcast deployment-addresses.txt
	@echo "✅ Limpieza completa"

anvil: ## Iniciar red local
	@echo "⚡ Iniciando Anvil..."
	anvil

deploy: ## Desplegar contratos en red local
	@echo "🚀 Desplegando contratos..."
	@if [ ! -f .env ]; then \
		echo "⚠️  Creando .env desde .env.example..."; \
		cp .env.example .env; \
	fi
	forge script script/Deploy.s.sol --rpc-url $(RPC_URL) --broadcast -vv
	@echo "✅ Deployment completo"

deploy-dry: ## Simular deployment sin broadcast
	@echo "🔍 Simulando deployment..."
	forge script script/Deploy.s.sol --rpc-url $(RPC_URL) -vv

verify: ## Verificar contratos desplegados
	@echo "🔍 Verificando contratos..."
	@if [ ! -f .env ]; then \
		echo "❌ Archivo .env no encontrado"; \
		exit 1; \
	fi
	forge script script/Verify.s.sol --rpc-url $(RPC_URL)

interact: ## Crear propuesta de prueba
	@echo "🤝 Interactuando con contratos..."
	@if [ ! -f .env ]; then \
		echo "❌ Archivo .env no encontrado"; \
		exit 1; \
	fi
	forge script script/Interact.s.sol --rpc-url $(RPC_URL) --broadcast -vv

format: ## Formatear código Solidity
	@echo "✨ Formateando código..."
	forge fmt

lint: ## Ejecutar linter
	@echo "🔍 Ejecutando linter..."
	forge fmt --check

gas-report: ## Generar reporte de gas
	@echo "⛽ Generando reporte de gas..."
	forge test --gas-report

snapshot: ## Crear snapshot de gas
	@echo "📸 Creando snapshot..."
	forge snapshot

setup: install ## Setup completo del proyecto
	@echo "⚙️  Setup completo..."
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "✅ Archivo .env creado"; \
	fi
	@echo "✅ Setup completo. Ejecuta 'make deploy' para desplegar."

full-deploy: clean build deploy verify ## Limpia, compila, despliega y verifica
	@echo "✅ Deployment completo con verificación"

watch-tests: ## Ejecutar tests en modo watch
	@echo "👀 Observando tests..."
	forge test --watch

sizes: ## Mostrar tamaños de contratos
	@echo "📏 Tamaños de contratos..."
	forge build --sizes

# Comandos de análisis
analyze: ## Analizar contratos
	@echo "🔬 Analizando contratos..."
	slither . || echo "Slither no instalado"

# Comandos útiles de Foundry
cast-balance: ## Ver balance de una dirección
	@read -p "Dirección: " addr; \
	cast balance $$addr --rpc-url $(RPC_URL)

cast-call: ## Llamar función de contrato
	@echo "Ejemplo: make cast-call CONTRACT=0x... SIGNATURE='function()' "

# Docker (opcional)
docker-anvil: ## Ejecutar Anvil en Docker
	docker run -p 8545:8545 ghcr.io/foundry-rs/foundry:latest anvil --host 0.0.0.0
