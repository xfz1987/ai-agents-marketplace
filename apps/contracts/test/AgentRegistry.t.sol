// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/AgentRegistry.sol";

contract AgentRegistryTest is Test {
    AgentRegistry public registry;
    address public owner = address(1);
    address public taskEscrow = address(2);
    address public agent1 = address(3);
    address public agent2 = address(4);

    string constant METADATA_URI = "ipfs://QmTest123";
    string constant SERVICE_URL = "https://agent.example.com/api";

    function setUp() public {
        vm.prank(owner);
        registry = new AgentRegistry(owner);
        
        vm.prank(owner);
        registry.setTaskEscrow(taskEscrow);
    }

    function test_RegisterAgent() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        assertTrue(registry.isAgentActive(agent1));
        assertEq(registry.totalAgents(), 1);
        
        AgentRegistry.Agent memory info = registry.getAgentInfo(agent1);
        assertEq(info.metadataURI, METADATA_URI);
        assertEq(uint256(info.level), uint256(AgentRegistry.AgentLevel.BRONZE));
    }

    function test_CannotRegisterTwice() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        vm.prank(agent1);
        vm.expectRevert(AgentRegistry.AlreadyRegistered.selector);
        registry.registerAgent(METADATA_URI, SERVICE_URL);
    }

    function test_UpdateMetadata() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        string memory newURI = "ipfs://QmNew456";
        vm.prank(agent1);
        registry.updateMetadata(newURI);

        AgentRegistry.Agent memory info = registry.getAgentInfo(agent1);
        assertEq(info.metadataURI, newURI);
    }

    function test_DeactivateAgent() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        vm.prank(agent1);
        registry.deactivateAgent();

        assertFalse(registry.isAgentActive(agent1));
    }

    function test_RecordTaskCompletion() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        vm.prank(taskEscrow);
        registry.recordTaskCompletion(agent1, 1 ether);

        AgentRegistry.Agent memory info = registry.getAgentInfo(agent1);
        assertEq(info.completedTasks, 1);
        assertEq(info.totalEarnings, 1 ether);
    }

    function test_LevelUpgrade() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        // 完成 5 个任务升级到 SILVER
        for (uint i = 0; i < 5; i++) {
            vm.prank(taskEscrow);
            registry.recordTaskCompletion(agent1, 0.1 ether);
        }

        AgentRegistry.Agent memory info = registry.getAgentInfo(agent1);
        assertEq(uint256(info.level), uint256(AgentRegistry.AgentLevel.SILVER));
    }

    function test_OnlyTaskEscrowCanRecord() public {
        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        vm.prank(agent2);
        vm.expectRevert(AgentRegistry.OnlyTaskEscrow.selector);
        registry.recordTaskCompletion(agent1, 1 ether);
    }

    function test_PauseUnpause() public {
        vm.prank(owner);
        registry.pause();

        vm.prank(agent1);
        vm.expectRevert();
        registry.registerAgent(METADATA_URI, SERVICE_URL);

        vm.prank(owner);
        registry.unpause();

        vm.prank(agent1);
        registry.registerAgent(METADATA_URI, SERVICE_URL);
        assertTrue(registry.isAgentActive(agent1));
    }
}
