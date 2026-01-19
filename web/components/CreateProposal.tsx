'use client';

import { useState } from 'react';
import { ethers } from 'ethers';
import { depositDirect, createProposalDirect } from '@/lib/daoHelpers';
import { getDAOContract, getForwarderContract } from '@/lib/contracts';
import { buildRequest, signMetaTxRequest, relayMetaTx } from '@/lib/metatx';

interface CreateProposalProps {
  provider: ethers.BrowserProvider;
  signer: ethers.Signer;
  userAddress: string;
  onSuccess: () => void;
}

export default function CreateProposal({ signer, onSuccess }: CreateProposalProps) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('3');
  const [description, setDescription] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [creating, setCreating] = useState(false);
  const [depositing, setDepositing] = useState(false);
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [useGasless, setUseGasless] = useState(false);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      alert('❌ Por favor ingresa una cantidad válida para depositar');
      return;
    }

    setDepositing(true);
    try {
      const amountInWei = ethers.parseEther(depositAmount);
      const tx = await depositDirect(signer, amountInWei);
      alert(`✅ Depósito exitoso!\n\nTx Hash: ${tx.hash}\n\nAhora puedes crear propuestas.`);
      setDepositAmount('');
      setShowDepositForm(false);
      onSuccess();
    } catch (error: unknown) {
      console.error('Deposit failed:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`❌ Error al depositar:\n\n${errorMessage}`);
    } finally {
      setDepositing(false);
    }
  };

  const handleCreateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!ethers.isAddress(recipient)) {
      alert('❌ Dirección del destinatario inválida');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      alert('❌ Por favor ingresa una cantidad válida');
      return;
    }

    if (!description || description.trim().length < 10) {
      alert('❌ La descripción debe tener al menos 10 caracteres');
      return;
    }

    setCreating(true);
    try {
      const durationDays = parseInt(duration);
      const amountInWei = ethers.parseEther(amount);
      
      if (useGasless) {
        // Use gasless transaction via relayer
        const userAddress = await signer.getAddress();
        const daoContract = getDAOContract(signer);
        const forwarderContract = getForwarderContract(signer);
        
        // Encode the function call
        const data = daoContract.interface.encodeFunctionData('createProposal', [
          recipient,
          amountInWei,
          durationDays,
          description
        ]);
        
        // Build and sign the meta-transaction
        const request = await buildRequest(
          forwarderContract,
          userAddress,
          await daoContract.getAddress(),
          data
        );
        
        const { signature } = await signMetaTxRequest(signer, forwarderContract, request);
        
        // Send to relayer
        const result = await relayMetaTx(signature, request);
        
        alert(`✅ Propuesta creada exitosamente (sin gas)!\n\nTx Hash: ${result.txHash}\n\nLos miembros del DAO pueden votar ahora.`);
      } else {
        // Use direct transaction (user pays gas)
        const tx = await createProposalDirect(
          signer,
          recipient,
          amountInWei,
          durationDays,
          description
        );
        
        alert(`✅ Propuesta creada exitosamente!\n\nTx Hash: ${tx.hash}\n\nLos miembros del DAO pueden votar ahora.`);
      }
      
      // Reset form
      setRecipient('');
      setAmount('');
      setDuration('3');
      setDescription('');
      
      onSuccess();
    } catch (error: unknown) {
      console.error('Failed to create proposal:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes('Insufficient balance')) {
        alert(`❌ Balance insuficiente en el DAO\n\nNecesitas depositar más ETH al DAO antes de crear propuestas.\n\nError: ${errorMessage}`);
        setShowDepositForm(true);
      } else {
        alert(`❌ Error al crear propuesta:\n\n${errorMessage}`);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">📝 Crear Nueva Propuesta</h2>
        <button
          onClick={() => setShowDepositForm(!showDepositForm)}
          className="text-sm px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
        >
          {showDepositForm ? '📊 Volver a Propuesta' : '💰 Depositar Fondos'}
        </button>
      </div>

      {showDepositForm ? (
        <form onSubmit={handleDeposit} className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-yellow-800">
              💡 <strong>Deposita ETH al DAO</strong> para poder crear propuestas y votar.
              <br />
              Se requiere al menos el 10% del balance total del DAO para crear propuestas.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad a Depositar (ETH)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="Ejemplo: 150"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Recomendado: 150 ETH o más para tener suficiente balance
            </p>
          </div>

          <button
            type="submit"
            disabled={depositing}
            className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 transition shadow-md"
          >
            {depositing ? '⏳ Depositando...' : '💰 Depositar al DAO'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleCreateProposal} className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800">
              ℹ️ Las propuestas requieren el 10% del balance total del DAO para ser creadas.
              Los fondos se distribuirán desde el tesoro del DAO si la propuesta es aprobada.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Destinatario (Dirección)
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Dirección Ethereum que recibirá los fondos si la propuesta es aprobada
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad (ETH)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ejemplo: 10"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Cantidad de ETH que se transferirá del tesoro del DAO
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duración de Votación (días)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="1">1 día</option>
              <option value="3">3 días</option>
              <option value="7">7 días</option>
              <option value="14">14 días</option>
              <option value="30">30 días</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción de la Propuesta
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe la propuesta en detalle... (mínimo 10 caracteres)"
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              {description.length}/500 caracteres
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-purple-50 border border-purple-200 rounded-lg p-4">
            <input
              type="checkbox"
              id="useGasless"
              checked={useGasless}
              onChange={(e) => setUseGasless(e.target.checked)}
              className="w-5 h-5 text-purple-600 bg-white border-gray-300 rounded focus:ring-purple-500 focus:ring-2 cursor-pointer"
            />
            <label htmlFor="useGasless" className="flex-1 cursor-pointer">
              <span className="text-sm font-medium text-gray-900">
                ⚡ Use gasless transaction (relayer pays gas)
              </span>
              <p className="text-xs text-gray-600 mt-1">
                Activa esta opción para crear la propuesta sin pagar gas. El relayer procesará la transacción por ti.
              </p>
            </label>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition shadow-md"
          >
            {creating ? '⏳ Creando Propuesta...' : '🚀 Crear Propuesta'}
          </button>
        </form>
      )}

      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">📋 Proceso:</h3>
        <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside">
          <li>Deposita fondos al DAO (si aún no lo has hecho)</li>
          <li>Completa el formulario con los detalles de la propuesta</li>
          <li>La transacción será enviada (sin gas fees gracias a meta-transacciones)</li>
          <li>Los miembros del DAO votarán durante el período establecido</li>
          <li>Si es aprobada, se ejecutará automáticamente después de 1 día</li>
        </ol>
      </div>
    </div>
  );
}
