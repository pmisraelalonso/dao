'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { DAO_ABI, DAO_ADDRESS, FORWARDER_ADDRESS, FORWARDER_ABI, VoteType } from '@/lib/contracts';
import { buildRequest, signMetaTxRequest, relayMetaTx } from '@/lib/metatx';
import { voteDirect } from '@/lib/daoHelpers';

enum ProposalStatus {
  ACTIVE = 0,
  APPROVED = 1,
  REJECTED = 2,
  EXECUTED = 3
}

interface Proposal {
  id: number;
  recipient: string;
  amount: bigint;
  description: string;
  votesFor: bigint;
  votesAgainst: bigint;
  votesAbstain: bigint;
  deadline: bigint;
  executionDelay: bigint;
  status: ProposalStatus;
  executed: boolean;
}

interface ProposalListProps {
  provider: ethers.BrowserProvider;
  signer: ethers.Signer;
  userAddress: string;
}

export default function ProposalList({ provider, signer, userAddress }: ProposalListProps) {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState<number | null>(null);
  const [useGasless, setUseGasless] = useState(true);

  const loadProposals = async () => {
    try {
      const dao = new ethers.Contract(DAO_ADDRESS, DAO_ABI, provider);
      const count = await dao.proposalCount();
      const proposalPromises = [];
      for (let i = 0; i < count; i++) {
        proposalPromises.push(dao.getProposal(i));
      }
      const proposalData = await Promise.all(proposalPromises);
      
      const formattedProposals = proposalData.map((p: {
        id: bigint;
        recipient: string;
        amount: bigint;
        votingDeadline: bigint;
        executionDelay: bigint;
        executed: boolean;
        forVotes: bigint;
        againstVotes: bigint;
        abstainVotes: bigint;
        description: string;
      }, index: number) => {
        // Calcular el estado de la propuesta dinámicamente
        let status: ProposalStatus;
        const now = Math.floor(Date.now() / 1000);
        
        if (p.executed) {
          status = ProposalStatus.EXECUTED;
        } else if (now < Number(p.votingDeadline)) {
          status = ProposalStatus.ACTIVE;
        } else if (p.forVotes > p.againstVotes) {
          status = ProposalStatus.APPROVED;
        } else {
          status = ProposalStatus.REJECTED;
        }
        
        return {
          id: index,
          recipient: p.recipient,
          amount: p.amount,
          description: p.description,
          votesFor: p.forVotes,
          votesAgainst: p.againstVotes,
          votesAbstain: p.abstainVotes,
          deadline: p.votingDeadline,
          executionDelay: p.executionDelay,
          status,
          executed: p.executed,
        };
      });
      
      setProposals(formattedProposals);
    } catch (error) {
      console.error('Failed to load proposals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (proposalId: number, voteType: VoteType) => {
    setVoting(proposalId);
    try {
      const dao = new ethers.Contract(DAO_ADDRESS, DAO_ABI, signer);
      const hasVoted = await dao.hasVoted(proposalId, userAddress);
      if (hasVoted) {
        alert('Ya has votado en esta propuesta');
        setVoting(null);
        return;
      }
      
      if (useGasless) {
        // Use gasless transaction via relayer
        const forwarder = new ethers.Contract(FORWARDER_ADDRESS, FORWARDER_ABI, signer);
        const data = dao.interface.encodeFunctionData('vote', [proposalId, voteType]);
        const request = await buildRequest(forwarder, userAddress, DAO_ADDRESS, data);
        const { signature } = await signMetaTxRequest(signer, forwarder, request);
        const result = await relayMetaTx(signature, request);
        alert(`✅ Voto enviado exitosamente (sin gas)!\n\nTx Hash: ${result.txHash}`);
      } else {
        // Use direct transaction (user pays gas)
        const tx = await voteDirect(signer, proposalId, voteType);
        alert(`✅ Voto enviado exitosamente!\n\nTx Hash: ${tx.hash}`);
      }
      
      await loadProposals();
    } catch (error: unknown) {
      console.error('Vote failed:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`❌ Error al votar:\n\n${errorMessage}`);
    } finally {
      setVoting(null);
    }
  };

  useEffect(() => {
    loadProposals();
    const interval = setInterval(loadProposals, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  const getStatusText = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACTIVE: return 'Active';
      case ProposalStatus.APPROVED: return 'Approved';
      case ProposalStatus.REJECTED: return 'Rejected';
      case ProposalStatus.EXECUTED: return 'Executed';
      default: return 'Unknown';
    }
  };

  const getStatusColor = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACTIVE: return 'bg-blue-100 text-blue-800';
      case ProposalStatus.APPROVED: return 'bg-green-100 text-green-800';
      case ProposalStatus.REJECTED: return 'bg-red-100 text-red-800';
      case ProposalStatus.EXECUTED: return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading proposals...</div>;
  }

  if (proposals.length === 0) {
    return <div className="text-center py-8 text-gray-500">No proposals yet</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3 bg-purple-50 border border-purple-200 rounded-lg p-4">
        <input
          type="checkbox"
          id="useGaslessVote"
          checked={useGasless}
          onChange={(e) => setUseGasless(e.target.checked)}
          className="w-5 h-5 text-purple-600 bg-white border-gray-300 rounded focus:ring-purple-500 focus:ring-2 cursor-pointer"
        />
        <label htmlFor="useGaslessVote" className="flex-1 cursor-pointer">
          <span className="text-sm font-medium text-gray-900">
            ⚡ Use gasless transaction (relayer pays gas)
          </span>
          <p className="text-xs text-gray-600 mt-1">
            Activa esta opción para votar sin pagar gas. El relayer procesará la transacción por ti.
          </p>
        </label>
      </div>
      {proposals.map((proposal) => (
        <div key={proposal.id} className="border rounded-lg p-6 bg-white shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Proposal #{proposal.id}</h3>
              <p className="text-gray-700 mb-2">{proposal.description}</p>
              <p className="text-sm text-gray-500">Recipient: {proposal.recipient.slice(0, 6)}...{proposal.recipient.slice(-4)}</p>
              <p className="text-sm text-gray-500">Amount: {ethers.formatEther(proposal.amount)} ETH</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(proposal.status)}`}>
              {getStatusText(proposal.status)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{proposal.votesFor.toString()}</div>
              <div className="text-sm text-gray-600">For</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{proposal.votesAgainst.toString()}</div>
              <div className="text-sm text-gray-600">Against</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{proposal.votesAbstain.toString()}</div>
              <div className="text-sm text-gray-600">Abstain</div>
            </div>
          </div>
          {proposal.status === ProposalStatus.ACTIVE && Date.now() < Number(proposal.deadline) * 1000 && (
            <div className="flex gap-2">
              <button
                onClick={() => handleVote(proposal.id, VoteType.FOR)}
                disabled={voting === proposal.id}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
              >
                Vote For
              </button>
              <button
                onClick={() => handleVote(proposal.id, VoteType.AGAINST)}
                disabled={voting === proposal.id}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-400"
              >
                Vote Against
              </button>
              <button
                onClick={() => handleVote(proposal.id, VoteType.ABSTAIN)}
                disabled={voting === proposal.id}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:bg-gray-400"
              >
                Abstain
              </button>
            </div>
          )}
          <div className="mt-2 text-sm text-gray-500">
            Deadline: {new Date(Number(proposal.deadline) * 1000).toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
