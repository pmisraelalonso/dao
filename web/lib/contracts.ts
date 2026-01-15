import { ethers } from 'ethers';

export const DAO_ABI = [
  // Read functions
  "function proposalCount() view returns (uint256)",
  "function minimumBalance() view returns (uint256)",
  "function totalDeposited() view returns (uint256)",
  "function balances(address) view returns (uint256)",
  "function getProposal(uint256 proposalId) view returns (tuple(uint256 id, address recipient, uint256 amount, uint256 votingDeadline, uint256 executionDelay, bool executed, uint256 forVotes, uint256 againstVotes, uint256 abstainVotes, string description))",
  "function canExecute(uint256 proposalId) view returns (bool)",
  "function hasVoted(uint256, address) view returns (bool)",
  "function getUserBalance(address user) view returns (uint256)",
  "function getTotalDeposited() view returns (uint256)",
  "function getBalance() view returns (uint256)",
  "function getContractBalance() view returns (uint256)",
  "function getUserVote(uint256 proposalId, address user) view returns (uint8)",
  // Write functions
  "function deposit() payable",
  "function createProposal(address recipient, uint256 amount, uint256 votingDuration, string description) returns (uint256)",
  "function vote(uint256 proposalId, uint8 voteType)",
  "function executeProposal(uint256 proposalId)",
  // Events
  "event ProposalCreated(uint256 indexed proposalId, address indexed creator, address recipient, uint256 amount, uint256 votingDeadline, string description)",
  "event Voted(uint256 indexed proposalId, address indexed voter, uint8 voteType)",
  "event ProposalExecuted(uint256 indexed proposalId, address recipient, uint256 amount)",
  "event FundsDeposited(address indexed from, uint256 amount)"
] as const;

export const FORWARDER_ABI = [
  "function getNonce(address from) view returns (uint256)",
  "function verify(tuple(address from, address to, uint256 value, uint256 gas, uint256 nonce, bytes data) req, bytes signature) view returns (bool)",
  "function execute(tuple(address from, address to, uint256 value, uint256 gas, uint256 nonce, bytes data) req, bytes signature) payable returns (bool, bytes)"
] as const;

export const DAO_ADDRESS = process.env.NEXT_PUBLIC_DAO_CONTRACT_ADDRESS || '';
export const FORWARDER_ADDRESS = process.env.NEXT_PUBLIC_FORWARDER_CONTRACT_ADDRESS || '';

// Changed order to match the contract: ABSTAIN=0, FOR=1, AGAINST=2
export enum VoteType {
  ABSTAIN = 0,
  FOR = 1,
  AGAINST = 2
}

export interface Proposal {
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
}

export interface ForwardRequest {
  from: string;
  to: string;
  value: bigint;
  gas: bigint;
  nonce: bigint;
  data: string;
}

export function getDAOContract(signerOrProvider: ethers.Signer | ethers.Provider) {
  if (!DAO_ADDRESS || DAO_ADDRESS === '') {
    throw new Error('DAO_CONTRACT_ADDRESS not configured. Please check your .env.local file');
  }
  if (!ethers.isAddress(DAO_ADDRESS)) {
    throw new Error(`Invalid DAO_CONTRACT_ADDRESS: ${DAO_ADDRESS}`);
  }
  return new ethers.Contract(DAO_ADDRESS, DAO_ABI, signerOrProvider);
}

export function getForwarderContract(signerOrProvider: ethers.Signer | ethers.Provider) {
  if (!FORWARDER_ADDRESS || FORWARDER_ADDRESS === '') {
    throw new Error('FORWARDER_CONTRACT_ADDRESS not configured. Please check your .env.local file');
  }
  if (!ethers.isAddress(FORWARDER_ADDRESS)) {
    throw new Error(`Invalid FORWARDER_CONTRACT_ADDRESS: ${FORWARDER_ADDRESS}`);
  }
  return new ethers.Contract(FORWARDER_ADDRESS, FORWARDER_ABI, signerOrProvider);
}
