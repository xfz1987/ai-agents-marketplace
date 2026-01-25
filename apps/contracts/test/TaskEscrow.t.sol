// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import 'forge-std/Test.sol';
import '../src/PlatformToken.sol';
import '../src/AgentRegistry.sol';
import '../src/TaskEscrow.sol';

contract TaskEscrowTest is Test {
  PlatformToken public token;
  AgentRegistry public registry;
  TaskEscrow public escrow;

  address public owner = address(1);
  address public employer = address(2);
  address public agentOwner = address(3);
  address public dao = address(4);

  uint256 public agentId;
  string constant TASK_URI = 'ipfs://QmTask123';

  function setUp() public {
    vm.startPrank(owner);
    token = new PlatformToken(owner);
    registry = new AgentRegistry(owner);
    escrow = new TaskEscrow(owner, address(registry), address(token));
    registry.setTaskEscrow(address(escrow));
    escrow.setDAOGovernance(dao);
    token.addMinter(address(escrow));
    vm.stopPrank();

    // 注册 Agent
    vm.prank(agentOwner);
    agentId = registry.registerAgent('ipfs://Agent', 'https://api.com');

    vm.deal(employer, 100 ether);
  }

  function test_AcceptTaskWithAgentId() public {
    vm.prank(employer);
    uint256 taskId = escrow.createTaskETH{ value: 1 ether }(
      'Task',
      block.timestamp + 1 days
    );

    vm.prank(agentOwner);
    escrow.acceptTask(taskId, agentId);

    TaskEscrow.Task memory task = escrow.getTask(taskId);
    assertEq(task.agentId, agentId);
    assertEq(uint256(task.status), uint256(TaskEscrow.TaskStatus.IN_PROGRESS));
  }

  function test_CompleteTaskAndReward() public {
    vm.prank(employer);
    uint256 taskId = escrow.createTaskETH{ value: 1 ether }(
      'Task',
      block.timestamp + 1 days
    );

    vm.prank(agentOwner);
    escrow.acceptTask(taskId, agentId);

    uint256 balanceBefore = agentOwner.balance;

    vm.prank(employer);
    escrow.completeTask(taskId);

    // 95% 结算给所有者
    assertEq(agentOwner.balance - balanceBefore, 0.95 ether);
    // 获得代币奖励
    assertEq(token.balanceOf(agentOwner), 10 * 10 ** 18);
  }
}
