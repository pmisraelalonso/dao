'use client';

import { useState } from 'react';

export default function NetworkHelper() {
  const [showHelp, setShowHelp] = useState(false);

  const addNetwork = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('MetaMask not detected! Please install MetaMask first.');
      return;
    }

    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: '0x7A69', // 31337 in hex
          chainName: 'Anvil Local',
          rpcUrls: ['http://localhost:8545'],
          nativeCurrency: {
            name: 'Ethereum',
            symbol: 'ETH',
            decimals: 18
          }
        }]
      });
      alert('✅ Anvil Local network added! Please switch to this network in MetaMask.');
    } catch (error: any) {
      if (error.code === 4902) {
        alert('Please add the network manually in MetaMask settings.');
      } else {
        console.error('Error adding network:', error);
        alert(`Error: ${error.message}`);
      }
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {showHelp && (
        <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-6 mb-4 max-w-md">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-lg text-gray-800">🆘 Connection Help</h3>
            <button 
              onClick={() => setShowHelp(false)}
              className="text-gray-500 hover:text-gray-700 font-bold text-xl"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-4 text-sm">
            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <p className="font-semibold text-blue-900 mb-2">1️⃣ Install MetaMask</p>
              <p className="text-blue-800 mb-2">Download from <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" className="underline">metamask.io</a></p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded p-3">
              <p className="font-semibold text-green-900 mb-2">2️⃣ Add Anvil Network</p>
              <button
                onClick={addNetwork}
                className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium"
              >
                Add Network Automatically
              </button>
              <p className="text-green-800 mt-2 text-xs">Or add manually:</p>
              <ul className="text-xs text-green-700 mt-1 space-y-1">
                <li>• RPC: <code className="bg-white px-1 rounded">http://localhost:8545</code></li>
                <li>• Chain ID: <code className="bg-white px-1 rounded">31337</code></li>
                <li>• Currency: <code className="bg-white px-1 rounded">ETH</code></li>
              </ul>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded p-3">
              <p className="font-semibold text-purple-900 mb-2">3️⃣ Import Test Account</p>
              <p className="text-purple-800 text-xs mb-1">Private Key:</p>
              <input
                type="text"
                readOnly
                value="0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
                className="w-full px-2 py-1 text-xs bg-white border border-purple-300 rounded font-mono"
                onClick={(e) => {
                  e.currentTarget.select();
                  navigator.clipboard.writeText(e.currentTarget.value);
                  alert('Copied to clipboard!');
                }}
              />
              <p className="text-purple-700 text-xs mt-2">
                Click to copy, then import in MetaMask
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
              <p className="font-semibold text-yellow-900 mb-2">⚠️ Common Issues</p>
              <ul className="text-yellow-800 text-xs space-y-1">
                <li>• Make sure Anvil is running on port 8545</li>
                <li>• Check you're on the correct network</li>
                <li>• Refresh the page after connecting</li>
                <li>• Account needs 100+ ETH to vote</li>
              </ul>
            </div>

            <div className="text-xs text-gray-500 text-center pt-2 border-t">
              Need more help? Check <a href="/METAMASK-SETUP.md" className="text-blue-600 hover:underline">METAMASK-SETUP.md</a>
            </div>
          </div>
        </div>
      )}
      
      <button
        onClick={() => setShowHelp(!showHelp)}
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-all transform hover:scale-105"
        title="Connection Help"
      >
        {showHelp ? '✖ Close' : '❓ Help'}
      </button>
    </div>
  );
}
