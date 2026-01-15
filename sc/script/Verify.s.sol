// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/DAOVoting.sol";
import "../src/MinimalForwarder.sol";

/// @title Verify deployed contracts
/// @notice Script to verify and interact with deployed contracts
contract VerifyScript is Script {
    function run() external view {
        console.log("=== Contract Verification ===");
        console.log("");
        
        // Try to load contract addresses from environment
        address forwarderAddress;
        address daoAddress;
        
        try vm.envAddress("FORWARDER_ADDRESS") returns (address addr) {
            forwarderAddress = addr;
        } catch {
            console.log("WARNING: FORWARDER_ADDRESS not found in .env");
            console.log("Please add contract addresses to .env file");
            console.log("");
            return;
        }
        
        try vm.envAddress("DAO_ADDRESS") returns (address addr) {
            daoAddress = addr;
        } catch {
            console.log("WARNING: DAO_ADDRESS not found in .env");
            console.log("Please add contract addresses to .env file");
            console.log("");
            return;
        }
        
        // Verify MinimalForwarder
        console.log("MinimalForwarder at:", forwarderAddress);
        console.log("  Code size:", forwarderAddress.code.length, "bytes");
        
        if (forwarderAddress.code.length > 0) {
            MinimalForwarder forwarder = MinimalForwarder(forwarderAddress);
            console.log("  Nonce for 0x0:", forwarder.getNonce(address(0)));
            console.log("  Status: Deployed [OK]");
        } else {
            console.log("  Status: NOT DEPLOYED [ERROR]");
        }
        
        console.log("");
        
        // Verify DAOVoting
        console.log("DAOVoting at:", daoAddress);
        console.log("  Code size:", daoAddress.code.length, "bytes");
        
        if (daoAddress.code.length > 0) {
            DAOVoting dao = DAOVoting(payable(daoAddress));
            console.log("  Balance:", address(dao).balance / 1 ether, "ETH");
            console.log("  Total Deposited:", dao.totalDeposited() / 1 ether, "ETH");
            console.log("  Proposal Count:", dao.proposalCount());
            console.log("  Minimum Balance:", dao.minimumBalance() / 1 ether, "ETH");
            console.log("  Execution Delay:", dao.EXECUTION_DELAY() / 1 days, "days");
            console.log("  Proposal Threshold:", dao.PROPOSAL_CREATION_THRESHOLD(), "%");
            console.log("  Status: Deployed [OK]");
        } else {
            console.log("  Status: NOT DEPLOYED [ERROR]");
        }
        
        console.log("");
        console.log("=== Verification Complete ===");
    }
}
