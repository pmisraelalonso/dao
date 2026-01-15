'use client';

import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

interface Transaction {
  hash: string;
  description: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: number;
}

export default function TransactionMonitor({ provider }: { provider: ethers.BrowserProvider | null }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const addTransaction = useCallback((hash: string, description: string) => {
    const newTx: Transaction = {
      hash,
      description,
      status: 'pending',
      timestamp: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    
    // Monitor transaction
    if (provider) {
      provider.waitForTransaction(hash).then((receipt) => {
        setTransactions((prev) =>
          prev.map((tx) =>
            tx.hash === hash
              ? { ...tx, status: receipt?.status === 1 ? 'confirmed' : 'failed' }
              : tx
          )
        );
      });
    }
  }, [provider]);

  // Expose addTransaction globally for other components to use
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__addTransaction = addTransaction;
  }, [addTransaction]);

  const pendingCount = transactions.filter((tx) => tx.status === 'pending').length;

  if (transactions.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-indigo-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 hover:bg-indigo-700 transition"
      >
        <span className="text-xl">⏳</span>
        <span className="font-medium">
          {pendingCount > 0 ? `${pendingCount} Pendiente${pendingCount > 1 ? 's' : ''}` : 'Transacciones'}
        </span>
        <span className="text-xs">{isExpanded ? '▼' : '▲'}</span>
      </button>

      {isExpanded && (
        <div className="mt-2 bg-white rounded-lg shadow-xl max-w-md w-96 max-h-96 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-bold text-gray-800">Historial de Transacciones</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {transactions.map((tx) => (
              <div key={tx.hash} className="p-4 hover:bg-gray-50">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">
                    {tx.status === 'pending' && '⏳'}
                    {tx.status === 'confirmed' && '✅'}
                    {tx.status === 'failed' && '❌'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {tx.description}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <a
                    href={`https://etherscan.io/tx/${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-700 text-xs"
                  >
                    Ver →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
