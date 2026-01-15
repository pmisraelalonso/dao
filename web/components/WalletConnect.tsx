'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface WalletConnectProps {
  onConnect: (provider: ethers.BrowserProvider, signer: ethers.Signer, address: string) => void;
}

export default function WalletConnect({ onConnect }: WalletConnectProps) {
  const [address, setAddress] = useState<string>('');
  const [balance, setBalance] = useState<string>('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [chainId, setChainId] = useState<number>(0);
  const [wrongNetwork, setWrongNetwork] = useState(false);

  const EXPECTED_CHAIN_ID = 31337; // Anvil local

  useEffect(() => {
    setMounted(true);
    
    // Auto-connect si ya hay una cuenta conectada
    const checkConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            await connectWallet();
          }
        } catch (error) {
          console.log('No previous connection found');
        }
      }
    };
    
    checkConnection();

    // Event listeners para cambios de cuenta
    if (typeof window.ethereum !== 'undefined') {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          window.location.reload();
        } else {
          window.location.reload();
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged as (...args: unknown[]) => void);
        window.ethereum.on('chainChanged', handleChainChanged);
      }

      return () => {
        if (window.ethereum?.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged as (...args: unknown[]) => void);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, []);

  const connectWallet = async () => {
    if (typeof window === 'undefined') {
      return;
    }

    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask! Visit https://metamask.io to download.');
      window.open('https://metamask.io', '_blank');
      return;
    }

    setIsConnecting(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();
      
      // Get balance with retry logic to avoid RPC rate limiting
      let userBalance: bigint = 0n;
      let retries = 3;
      while (retries > 0) {
        try {
          userBalance = await provider.getBalance(userAddress);
          break;
        } catch (balanceError: any) {
          retries--;
          if (retries === 0) {
            console.warn('Could not fetch balance, using default', balanceError);
            userBalance = BigInt(0);
          } else {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
      }
      
      const network = await provider.getNetwork();
      const currentChainId = network.chainId ? Number(network.chainId) : 0;
      
      setAddress(userAddress);
      setBalance(ethers.formatEther(userBalance));
      setChainId(currentChainId);
      setWrongNetwork(currentChainId !== EXPECTED_CHAIN_ID);
      
      if (currentChainId !== EXPECTED_CHAIN_ID) {
        alert(`⚠️ Wrong network!\n\nYou are connected to Chain ID: ${currentChainId}\nPlease switch to Anvil Local (Chain ID: ${EXPECTED_CHAIN_ID})\n\nNetwork Details:\n- RPC URL: http://localhost:8545\n- Chain ID: ${EXPECTED_CHAIN_ID}\n- Currency: ETH`);
      } else {
        onConnect(provider, signer, userAddress);
      }
      
      console.log('Wallet connected:', userAddress, 'Chain:', currentChainId);
    } catch (error: any) {
      console.error('Failed to connect wallet:', error);
      
      if (error.code === 4001) {
        alert('Please approve the connection request in MetaMask');
      } else if (error.code === -32002) {
        alert('Please check MetaMask - there is a pending connection request');
      } else {
        alert(`Failed to connect wallet: ${error.message || 'Unknown error'}`);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  // No renderizar hasta que el componente esté montado (para evitar hydration issues)
  if (!mounted) {
    return (
      <button disabled className="px-6 py-3 bg-gray-400 text-white rounded-lg">
        Loading...
      </button>
    );
  }

  if (!address) {
    return (
      <button 
        onClick={connectWallet} 
        disabled={isConnecting} 
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-semibold"
      >
        {isConnecting ? '🔄 Connecting...' : '🔐 Connect Wallet'}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {wrongNetwork && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded-lg text-sm font-medium">
          ⚠️ Wrong Network (Chain: {chainId})
        </div>
      )}
      <div className={`flex items-center gap-4 px-4 py-2 rounded-lg ${wrongNetwork ? 'bg-red-50 border border-red-300' : 'bg-green-50 border border-green-300'}`}>
        <div className="text-sm">
          <div className="font-semibold text-gray-800">{address.slice(0, 6)}...{address.slice(-4)}</div>
          <div className="text-gray-600">{parseFloat(balance).toFixed(4)} ETH</div>
          {!wrongNetwork && (
            <div className="text-xs text-green-600 font-medium">✓ Anvil Local</div>
          )}
        </div>
      </div>
    </div>
  );
}
