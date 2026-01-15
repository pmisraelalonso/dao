'use client';

import { DAO_ADDRESS, FORWARDER_ADDRESS } from '@/lib/contracts';

export default function ConfigCheck({ children }: { children: React.ReactNode }) {
  const isConfigured = DAO_ADDRESS && FORWARDER_ADDRESS;

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Configuration Required
            </h1>
            <p className="text-gray-600">
              The smart contracts have not been deployed or configured yet.
            </p>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <strong>Missing Configuration:</strong>
                </p>
                <ul className="list-disc list-inside text-sm text-yellow-700 mt-2">
                  {!DAO_ADDRESS && (
                    <li>NEXT_PUBLIC_DAO_CONTRACT_ADDRESS</li>
                  )}
                  {!FORWARDER_ADDRESS && (
                    <li>NEXT_PUBLIC_FORWARDER_CONTRACT_ADDRESS</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-3">Quick Start:</h2>
              <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                <div className="mb-4">
                  <div className="text-green-400"># Terminal 1: Start Anvil</div>
                  <div>anvil</div>
                </div>
                <div>
                  <div className="text-green-400"># Terminal 2: Deploy contracts</div>
                  <div>cd sc && forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast</div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">
                📖 Instructions
              </h3>
              <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
                <li>Start Anvil local blockchain</li>
                <li>Deploy contracts using Foundry</li>
                <li>Contracts will auto-generate <code>web/.env.local</code></li>
                <li>Refresh this page</li>
              </ol>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <div className="text-gray-500">Current Status:</div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={DAO_ADDRESS ? 'text-green-600' : 'text-red-600'}>
                    {DAO_ADDRESS ? '✓' : '✗'}
                  </span>
                  <span className="text-gray-600">DAO Contract</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={FORWARDER_ADDRESS ? 'text-green-600' : 'text-red-600'}>
                    {FORWARDER_ADDRESS ? '✓' : '✗'}
                  </span>
                  <span className="text-gray-600">Forwarder Contract</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
