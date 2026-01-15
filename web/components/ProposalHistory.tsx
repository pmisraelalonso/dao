'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { DAO_ABI, DAO_ADDRESS } from '@/lib/contracts';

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

interface ProposalHistoryProps {
  provider: ethers.BrowserProvider;
}

export default function ProposalHistory({ provider }: ProposalHistoryProps) {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'approved' | 'rejected' | 'executed'>('all');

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
      
      // Ordenar por ID descendente (más recientes primero)
      setProposals(formattedProposals.reverse());
    } catch (error) {
      console.error('Failed to load proposals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProposals();
    const interval = setInterval(loadProposals, 15000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  const getStatusText = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACTIVE: return 'Activa';
      case ProposalStatus.APPROVED: return 'Aprobada';
      case ProposalStatus.REJECTED: return 'Rechazada';
      case ProposalStatus.EXECUTED: return 'Ejecutada';
      default: return 'Desconocido';
    }
  };

  const getStatusColor = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACTIVE: return 'bg-blue-100 text-blue-800 border-blue-200';
      case ProposalStatus.APPROVED: return 'bg-green-100 text-green-800 border-green-200';
      case ProposalStatus.REJECTED: return 'bg-red-100 text-red-800 border-red-200';
      case ProposalStatus.EXECUTED: return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: ProposalStatus) => {
    switch (status) {
      case ProposalStatus.ACTIVE: return '⏳';
      case ProposalStatus.APPROVED: return '✅';
      case ProposalStatus.REJECTED: return '❌';
      case ProposalStatus.EXECUTED: return '🚀';
      default: return '❓';
    }
  };

  const filteredProposals = proposals.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'active') return p.status === ProposalStatus.ACTIVE;
    if (filter === 'approved') return p.status === ProposalStatus.APPROVED;
    if (filter === 'rejected') return p.status === ProposalStatus.REJECTED;
    if (filter === 'executed') return p.status === ProposalStatus.EXECUTED;
    return true;
  });

  const getTotalVotes = (proposal: Proposal) => {
    return Number(proposal.votesFor + proposal.votesAgainst + proposal.votesAbstain);
  };

  const getVotePercentage = (votes: bigint, total: number) => {
    if (total === 0) return 0;
    return ((Number(votes) / total) * 100).toFixed(1);
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (proposals.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-5xl mb-4">📋</div>
        <p className="text-gray-500">No hay propuestas aún</p>
        <p className="text-sm text-gray-400 mt-2">Crea la primera propuesta para ver el historial</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex gap-2 flex-wrap pb-4 border-b">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Todas ({proposals.length})
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'active'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Activas ({proposals.filter(p => p.status === ProposalStatus.ACTIVE).length})
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'approved'
              ? 'bg-green-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Aprobadas ({proposals.filter(p => p.status === ProposalStatus.APPROVED).length})
        </button>
        <button
          onClick={() => setFilter('rejected')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'rejected'
              ? 'bg-red-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Rechazadas ({proposals.filter(p => p.status === ProposalStatus.REJECTED).length})
        </button>
        <button
          onClick={() => setFilter('executed')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'executed'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Ejecutadas ({proposals.filter(p => p.status === ProposalStatus.EXECUTED).length})
        </button>
      </div>

      {/* Lista de propuestas */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
        {filteredProposals.map((proposal) => {
          const totalVotes = getTotalVotes(proposal);
          return (
            <div
              key={proposal.id}
              className="border rounded-lg p-4 bg-gradient-to-r from-white to-gray-50 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{getStatusIcon(proposal.status)}</span>
                    <span className="font-semibold text-gray-800">Propuesta #{proposal.id}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(proposal.status)}`}>
                      {getStatusText(proposal.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2 line-clamp-2">{proposal.description}</p>
                  <div className="flex gap-4 text-xs text-gray-500">
                    <span>� {ethers.formatEther(proposal.amount)} ETH</span>
                    <span>📍 {proposal.recipient.slice(0, 6)}...{proposal.recipient.slice(-4)}</span>
                    <span>⏰ {new Date(Number(proposal.deadline) * 1000).toLocaleDateString()}</span>
                    <span>🗳️ {getTotalVotes(proposal)} votos</span>
                  </div>
                </div>
              </div>

              {/* Barra de progreso de votos */}
              {totalVotes > 0 && (
                <div className="mt-3">
                  <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-gray-200">
                    <div
                      className="bg-green-500"
                      style={{ width: `${getVotePercentage(proposal.votesFor, totalVotes)}%` }}
                      title={`A favor: ${proposal.votesFor} (${getVotePercentage(proposal.votesFor, totalVotes)}%)`}
                    ></div>
                    <div
                      className="bg-red-500"
                      style={{ width: `${getVotePercentage(proposal.votesAgainst, totalVotes)}%` }}
                      title={`En contra: ${proposal.votesAgainst} (${getVotePercentage(proposal.votesAgainst, totalVotes)}%)`}
                    ></div>
                    <div
                      className="bg-gray-400"
                      style={{ width: `${getVotePercentage(proposal.votesAbstain, totalVotes)}%` }}
                      title={`Abstención: ${proposal.votesAbstain} (${getVotePercentage(proposal.votesAbstain, totalVotes)}%)`}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>✅ {proposal.votesFor.toString()} ({getVotePercentage(proposal.votesFor, totalVotes)}%)</span>
                    <span>❌ {proposal.votesAgainst.toString()} ({getVotePercentage(proposal.votesAgainst, totalVotes)}%)</span>
                    <span>⚪ {proposal.votesAbstain.toString()} ({getVotePercentage(proposal.votesAbstain, totalVotes)}%)</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredProposals.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🔍</div>
          <p>No hay propuestas con el filtro seleccionado</p>
        </div>
      )}
    </div>
  );
}
