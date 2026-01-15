# DAO Voting Platform - Quick Start Guide

Una plataforma de votación descentralizada con meta-transacciones (gasless transactions) construida con Solidity, Foundry, Next.js y ethers.js.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Arquitectura](#arquitectura)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Despliegue de Smart Contracts](#despliegue-de-smart-contracts)
- [Configuración del Frontend](#configuración-del-frontend)
- [Uso](#uso)
- [Testing](#testing)
- [Diagramas Funcionales](#diagramas-funcionales)

## ✨ Características

- **Meta-Transacciones (ERC-2771)**: Los usuarios pueden votar sin pagar gas
- **Votación Democrática**: Sistema de propuestas con votación FOR/AGAINST/ABSTAIN
- **Execution Delay**: Período de espera configurable antes de ejecutar propuestas aprobadas
- **Daemon Automático**: Ejecuta automáticamente propuestas aprobadas
- **UI Moderna**: Interfaz responsive con Next.js y Tailwind CSS
- **Type-Safe**: TypeScript en toda la aplicación

## 🏗️ Arquitectura

```
dao-voting-platform/
├── sc/                          # Smart Contracts (Foundry)
│   ├── src/
│   │   ├── DAOVoting.sol       # Contrato principal de votación
│   │   └── MinimalForwarder.sol # Forwarder ERC-2771
│   ├── test/
│   │   └── DAOVoting.t.sol     # Tests unitarios
│   └── script/
│       └── Deploy.s.sol        # Script de deployment
└── web/                         # Frontend (Next.js)
    ├── app/
    │   ├── api/
    │   │   ├── relay/          # Endpoint para relay de meta-tx
    │   │   └── daemon/         # Endpoint para ejecución automática
    │   └── page.tsx            # Página principal
    ├── components/
    │   ├── WalletConnect.tsx   # Componente de conexión wallet
    │   └── ProposalList.tsx    # Lista de propuestas
    └── lib/
        ├── contracts.ts        # ABIs y direcciones
        └── metatx.ts          # Utilidades meta-transacciones
```

## 📦 Requisitos Previos

- **Node.js** >= 18.0.0
- **Foundry** (forge, anvil, cast)
- **MetaMask** o wallet compatible
- **Git**

### Instalar Foundry

```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

## 🚀 Instalación

### 1. Clonar o usar el proyecto existente

El proyecto ya está creado en:
```bash
cd "/home/israel/codecrypto/Proyecto DAO/dao-voting-platform"
```

### 2. Instalar dependencias de Smart Contracts

```bash
cd sc
forge install
```

### 3. Instalar dependencias del Frontend

```bash
cd ../web
npm install
```

## 🔨 Despliegue de Smart Contracts

### 1. Iniciar una red local

```bash
cd sc
anvil
```

Anvil creará 10 cuentas de prueba con 10,000 ETH cada una. Guarda una private key para usar como relayer.

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env`:
```bash
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
RPC_URL=http://127.0.0.1:8545
MINIMUM_BALANCE=100000000000000000  # 0.1 ETH
```

### 3. Desplegar contratos

```bash
forge script script/Deploy.s.sol --rpc-url localhost --broadcast
```

El script creará un archivo `deployment-addresses.txt` con las direcciones desplegadas.

### 4. Ejecutar tests

```bash
forge test -vvv
```

Deberías ver:
```
Ran 3 tests for test/DAOVoting.t.sol:DAOVotingTest
[PASS] testCannotVoteTwice() (gas: 183510)
[PASS] testCreateProposal() (gas: 134228)
[PASS] testVote() (gas: 187717)
```

## ⚙️ Configuración del Frontend

### 1. Configurar variables de entorno

```bash
cd web
cp .env.example .env.local
```

Edita `.env.local` con las direcciones de los contratos desplegados:
```bash
NEXT_PUBLIC_DAO_CONTRACT_ADDRESS=0x... # De deployment-addresses.txt
NEXT_PUBLIC_FORWARDER_CONTRACT_ADDRESS=0x... # De deployment-addresses.txt
RPC_URL=http://127.0.0.1:8545
RELAYER_PRIVATE_KEY=0x... # Una de las private keys de Anvil
```

### 2. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📖 Uso

### Conectar Wallet

1. Abre `http://localhost:3000`
2. Haz clic en "Connect Wallet"
3. Conecta MetaMask a tu red local (http://127.0.0.1:8545, Chain ID: 31337)
4. Importa una cuenta de Anvil usando una private key

### Crear una Propuesta

1. Conecta tu wallet
2. Escribe una descripción en el campo "Proposal Description"
3. Haz clic en "Create Proposal"
4. Firma la meta-transacción (¡sin pagar gas!)

**Requisito**: Tu cuenta debe tener al menos el 10% del balance del contrato DAO

### Votar en una Propuesta

1. Encuentra una propuesta activa
2. Haz clic en "Vote For", "Vote Against" o "Abstain"
3. Firma la meta-transacción
4. Tu voto se registrará sin costo de gas

**Requisito**: Tu cuenta debe tener al menos `MINIMUM_BALANCE` (0.1 ETH por defecto)

### Ejecutar Propuestas Aprobadas

**Opción 1: Manual**
```bash
# Después de que termine el período de votación + delay
# Llama a executeProposal desde un script o Foundry
```

**Opción 2: Daemon Automático**
1. Haz clic en "Execute Daemon" en la interfaz
2. El daemon revisará todas las propuestas y ejecutará las que estén listas

## 🧪 Testing

### Smart Contracts

```bash
cd sc

# Ejecutar todos los tests
forge test

# Tests con output detallado
forge test -vvv

# Test específico
forge test --match-test testVote -vvv

# Coverage
forge coverage
```

### Frontend (opcional)

```bash
cd web

# Ejecutar tests (si se implementan)
npm test

# Type checking
npm run type-check
```

## 📊 Diagramas Funcionales

### Flujo de Creación de Propuesta

```
Usuario                 Frontend              Relayer               Blockchain
  |                        |                     |                      |
  |--1. createProposal---->|                     |                      |
  |                        |--2. buildRequest--->|                      |
  |                        |--3. signTypedData-->|                      |
  |<--4. sign request------|                     |                      |
  |                        |--5. POST /api/relay-|                      |
  |                        |                     |--6. execute(req)---->|
  |                        |                     |                      |--7. createProposal-->
  |                        |                     |<--8. tx receipt------|
  |                        |<--9. txHash---------|                      |
  |<--10. confirmation-----|                     |                      |
```

### Flujo de Votación (Meta-Transaction)

```
Votante                Frontend              Relayer               DAOVoting
  |                       |                     |                      |
  |--1. click vote------->|                     |                      |
  |                       |--2. encode vote---->|                      |
  |                       |--3. sign EIP-712--->|                      |
  |<--4. signature--------|                     |                      |
  |                       |--5. relay(sig)----->|                      |
  |                       |                     |--6. forwarder.exec-->|
  |                       |                     |                      |--7. vote()-->
  |                       |                     |<--8. VoteCast event-|
  |                       |<--9. success--------|                      |
  |<--10. alert-----------|                     |                      |
```

### Ciclo de Vida de una Propuesta

```
┌─────────────┐
│   ACTIVE    │ ← Propuesta creada
│  (Voting)   │
└──────┬──────┘
       │ Voting period ends (3 days)
       │ votesFor > votesAgainst
       ▼
┌─────────────┐
│  APPROVED   │ ← Esperando execution delay
│  (Pending)  │
└──────┬──────┘
       │ Execution delay (1 day)
       ▼
┌─────────────┐
│  EXECUTED   │ ← Propuesta ejecutada
└─────────────┘

       │ votesFor <= votesAgainst
       ▼
┌─────────────┐
│  REJECTED   │ ← Propuesta rechazada
└─────────────┘
```

### Arquitectura de Meta-Transacciones (ERC-2771)

```
┌──────────────────────────────────────────────────────────┐
│                      Usuario (Sin ETH)                    │
└────────────┬─────────────────────────────────────────────┘
             │ Firma mensaje EIP-712
             │ (no broadcast)
             ▼
┌──────────────────────────────────────────────────────────┐
│                    Relayer (Con ETH)                      │
│  - Paga gas                                               │
│  - Verifica firma                                         │
│  - Envía transacción                                      │
└────────────┬─────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────┐
│              MinimalForwarder (ERC-2771)                  │
│  - verify(request, signature)                             │
│  - execute(request, signature)                            │
│  - Appends original sender                                │
└────────────┬─────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────┐
│                   DAOVoting Contract                      │
│  - ERC2771Context                                         │
│  - _msgSender() returns original user                     │
│  - createProposal(), vote(), executeProposal()            │
└──────────────────────────────────────────────────────────┘
```

## 🔑 Parámetros Clave

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| `VOTING_DURATION` | 3 días | Tiempo de votación activa |
| `EXECUTION_DELAY` | 1 día | Espera antes de ejecutar |
| `PROPOSAL_THRESHOLD` | 10% | % del balance DAO para crear propuesta |
| `MINIMUM_BALANCE` | 0.1 ETH | Balance mínimo para votar |

## 🛠️ Troubleshooting

### Error: "Insufficient balance to create proposal"
- Necesitas al menos el 10% del balance del contrato DAO
- Fondea el contrato DAO: `cast send <DAO_ADDRESS> --value 1ether`

### Error: "Insufficient balance to vote"
- Tu cuenta necesita al menos 0.1 ETH
- Transfiere ETH desde Anvil

### MetaMask no se conecta
- Verifica que Anvil esté corriendo
- Resetea MetaMask: Settings → Advanced → Clear activity and nonce data

### Transacciones pendientes
- Resetea nonce en MetaMask
- Reinicia Anvil: `anvil --reset`

## 📚 Recursos Adicionales

- [Foundry Book](https://book.getfoundry.sh/)
- [Next.js Documentation](https://nextjs.org/docs)
- [ERC-2771 Standard](https://eips.ethereum.org/EIPS/eip-2771)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [ethers.js v6 Docs](https://docs.ethers.org/v6/)

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 🙏 Agradecimientos

- OpenZeppelin por los contratos base
- Foundry team por el excelente tooling
- Next.js team por el framework
- La comunidad Ethereum

---

**¿Necesitas ayuda?** Abre un issue en GitHub o contacta al equipo de desarrollo.

**¡Feliz votación descentralizada! 🗳️**
