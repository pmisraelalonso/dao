'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import WalletConnect from '@/components/WalletConnect';
import ProposalList from '@/components/ProposalList';
import ProposalHistory from '@/components/ProposalHistory';
import DAOStats from '@/components/DAOStats';
import ConfigCheck from '@/components/ConfigCheck';
import NetworkHelper from '@/components/NetworkHelper';
import CreateProposal from '@/components/CreateProposal';
import TransactionMonitor from '@/components/TransactionMonitor';
import { startDaemon } from '@/lib/daemon';
import { useToast } from '@/components/ToastProvider';

export default function Home() {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [userAddress, setUserAddress] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState(0);
  const { showToast } = useToast();

  useEffect(() => {
    // Start the daemon to monitor proposals
    startDaemon(60000); // Check every 60 seconds
    showToast('🚀 Sistema de monitoreo iniciado', 'info');
  }, []);

  const handleConnect = (prov: ethers.BrowserProvider, sign: ethers.Signer, addr: string) => {
    setProvider(prov);
    setSigner(sign);
    setUserAddress(addr);
    showToast('✅ Wallet conectada exitosamente', 'success');
  };

  const handleSuccess = () => {
    setRefreshKey(prev => prev + 1);
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  const executeDaemon = async () => {
    try {
      showToast('⏳ Ejecutando daemon...', 'info');
      const response = await fetch('/api/daemon', { method: 'POST' });
      const result = await response.json();
      if (result.success) {
        showToast(`✅ Daemon ejecutado! Propuestas: ${result.executed.join(', ') || 'ninguna'}`, 'success');
        handleSuccess();
      } else {
        showToast('❌ ' + (result.message || 'Daemon falló'), 'error');
      }
    } catch (error: any) {
      console.error('Daemon error:', error);
      showToast('❌ Error al ejecutar daemon', 'error');
    }
  };

  return (
    <ConfigCheck>
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-8 bg-white rounded-lg shadow-md p-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              🏛️ DAO Voting Platform
            </h1>
            <p className="text-sm text-gray-600 mt-1">Decentralized Autonomous Organization · Gasless Voting</p>
          </div>
          <div className="flex items-center gap-4">
            {provider && signer && (
              <button
                onClick={executeDaemon}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium shadow-md"
                title="Ejecutar verificación manual de propuestas aprobadas"
              >
                🤖 Ejecutar Daemon
              </button>
            )}
            <WalletConnect onConnect={handleConnect} />
          </div>
        </header>

        {provider && signer ? (
          <>
            {/* Stats Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="lg:col-span-1">
                <DAOStats 
                  key={refreshKey}
                  provider={provider}
                  signer={signer}
                  userAddress={userAddress}
                />
              </div>
              <div className="lg:col-span-2">
                <CreateProposal
                  provider={provider}
                  signer={signer}
                  userAddress={userAddress}
                  onSuccess={handleSuccess}
                />
              </div>
            </div>

            {/* Proposals Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Active Proposals */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <span>🗳️</span>
                    <span>Propuestas Activas</span>
                  </h2>
                  <span className="text-sm px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-medium">
                    En Votación
                  </span>
                </div>
                <ProposalList
                  key={refreshKey}
                  provider={provider}
                  signer={signer}
                  userAddress={userAddress}
                />
              </div>

              {/* Proposal History */}
              <div className="lg:col-span-1 bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <span>📊</span>
                  <span>Historial</span>
                </h2>
                <ProposalHistory key={refreshKey} provider={provider} />
              </div>
            </div>

            {/* Transaction Monitor */}
            <TransactionMonitor provider={provider} />
          </>
        ) : (
          /* Welcome Screen */
          <div className="bg-white rounded-lg shadow-xl p-12 text-center">
            <div className="mb-8">
              <div className="text-8xl mb-6 animate-bounce">🦊</div>
              <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Bienvenido a la Plataforma DAO
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                Conecta tu wallet para crear y votar propuestas de forma descentralizada
              </p>
              
              {/* Requirements Card */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 mb-8 text-left max-w-2xl mx-auto">
                <h3 className="font-bold text-blue-900 mb-4 text-lg flex items-center gap-2">
                  <span>📋</span>
                  <span>Requisitos para usar la DApp:</span>
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <div className="font-semibold text-blue-900 mb-2">🔧 Configuración</div>
                    <ul className="space-y-1 text-sm text-blue-800">
                      <li>• MetaMask instalado</li>
                      <li>• Red: <strong>Anvil Local</strong></li>
                      <li>• Chain ID: <strong>31337</strong></li>
                      <li>• RPC: <code className="bg-blue-100 px-1 rounded">localhost:8545</code></li>
                    </ul>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <div className="font-semibold text-blue-900 mb-2">💰 Balances Mínimos</div>
                    <ul className="space-y-1 text-sm text-blue-800">
                      <li>• Crear propuestas: <strong>10% del DAO</strong></li>
                      <li>• Depositar: <strong>150+ ETH</strong></li>
                      <li>• Votar: <strong>Sin mínimo</strong></li>
                      <li>• Gas fees: <strong>¡Gratis! (Meta-TX)</strong></li>
                    </ul>
                  </div>
                </div>
                
                {/* Test Account */}
                <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-300">
                  <div className="font-bold text-green-900 mb-2 flex items-center gap-2">
                    <span>🔑</span>
                    <span>Cuenta de Prueba (10,000 ETH):</span>
                  </div>
                  <div className="bg-white p-3 rounded border border-green-300 font-mono text-xs break-all text-green-800 mb-2">
                    0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
                  </div>
                  <div className="text-xs text-green-700 flex items-center gap-1">
                    <span>💡</span>
                    <span><strong>Importar en MetaMask:</strong> Menú → Importar Cuenta → Pegar clave privada</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 flex-wrap mb-8">
              <WalletConnect onConnect={handleConnect} />
              <a 
                href="https://metamask.io" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all inline-flex items-center gap-2 font-semibold shadow-lg transform hover:scale-105"
              >
                <span className="text-xl">📥</span>
                <span>Instalar MetaMask</span>
              </a>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                <div className="text-4xl mb-3">⚡</div>
                <h3 className="font-bold text-blue-900 mb-2">Gasless</h3>
                <p className="text-sm text-blue-800">Transacciones sin gas fees usando meta-transacciones EIP-2771</p>
              </div>
              <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                <div className="text-4xl mb-3">🔐</div>
                <h3 className="font-bold text-purple-900 mb-2">Seguro</h3>
                <p className="text-sm text-purple-800">Smart contracts auditados y verificados en blockchain</p>
              </div>
              <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                <div className="text-4xl mb-3">🤖</div>
                <h3 className="font-bold text-green-900 mb-2">Automático</h3>
                <p className="text-sm text-green-800">Ejecución automática de propuestas aprobadas</p>
              </div>
            </div>

            <div className="mt-8 text-sm text-gray-500">
              <p>¿Necesitas ayuda? Consulta la <a href="/METAMASK-SETUP.md" className="text-blue-600 hover:underline font-medium">guía de configuración</a></p>
            </div>
          </div>
        )}
      </div>
      <NetworkHelper />
    </div>
    </ConfigCheck>
  );
}
