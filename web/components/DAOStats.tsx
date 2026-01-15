'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getDAOBalance, getUserBalance as getUserBalanceHelper, getProposalCount as getProposalCountHelper, depositDirect } from '@/lib/daoHelpers';

interface DAOStatsProps {
  provider?: ethers.BrowserProvider;
  signer?: ethers.Signer;
  userAddress?: string;
}

export default function DAOStats({ provider, signer, userAddress }: DAOStatsProps = {}) {
  const [balance, setBalance] = useState('0');
  const [userBalance, setUserBalance] = useState('0');
  const [proposalCount, setProposalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [depositing, setDepositing] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, signer, userAddress]);

  const loadStats = async () => {
    try {
      if (!provider) {
        setLoading(false);
        return;
      }

      const bal = await getDAOBalance(provider);
      const count = await getProposalCountHelper(provider);

      setBalance(ethers.formatEther(bal));
      setProposalCount(Number(count));

      // Get user's balance in the DAO
      if (userAddress) {
        try {
          const userBal = await getUserBalanceHelper(provider, userAddress);
          setUserBalance(ethers.formatEther(userBal));
        } catch (err: unknown) {
          console.log('Failed to load user balance:', err);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading stats:', error);
      setLoading(false);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!signer) {
      alert('Please connect your wallet first');
      return;
    }

    setDepositing(true);

    try {
      const amountWei = ethers.parseEther(depositAmount);
      await depositDirect(signer, amountWei);

      alert('Deposit successful!');
      setDepositAmount('');
      await loadStats();
    } catch (err: unknown) {
      console.error('Error depositing:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to deposit';
      alert(errorMessage);
    } finally {
      setDepositing(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">DAO Treasury</h2>
        <div className="text-center py-4 text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4">DAO Treasury</h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600 mb-1">Treasury Balance</div>
          <div className="text-2xl font-bold text-blue-600">{parseFloat(balance).toFixed(4)} ETH</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600 mb-1">Total Proposals</div>
          <div className="text-2xl font-bold text-green-600">{proposalCount}</div>
        </div>
      </div>

      {userAddress && (
        <div className="bg-purple-50 p-4 rounded-lg mb-6">
          <div className="text-sm text-gray-600 mb-1">Your Balance in DAO</div>
          <div className="text-xl font-bold text-purple-600">{parseFloat(userBalance).toFixed(4)} ETH</div>
          <div className="text-xs text-gray-500 mt-1">
            {parseFloat(balance) > 0
              ? `${((parseFloat(userBalance) / parseFloat(balance)) * 100).toFixed(2)}% of total`
              : '0% of total'}
          </div>
        </div>
      )}

      <form onSubmit={handleDeposit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">
            Deposit ETH to DAO
          </label>
          <input
            type="number"
            step="0.001"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            placeholder="0.0"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          disabled={depositing}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {depositing ? 'Depositing...' : 'Deposit to DAO'}
        </button>
        <p className="text-xs text-gray-600">
          Depositing ETH allows you to participate in voting (requires minimum balance)
        </p>
      </form>
    </div>
  );
}
