# 🗳️ DAO Voting Platform

Una plataforma de votación descentralizada completamente funcional con meta-transacciones (gasless voting) construida con Solidity, Foundry, Next.js 14 y ethers.js v6.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Solidity](https://img.shields.io/badge/Solidity-0.8.24-orange.svg)
![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Características Principales

- 🔐 **Meta-Transacciones (ERC-2771)**: Votación sin costo de gas para usuarios
- 🏛️ **Gobernanza Democrática**: Sistema completo de propuestas y votación
- ⏱️ **Timelock Integration**: Períodos de votación y ejecución configurables
- 🤖 **Daemon Automático**: Ejecución automática de propuestas aprobadas
- 💅 **UI Moderna**: Interfaz responsive con Tailwind CSS
- 🔒 **Type-Safe**: TypeScript en todo el stack
- ✅ **Test Coverage**: Suite completa de tests unitarios

## 📁 Estructura del Proyecto

```
dao-voting-platform/
├── sc/                          # Smart Contracts (Foundry)
│   ├── src/
│   │   ├── DAOVoting.sol       # Contrato principal DAO
│   │   └── MinimalForwarder.sol # ERC-2771 Forwarder
│   ├── test/                   # Tests unitarios
│   ├── script/                 # Scripts de deployment
│   └── foundry.toml            # Configuración Foundry
├── web/                         # Frontend (Next.js 14)
│   ├── app/                    # App Router
│   │   ├── api/                # API Routes
│   │   └── page.tsx            # Página principal
│   ├── components/             # Componentes React
│   ├── lib/                    # Utilidades y contratos
│   └── types/                  # Tipos TypeScript
├── QUICKSTART.md               # Guía de inicio rápido
└── README.md                   # Este archivo
```

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js >= 18.0.0
- Foundry (forge, anvil, cast)
- MetaMask u otra wallet compatible
- Git

### Instalación en 3 Pasos

1. **Instalar dependencias**
   ```bash
   # Smart contracts
   cd sc && forge install
   
   # Frontend
   cd ../web && npm install
   ```

2. **Iniciar red local y desplegar contratos**
   ```bash
   # Terminal 1: Iniciar Anvil
   cd sc && anvil
   
   # Terminal 2: Desplegar
   cd sc
   cp .env.example .env
   forge script script/Deploy.s.sol --rpc-url localhost --broadcast
   ```

3. **Configurar y ejecutar frontend**
   ```bash
   cd web
   cp .env.example .env.local
   # Editar .env.local con las direcciones desplegadas
   npm run dev
   ```

Abrir `http://localhost:3000` 🎉

## 📖 Documentación Completa

Para una guía detallada con diagramas funcionales, troubleshooting y ejemplos de uso, consulta [QUICKSTART.md](./QUICKSTART.md).

## 🧪 Testing

### Smart Contracts
```bash
cd sc
forge test -vvv
```

### Frontend Type Checking
```bash
cd web
npm run type-check
```

## 🏗️ Arquitectura Técnica

### Smart Contracts

- **DAOVoting.sol**: Contrato principal con lógica de gobernanza
  - Creación de propuestas
  - Sistema de votación (FOR/AGAINST/ABSTAIN)
  - Ejecución con timelock
  - Compatible con ERC-2771

- **MinimalForwarder.sol**: Forwarder para meta-transacciones
  - Implementación EIP-712
  - Gestión de nonces
  - Verificación de firmas

### Frontend Stack

- **Next.js 14**: App Router con Server Components
- **ethers.js v6**: Interacción con blockchain
- **Tailwind CSS**: Estilos modernos y responsive
- **TypeScript**: Type safety completo

### Meta-Transacciones Flow

```
Usuario → Firma (sin gas) → Relayer (paga gas) → Forwarder → DAO Contract
```

## 🔐 Seguridad

- ✅ Uso de contratos OpenZeppelin auditados
- ✅ Verificación de balances mínimos
- ✅ Protection contra doble votación
- ✅ Timelock en ejecuciones
- ✅ Verificación de firmas EIP-712

## 📊 Parámetros de Gobernanza

| Parámetro | Valor | Modificable |
|-----------|-------|-------------|
| Duración de Votación | 3 días | ❌ |
| Delay de Ejecución | 1 día | ❌ |
| Threshold de Propuesta | 10% del balance DAO | ❌ |
| Balance Mínimo para Votar | 0.1 ETH | ✅ (constructor) |

## 🛠️ Scripts Útiles

```bash
# Compilar contratos
forge build

# Ejecutar tests con coverage
forge coverage

# Formatear código Solidity
forge fmt

# Verificar contrato en Etherscan
forge verify-contract <ADDRESS> DAOVoting --etherscan-api-key <KEY>

# Limpiar cache
forge clean

# Frontend - Lint
npm run lint

# Frontend - Build
npm run build
```

## 🐛 Troubleshooting Común

### Smart Contracts
- **Error de importación**: Ejecuta `forge install` y `forge remappings > remappings.txt`
- **Gas insuficiente**: Asegúrate de que Anvil esté corriendo

### Frontend
- **Window.ethereum undefined**: Instala MetaMask
- **Errores de conexión**: Verifica que Anvil esté en `http://127.0.0.1:8545`
- **Errores de firma**: Resetea nonce en MetaMask

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add: AmazingFeature'`)
4. Push a la branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Guías de Estilo
- Solidity: Seguir [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- TypeScript: ESLint + Prettier (ya configurados)

## 📝 Roadmap

- [ ] Implementar votación cuadrática
- [ ] Añadir delegación de votos
- [ ] Integrar IPFS para metadata
- [ ] Soporte multi-chain
- [ ] Dashboard de analytics
- [ ] Tests E2E con Playwright

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 Agradecimientos

- [OpenZeppelin](https://openzeppelin.com/) - Contratos seguros
- [Foundry](https://getfoundry.sh/) - Tooling excepcional
- [Next.js](https://nextjs.org/) - Framework React
- [ethers.js](https://ethers.org/) - Biblioteca Ethereum

## 📞 Contacto

¿Preguntas o sugerencias? 
- Abre un [Issue](https://github.com/tu-usuario/dao-voting-platform/issues)
- Email: tu-email@ejemplo.com

---

**Construido con ❤️ para la comunidad Web3**

⭐ Si te gusta este proyecto, ¡no olvides darle una estrella!
