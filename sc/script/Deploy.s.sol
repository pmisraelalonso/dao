// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/MinimalForwarder.sol";
import "../src/DAOVoting.sol";

contract DeployScript is Script {
    function run() external {
        // Load environment variables
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        uint256 minimumBalance = vm.envUint("MINIMUM_BALANCE");
        
        // Validate parameters
        require(minimumBalance > 0, "MINIMUM_BALANCE must be greater than 0");
        
        console.log("=== DAO Voting Platform Deployment ===");
        console.log("Deployer:", vm.addr(deployerPrivateKey));
        console.log("Minimum Balance:", minimumBalance);
        console.log("");
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy MinimalForwarder
        console.log("Deploying MinimalForwarder...");
        MinimalForwarder forwarder = new MinimalForwarder();
        console.log("MinimalForwarder deployed at:", address(forwarder));
        console.log("");
        
        // Deploy DAOVoting
        console.log("Deploying DAOVoting...");
        DAOVoting dao = new DAOVoting(address(forwarder), minimumBalance);
        console.log("DAOVoting deployed at:", address(dao));
        console.log("");
        
        // Fund DAO contract
        console.log("Funding DAO with 1 ETH...");
        (bool success, ) = payable(address(dao)).call{value: 1 ether}("");
        require(success, "Failed to fund DAO");
        console.log("DAO funded successfully");
        console.log("DAO Balance:", address(dao).balance);
        
        vm.stopBroadcast();
        
        // Save deployment addresses
        console.log("");
        console.log("=== Saving Deployment Information ===");
        
        // Create deployment info for smart contracts
        string memory scAddresses = string(
            abi.encodePacked(
                "FORWARDER_ADDRESS=", vm.toString(address(forwarder)), "\n",
                "DAO_ADDRESS=", vm.toString(address(dao)), "\n"
            )
        );
        vm.writeFile("deployment-addresses.txt", scAddresses);
        console.log("Smart contract addresses saved to: deployment-addresses.txt");
        
        // Create .env file for frontend
        string memory frontendEnv = string(
            abi.encodePacked(
                "NEXT_PUBLIC_DAO_CONTRACT_ADDRESS=", vm.toString(address(dao)), "\n",
                "NEXT_PUBLIC_FORWARDER_CONTRACT_ADDRESS=", vm.toString(address(forwarder)), "\n",
                "RPC_URL=http://127.0.0.1:8545\n",
                "RELAYER_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80\n"
            )
        );
        vm.writeFile("../web/.env.local", frontendEnv);
        console.log("Frontend .env.local created at: ../web/.env.local");
        
        console.log("");
        console.log("=== Deployment Summary ===");
        console.log("MinimalForwarder:", address(forwarder));
        console.log("DAOVoting:", address(dao));
        console.log("DAO Balance:", address(dao).balance / 1 ether, "ETH");
        console.log("Minimum Balance to Vote:", minimumBalance);
        console.log("");
        console.log("Next steps:");
        console.log("1. cd ../web");
        console.log("2. npm run dev");
        console.log("3. Open http://localhost:3000");
    }
}
