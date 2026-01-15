// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/metatx/ERC2771Context.sol";

/**
 * @title DAOVoting
 * @dev DAO contract with proposal management and voting system
 * Supports gasless voting via EIP-2771 meta-transactions
 */
contract DAOVoting is ERC2771Context {
    enum VoteType { ABSTAIN, FOR, AGAINST }
    enum ProposalStatus { ACTIVE, APPROVED, REJECTED, EXECUTED }

    struct Proposal {
        uint256 id;
        address recipient;
        uint256 amount;
        uint256 votingDeadline;
        uint256 executionDelay;
        bool executed;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 abstainVotes;
        string description;
    }

    uint256 public proposalCount;
    uint256 public minimumBalance;
    uint256 public totalDeposited; // Balance total depositado por todos los usuarios
    uint256 public constant PROPOSAL_CREATION_THRESHOLD = 10; // 10% of DAO balance
    uint256 public constant EXECUTION_DELAY = 1 days;

    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => VoteType)) public votes;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(address => uint256) public balances; // Balance de cada usuario en el DAO

    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed creator,
        address recipient,
        uint256 amount,
        uint256 votingDeadline,
        string description
    );
    event Voted(uint256 indexed proposalId, address indexed voter, VoteType voteType);
    event ProposalExecuted(uint256 indexed proposalId, address recipient, uint256 amount);
    event FundsDeposited(address indexed from, uint256 amount);

    constructor(address trustedForwarder, uint256 _minimumBalance) ERC2771Context(trustedForwarder) {
        minimumBalance = _minimumBalance;
    }

    /**
     * @dev Allows anyone to deposit ETH to the DAO treasury
     */
    function deposit() external payable {
        require(msg.value > 0, "Must send ETH");
        address sender = _msgSender();
        balances[sender] += msg.value;
        totalDeposited += msg.value;
        emit FundsDeposited(sender, msg.value);
    }

    /**
     * @dev Fallback function to receive ETH
     */
    receive() external payable {
        balances[msg.sender] += msg.value;
        totalDeposited += msg.value;
        emit FundsDeposited(msg.sender, msg.value);
    }

    /**
     * @dev Create a new proposal
     */
    function createProposal(
        address _recipient,
        uint256 _amount,
        uint256 _votingDuration,
        string calldata _description
    ) external returns (uint256) {
        address sender = _msgSender();
        uint256 requiredBalance = (totalDeposited * PROPOSAL_CREATION_THRESHOLD) / 100;
        require(balances[sender] >= requiredBalance, "Insufficient balance in DAO");
        require(_recipient != address(0), "Invalid recipient");
        require(_amount > 0, "Amount must be greater than 0");
        require(_votingDuration > 0, "Voting duration must be greater than 0");

        uint256 proposalId = proposalCount++;
        uint256 votingDeadline = block.timestamp + _votingDuration;

        proposals[proposalId] = Proposal({
            id: proposalId,
            recipient: _recipient,
            amount: _amount,
            votingDeadline: votingDeadline,
            executionDelay: votingDeadline + EXECUTION_DELAY,
            executed: false,
            forVotes: 0,
            againstVotes: 0,
            abstainVotes: 0,
            description: _description
        });

        emit ProposalCreated(proposalId, sender, _recipient, _amount, votingDeadline, _description);
        return proposalId;
    }

    /**
     * @dev Vote on a proposal
     */
    function vote(uint256 _proposalId, VoteType _voteType) external {
        address sender = _msgSender();
        require(balances[sender] >= minimumBalance, "Insufficient balance in DAO");
        require(_proposalId < proposalCount, "Invalid proposal ID");
        require(!hasVoted[_proposalId][sender], "Already voted");

        Proposal storage proposal = proposals[_proposalId];
        require(block.timestamp < proposal.votingDeadline, "Voting period ended");
        require(!proposal.executed, "Proposal already executed");

        hasVoted[_proposalId][sender] = true;
        votes[_proposalId][sender] = _voteType;

        if (_voteType == VoteType.FOR) {
            proposal.forVotes++;
        } else if (_voteType == VoteType.AGAINST) {
            proposal.againstVotes++;
        } else {
            proposal.abstainVotes++;
        }

        emit Voted(_proposalId, sender, _voteType);
    }

    /**
     * @dev Execute an approved proposal
     */
    function executeProposal(uint256 _proposalId) external {
        require(_proposalId < proposalCount, "Invalid proposal ID");

        Proposal storage proposal = proposals[_proposalId];
        require(!proposal.executed, "Already executed");
        require(block.timestamp >= proposal.votingDeadline, "Voting period not ended");
        require(proposal.forVotes > proposal.againstVotes, "Proposal not approved");
        require(block.timestamp >= proposal.executionDelay, "Execution delay not passed");
        require(address(this).balance >= proposal.amount, "Insufficient contract balance");

        proposal.executed = true;

        // Transfer funds
        (bool success, ) = payable(proposal.recipient).call{value: proposal.amount}("");
        require(success, "Transfer failed");

        emit ProposalExecuted(_proposalId, proposal.recipient, proposal.amount);
    }

    /**
     * @dev Get proposal details
     */
    function getProposal(uint256 _proposalId) external view returns (Proposal memory) {
        require(_proposalId < proposalCount, "Invalid proposal ID");
        return proposals[_proposalId];
    }

    /**
     * @dev Check if a proposal can be executed
     */
    function canExecute(uint256 _proposalId) external view returns (bool) {
        if (_proposalId >= proposalCount) return false;

        Proposal storage proposal = proposals[_proposalId];
        if (proposal.executed) return false;
        if (block.timestamp < proposal.votingDeadline) return false;
        if (proposal.forVotes <= proposal.againstVotes) return false;
        if (block.timestamp < proposal.executionDelay) return false;
        if (address(this).balance < proposal.amount) return false;

        return true;
    }

    /**
     * @dev Get user's vote on a proposal
     */
    function getUserVote(uint256 _proposalId, address _user) external view returns (VoteType) {
        return votes[_proposalId][_user];
    }

    /**
     * @dev Get user's balance in the DAO
     */
    function getUserBalance(address _user) external view returns (uint256) {
        return balances[_user];
    }

    /**
     * @dev Get total deposited amount
     */
    function getTotalDeposited() external view returns (uint256) {
        return totalDeposited;
    }

    /**
     * @dev Get actual ETH balance of the contract
     */
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Get contract balance (alias for getBalance)
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Override _msgSender to support ERC2771
     */
    function _msgSender() internal view virtual override(ERC2771Context) returns (address) {
        return ERC2771Context._msgSender();
    }

    /**
     * @dev Override _msgData to support ERC2771
     */
    function _msgData() internal view virtual override(ERC2771Context) returns (bytes calldata) {
        return ERC2771Context._msgData();
    }

    /**
     * @dev Override _contextSuffixLength to support ERC2771
     */
    function _contextSuffixLength() internal view virtual override(ERC2771Context) returns (uint256) {
        return ERC2771Context._contextSuffixLength();
    }
}
