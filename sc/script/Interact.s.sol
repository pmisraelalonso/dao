// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/DAOVoting.sol";
import "../src/MinimalForwarder.sol";

/// @title Interact with deployed contracts
/// @notice Script to interact with and test deployed contracts
contract InteractScript is Script {
    function run() external {
        // Load configuration
        address forwarderAddress = vm.envAddress("FORWARDER_ADDRESS");
        address daoAddress = vm.envAddress("DAO_ADDRESS");
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        console.log("=== Contract Interaction ===");
        console.log("Interacting as:", vm.addr(deployerPrivateKey));
        console.log("");
        
        MinimalForwarder forwarder = MinimalForwarder(forwarderAddress);
        DAOVoting dao = DAOVoting(payable(daoAddress));
        
        // Display current state
        console.log("Current DAO State:");
        console.log("  Proposals:", dao.proposalCount());
        console.log("  Contract Balance:", address(dao).balance / 1 ether, "ETH");
        console.log("  Total Deposited:", dao.getTotalDeposited() / 1 ether, "ETH");
        console.log("  Minimum Balance:", dao.minimumBalance() / 1 ether, "ETH");
        console.log("");
        
        // Example: Create a test proposal
        vm.startBroadcast(deployerPrivateKey);
        
        // First deposit some funds
        console.log("Depositing 150 ETH to DAO...");
        dao.deposit{value: 150 ether}();
        
        console.log("Creating test proposal...");
        address recipient = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8; // Second anvil account
        uint256 amount = 10 ether;
        uint256 votingDuration = 1 days;
        
        uint256 proposalId = dao.createProposal(
            recipient,
            amount,
            votingDuration,
            "Test Proposal: Fund community project with 10 ETH"
        );
        
        console.log("Proposal created with ID:", proposalId);
        
        // Get proposal details using the getter function
        DAOVoting.Proposal memory proposal = dao.getProposal(proposalId);
        
        console.log("");
        console.log("Proposal Details:");
        console.log("  ID:", proposal.id);
        console.log("  Recipient:", proposal.recipient);
        console.log("  Amount:", proposal.amount / 1 ether, "ETH");
        console.log("  Description:", proposal.description);
        console.log("  Votes For:", proposal.forVotes);
        console.log("  Votes Against:", proposal.againstVotes);
        console.log("  Votes Abstain:", proposal.abstainVotes);
        console.log("  Voting Deadline:", proposal.votingDeadline);
        console.log("  Executed:", proposal.executed);
        
        vm.stopBroadcast();
        
        console.log("");
        console.log("=== Interaction Complete ===");
        console.log("Visit the frontend to vote on this proposal!");
    }
}
