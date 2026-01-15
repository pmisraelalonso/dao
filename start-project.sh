#!/bin/bash

echo "🚀 Starting DAO Voting Platform"
echo "================================"
echo ""

# Load NVM if available
export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
    echo "📦 Loading NVM..."
    \. "$NVM_DIR/nvm.sh"
    nvm use 20 > /dev/null 2>&1 || nvm use default > /dev/null 2>&1
    echo "✅ Using Node.js $(node --version)"
else
    echo "⚠️  NVM not found, using system Node.js $(node --version)"
fi
echo ""

# Check if Anvil is running
echo "🔍 Checking Anvil blockchain..."
if ! curl -s -X POST http://localhost:8545 -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' > /dev/null 2>&1; then
    echo "❌ Anvil is not running!"
    echo ""
    echo "Starting Anvil blockchain..."
    cd sc
    pkill -9 anvil 2>/dev/null
    sleep 1
    anvil --block-time 2 > /tmp/anvil.log 2>&1 &
    sleep 3
    cd ..
    echo "✅ Anvil started on http://localhost:8545"
else
    echo "✅ Anvil is running"
fi
echo ""

# Check contract deployment
echo "🔍 Checking contract deployment..."
if [ ! -f "sc/deployment-addresses.txt" ]; then
    echo "❌ Contracts not deployed!"
    echo ""
    echo "Deploying contracts..."
    cd sc
    forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
    cd ..
    echo "✅ Contracts deployed"
else
    echo "✅ Contracts are deployed:"
    cat sc/deployment-addresses.txt
fi
echo ""

# Start Next.js frontend
cd web
echo "🌐 Starting Next.js frontend..."
echo "   - Local:   http://localhost:3000"
echo "   - Network: http://$(hostname -I | awk '{print $1}'):3000"
echo ""
echo "Press Ctrl+C to stop the server"
echo "================================"
echo ""

# Start the server
npm run dev

