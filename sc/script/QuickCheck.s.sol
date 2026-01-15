// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/DAOVoting.sol";
import "../src/MinimalForwarder.sol";

/// @title Quick Check deployed contracts
/// @notice Quick verification script that accepts addresses as arguments
contract QuickCheckScript is Script {
    function run(address forwarderAddress, address daoAddress) external view {
        console.log("=== Quick Contract Check ===");
        console.log("");
        
        // Check MinimalForwarder
        console.log("1. MinimalForwarder:", forwarderAddress);
        if (forwarderAddress.code.length > 0) {
            console.log("   [OK] Contract deployed");
            MinimalForwarder forwarder = MinimalForwarder(forwarderAddress);
            console.log("   Nonce for zero address:", forwarder.getNonce(address(0)));
        } else {
            console.log("   [ERROR] No code at address");
        }
        
        console.log("");
        
        // Check DAOVoting
        console.log("2. DAOVoting:", daoAddress);
        if (daoAddress.code.length > 0) {
            console.log("   [OK] Contract deployed");
            DAOVoting dao = DAOVoting(payable(daoAddress));
            console.log("   Balance:", address(dao).balance / 1 ether, "ETH");
            console.log("   Proposals:", dao.proposalCount());
            console.log("   Min Balance:", dao.minimumBalance() / 1 ether, "ETH");
        } else {
            console.log("   [ERROR] No code at address");
        }
        
        console.log("");
        console.log("=== Check Complete ===");
    }
}
