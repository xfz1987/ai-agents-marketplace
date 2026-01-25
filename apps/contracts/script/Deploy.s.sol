// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/PlatformToken.sol";
import "../src/AgentRegistry.sol";
import "../src/TaskEscrow.sol";
import "../src/DAOGovernance.sol";
import "../src/AaveIntegration.sol";

/**
 * @title Deploy
 * @notice 部署所有合约的脚本
 */
contract Deploy is Script {
    function run() external {
        // 使用 vm.startBroadcast() 自动使用命令行传入的 --private-key
        // 或者从环境变量 PRIVATE_KEY 读取
        address deployer = msg.sender;
        
        // Aave V3 Pool 地址（Sepolia 测试网）
        address aavePool = vm.envOr("AAVE_POOL", address(0x6Ae43d3271ff6888e7Fc43Fd7321a503ff738951));
        
        vm.startBroadcast();

        // 1. 部署 PlatformToken
        PlatformToken platformToken = new PlatformToken(deployer);
        console.log("PlatformToken deployed at:", address(platformToken));

        // 2. 部署 AgentRegistry
        AgentRegistry agentRegistry = new AgentRegistry(deployer);
        console.log("AgentRegistry deployed at:", address(agentRegistry));

        // 3. 部署 TaskEscrow
        TaskEscrow taskEscrow = new TaskEscrow(
            deployer,
            address(agentRegistry),
            address(platformToken)
        );
        console.log("TaskEscrow deployed at:", address(taskEscrow));

        // 4. 部署 DAOGovernance
        DAOGovernance daoGovernance = new DAOGovernance(
            deployer,
            address(platformToken),
            address(taskEscrow)
        );
        console.log("DAOGovernance deployed at:", address(daoGovernance));

        // 5. 部署 AaveIntegration
        AaveIntegration aaveIntegration = new AaveIntegration(deployer, aavePool);
        console.log("AaveIntegration deployed at:", address(aaveIntegration));

        // 6. 配置合约关联
        // TaskEscrow 需要知道 DAO 地址
        taskEscrow.setDAOGovernance(address(daoGovernance));
        
        // AgentRegistry 需要知道 TaskEscrow 地址
        agentRegistry.setTaskEscrow(address(taskEscrow));
        
        // TaskEscrow 需要能铸造代币
        platformToken.addMinter(address(taskEscrow));

        console.log("\n=== Deployment Complete ===");
        console.log("Owner:", deployer);

        vm.stopBroadcast();
    }
}
