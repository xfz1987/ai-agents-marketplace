// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import 'forge-std/Test.sol';
import '../src/AgentRegistry.sol';

contract AgentRegistryTest is Test {
  AgentRegistry public registry;
  address public owner = address(1);
  address public taskEscrow = address(2);
  address public agentOwner = address(3);

  string constant METADATA_URI = 'ipfs://QmTest123';
  string constant SERVICE_URL = 'https://agent.example.com/api';

  function setUp() public {
    vm.prank(owner);
    registry = new AgentRegistry(owner);

    vm.prank(owner);
    registry.setTaskEscrow(taskEscrow);
  }

  function test_RegisterMultipleAgents() public {
    vm.startPrank(agentOwner);

    uint256 id1 = registry.registerAgent(METADATA_URI, SERVICE_URL);
    uint256 id2 = registry.registerAgent('ipfs://second', 'https://api2.com');

    assertEq(id1, 1);
    assertEq(id2, 2);

    uint256[] memory myAgents = registry.getOwnerAgents(agentOwner);
    assertEq(myAgents.length, 2);
    assertEq(myAgents[0], 1);
    assertEq(myAgents[1], 2);
    vm.stopPrank();
  }

  function test_UpdateAgent() public {
    vm.prank(agentOwner);
    uint256 agentId = registry.registerAgent(METADATA_URI, SERVICE_URL);

    string memory newURI = 'ipfs://QmNew456';
    vm.prank(agentOwner);
    registry.updateMetadata(agentId, newURI);

    AgentRegistry.Agent memory info = registry.getAgentInfo(agentId);
    assertEq(info.metadataURI, newURI);
  }

  function test_OnlyOwnerCanUpdate() public {
    vm.prank(agentOwner);
    uint256 agentId = registry.registerAgent(METADATA_URI, SERVICE_URL);

    vm.prank(address(999));
    vm.expectRevert(AgentRegistry.NotOwner.selector);
    registry.updateMetadata(agentId, 'ipfs://hack');
  }

  function test_RecordTaskCompletion() public {
    vm.prank(agentOwner);
    uint256 agentId = registry.registerAgent(METADATA_URI, SERVICE_URL);

    vm.prank(taskEscrow);
    registry.recordTaskCompletion(agentId, 1 ether);

    AgentRegistry.Agent memory info = registry.getAgentInfo(agentId);
    assertEq(info.completedTasks, 1);
    assertEq(info.totalEarnings, 1 ether);
  }
}
