# 🦊 Configuración de MetaMask para DAO Voting Platform

## 📋 Requisitos Previos

- MetaMask instalado en tu navegador
- Proyecto desplegado y ejecutándose (Anvil + Frontend)

## 🔧 Configuración Paso a Paso

### 1. Añadir Red Local de Anvil

1. Abre MetaMask
2. Haz clic en el selector de red (parte superior)
3. Selecciona "Añadir red" → "Añadir una red manualmente"
4. Completa los siguientes datos:

```
Nombre de la red:       Anvil Local
Nueva URL de RPC:       http://localhost:8545
ID de cadena:          31337
Símbolo de moneda:     ETH
URL del explorador:    (dejar vacío)
```

5. Haz clic en "Guardar"
6. Cambia a la red "Anvil Local"

### 2. Importar Cuenta de Prueba con Fondos

Anvil proporciona 10 cuentas precargadas con 10,000 ETH cada una. Aquí están las 3 primeras:

#### Cuenta #0 (Recomendada)
```
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
Address:     0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Balance:     10,000 ETH
```

#### Cuenta #1
```
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
Address:     0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Balance:     10,000 ETH
```

#### Cuenta #2
```
Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
Address:     0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
Balance:     10,000 ETH
```

**Para importar:**

1. En MetaMask, haz clic en el icono de cuenta (arriba a la derecha)
2. Selecciona "Importar cuenta"
3. Pega la Private Key de la Cuenta #0
4. Haz clic en "Importar"
5. Verás tu balance de 10,000 ETH

### 3. Conectar a la Aplicación

1. Abre http://localhost:3000 en tu navegador
2. Asegúrate de estar en la red "Anvil Local"
3. Haz clic en "Connect Wallet"
4. MetaMask abrirá una ventana emergente
5. Selecciona la cuenta importada
6. Haz clic en "Conectar"

¡Listo! Ahora puedes usar la aplicación.

## ✨ Características Disponibles

### Crear Propuestas
1. Completa el formulario "Crear Nueva Propuesta"
2. Ingresa un título descriptivo
3. Añade una descripción detallada
4. Haz clic en "Crear Propuesta"
5. Confirma la transacción en MetaMask (muy bajo gas ~0.001 ETH)

### Votar en Propuestas
1. Espera a que una propuesta esté en estado "Activa"
2. En la lista de propuestas, busca la propuesta activa
3. Elige tu voto:
   - ✅ **A Favor**: Apoyas la propuesta
   - ❌ **En Contra**: Te opones a la propuesta
   - ⚪ **Abstención**: No tomas posición
4. Haz clic en el botón de tu elección
5. Confirma la transacción en MetaMask

### Ver Resultados
- Los votos se actualizan en tiempo real
- Puedes ver el conteo de cada tipo de voto
- El estado de la propuesta cambia automáticamente:
  - **Pendiente**: Esperando inicio
  - **Activa**: Votación en curso
  - **Exitosa**: Aprobada por mayoría
  - **Derrotada**: Rechazada por mayoría
  - **Ejecutada**: Ya implementada

## 🔒 Requisitos para Votar

⚠️ **IMPORTANTE**: Para votar necesitas tener **mínimo 100 ETH** en tu cuenta.

Este requisito está configurado en el contrato para evitar spam. Las cuentas de prueba de Anvil tienen 10,000 ETH, así que no tendrás problemas.

## 🎨 Configuración de Múltiples Cuentas (Opcional)

Para simular múltiples votantes, puedes importar varias cuentas:

1. Importa las cuentas #0, #1 y #2 (ver arriba)
2. Cambia entre cuentas en MetaMask
3. Cada cuenta puede votar una vez por propuesta
4. Puedes crear propuestas desde diferentes cuentas

## ❓ Solución de Problemas

### "MetaMask no se conecta"
- Verifica que estés en la red "Anvil Local"
- Asegúrate de que Anvil esté ejecutándose (`tail -f /tmp/anvil.log`)
- Recarga la página (F5)

### "Transacción fallida"
- Verifica que tengas suficiente ETH para gas
- Asegúrate de que los contratos estén desplegados
- Revisa que la red sea la correcta (Chain ID: 31337)

### "No puedo votar"
- Verifica que tengas al menos 100 ETH
- Asegúrate de que la propuesta esté en estado "Activa"
- Confirma que no hayas votado antes en esta propuesta

### "No veo mis propuestas"
- Haz clic en "🔄 Actualizar Propuestas"
- Verifica la consola del navegador (F12) para errores
- Asegúrate de que Anvil esté generando bloques

## 🔄 Reiniciar el Estado

Si quieres empezar desde cero:

```bash
# Detener Anvil
pkill -9 anvil

# Reiniciar Anvil (genera nueva blockchain)
cd sc
anvil --block-time 2 > /tmp/anvil.log 2>&1 &

# Redesplegar contratos
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast

# Reiniciar frontend
cd ../web
npm run dev
```

**Nota**: Tendrás que actualizar las direcciones de los contratos en MetaMask si cambias algo.

## 📚 Recursos Adicionales

- [Documentación de MetaMask](https://docs.metamask.io/)
- [Anvil (Foundry)](https://book.getfoundry.sh/anvil/)
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Información del despliegue
- [QUICKSTART.md](./QUICKSTART.md) - Guía rápida del proyecto

---

**Última Actualización**: 14 de enero de 2026
