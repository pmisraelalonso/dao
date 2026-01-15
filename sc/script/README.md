# Scripts de Deployment y Utilidades

Este directorio contiene scripts de Foundry para deployment, verificación y gestión del proyecto DAO Voting Platform.

## 📜 Scripts Disponibles

### Deploy.s.sol
Script principal de deployment que despliega los contratos en la red configurada.

**Características:**
- ✅ Despliega MinimalForwarder (ERC-2771)
- ✅ Despliega DAOVoting con configuración
- ✅ Fondea el contrato DAO con 1 ETH
- ✅ Genera archivo de direcciones para smart contracts
- ✅ Crea automáticamente `.env.local` para el frontend
- ✅ Validación de parámetros
- ✅ Output detallado con resumen

**Uso:**
```bash
# Asegúrate de tener .env configurado
cp .env.example .env

# Despliega en red local
forge script script/Deploy.s.sol --rpc-url localhost --broadcast

# O usando Makefile
make deploy
```

**Variables de Entorno Requeridas:**
- `PRIVATE_KEY`: Private key del deployer
- `MINIMUM_BALANCE`: Balance mínimo requerido para votar (en wei)
- `RPC_URL`: URL del nodo RPC

**Output:**
- `deployment-addresses.txt`: Direcciones de contratos desplegados
- `../web/.env.local`: Archivo de configuración para el frontend

### Verify.s.sol
Script de verificación que consulta el estado de los contratos desplegados.

**Características:**
- ✅ Verifica deployment de contratos
- ✅ Muestra información de configuración
- ✅ Consulta estado actual (balance, proposals, etc.)
- ✅ Útil para debugging y auditoría

**Uso:**
```bash
# Primero asegúrate de tener las direcciones en .env
# Luego ejecuta:
forge script script/Verify.s.sol --rpc-url localhost

# O usando Makefile
make verify
```

**Variables de Entorno Requeridas:**
- `FORWARDER_ADDRESS`: Dirección del MinimalForwarder
- `DAO_ADDRESS`: Dirección del DAOVoting
- `RPC_URL`: URL del nodo RPC

## 🚀 Flujo de Trabajo Recomendado

### 1. Setup Inicial
```bash
# Instalar dependencias
make install

# Copiar archivo de configuración
cp .env.example .env

# Editar .env con tus valores
nano .env
```

### 2. Iniciar Red Local
```bash
# Terminal 1: Iniciar Anvil
make anvil
# O
anvil
```

### 3. Desplegar Contratos
```bash
# Terminal 2: Deployment
make deploy
```

El script automáticamente:
1. Despliega MinimalForwarder
2. Despliega DAOVoting
3. Fondea el DAO con 1 ETH
4. Guarda direcciones en `deployment-addresses.txt`
5. Crea `../web/.env.local` con configuración para frontend

### 4. Verificar Deployment
```bash
make verify
```

### 5. Iniciar Frontend
```bash
cd ../web
npm run dev
```

## 📊 Ejemplos de Output

### Deploy.s.sol
```
=== DAO Voting Platform Deployment ===
Deployer: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Minimum Balance: 100000000000000000

Deploying MinimalForwarder...
MinimalForwarder deployed at: 0x5FbDB2315678afecb367f032d93F642f64180aa3

Deploying DAOVoting...
DAOVoting deployed at: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

Funding DAO with 1 ETH...
DAO funded successfully
DAO Balance: 1000000000000000000

=== Saving Deployment Information ===
Smart contract addresses saved to: deployment-addresses.txt
Frontend .env.local created at: ../web/.env.local

=== Deployment Summary ===
MinimalForwarder: 0x5FbDB2315678afecb367f032d93F642f64180aa3
DAOVoting: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
DAO Balance: 1 ETH
Minimum Balance to Vote: 100000000000000000

Next steps:
1. cd ../web
2. npm run dev
3. Open http://localhost:3000
```

### Verify.s.sol
```
=== Contract Verification ===

MinimalForwarder at: 0x5FbDB2315678afecb367f032d93F642f64180aa3
  Code size: 3423 bytes
  Nonce for 0x0: 0
  Status: Deployed [OK]

DAOVoting at: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
  Code size: 6473 bytes
  Balance: 1 ETH
  Proposal Count: 0
  Minimum Balance: 100000000000000000
  Voting Duration: 3 days
  Execution Delay: 1 days
  Proposal Threshold: 10 %
  Status: Deployed [OK]

=== Verification Complete ===
```

## 🛠️ Comandos Makefile

```bash
make help              # Mostrar todos los comandos disponibles
make install           # Instalar dependencias
make test              # Ejecutar tests
make build             # Compilar contratos
make deploy            # Desplegar en red local
make deploy-dry        # Simular deployment sin broadcast
make verify            # Verificar contratos desplegados
make clean             # Limpiar archivos generados
make anvil             # Iniciar Anvil
make full-deploy       # Limpia, compila, despliega y verifica
```

## 🔧 Troubleshooting

### Error: "PRIVATE_KEY not found"
**Solución:** Asegúrate de tener un archivo `.env` con `PRIVATE_KEY` definido.

### Error: "RPC URL not responding"
**Solución:** Verifica que Anvil esté corriendo en `http://127.0.0.1:8545`.

### Error: "Insufficient balance"
**Solución:** La cuenta deployer necesita suficiente ETH. Con Anvil, las cuentas vienen pre-fondeadas.

### Warning: "unsafe-cheatcode"
**Nota:** Esto es normal. Los warnings de `vm.writeFile` son esperados y seguros en contexto de scripts.

## 📚 Referencias

- [Foundry Book - Scripts](https://book.getfoundry.sh/tutorials/solidity-scripting)
- [Foundry Cheatcodes](https://book.getfoundry.sh/cheatcodes/)
- [ERC-2771 Standard](https://eips.ethereum.org/EIPS/eip-2771)

## 📝 Notas

- Los scripts usan `vm.startBroadcast()` para enviar transacciones reales
- Los archivos generados (`deployment-addresses.txt`, `.env.local`) son ignorados por Git
- Se recomienda usar diferentes private keys para diferentes redes (testnet/mainnet)
- Para mainnet, considera usar un hardware wallet o servicio seguro de key management

---

**Última actualización:** 14 de Enero de 2026
