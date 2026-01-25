// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PlatformToken.sol";
import "../src/AgentRegistry.sol";
import "../src/TaskEscrow.sol";

contract TaskEscrowTest is Test {
    PlatformToken public token;
    AgentRegistry public registry;
    TaskEscrow public escrow;

    address public owner = address(1);
    address public employer = address(2);
    address public agent = address(3);
    address public dao = address(4);

    string constant TASK_URI = "ipfs://QmTask123";
    string constant AGENT_URI = "ipfs://QmAgent123";
    string constant SERVICE_URL = "https://agent.example.com/api";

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
        vm.prank(agent);
        registry.registerAgent(AGENT_URI, SERVICE_URL);

        // 给 employer 一些 ETH
        vm.deal(employer, 100 ether);
    }

    function test_CreateTaskETH() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        assertEq(taskId, 1);
        
        TaskEscrow.Task memory task = escrow.getTask(taskId);
        assertEq(task.employer, employer);
        assertEq(task.budget, 1 ether);
        assertEq(uint256(task.status), uint256(TaskEscrow.TaskStatus.OPEN));
    }

    function test_AcceptTask() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        TaskEscrow.Task memory task = escrow.getTask(taskId);
        assertEq(task.agent, agent);
        assertEq(uint256(task.status), uint256(TaskEscrow.TaskStatus.IN_PROGRESS));
    }

    function test_CompleteTask() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        uint256 agentBalanceBefore = agent.balance;

        vm.prank(employer);
        escrow.completeTask(taskId);

        TaskEscrow.Task memory task = escrow.getTask(taskId);
        assertEq(uint256(task.status), uint256(TaskEscrow.TaskStatus.COMPLETED));

        // Agent 应该收到 95% (1 ether * 95% = 0.95 ether)
        uint256 expectedPayment = 0.95 ether;
        assertEq(agent.balance - agentBalanceBefore, expectedPayment);

        // 平台应该累计 5% 佣金
        assertEq(escrow.platformEarningsETH(), 0.05 ether);

        // Agent 应该收到奖励代币
        assertEq(token.balanceOf(agent), 10 * 10 ** 18);
    }

    function test_CancelTask() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        uint256 balanceBefore = employer.balance;

        vm.prank(employer);
        escrow.cancelTask(taskId);

        TaskEscrow.Task memory task = escrow.getTask(taskId);
        assertEq(uint256(task.status), uint256(TaskEscrow.TaskStatus.CANCELLED));
        assertEq(employer.balance - balanceBefore, 1 ether);
    }

    function test_RaiseDispute() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        vm.prank(employer);
        escrow.raiseDispute(taskId);

        TaskEscrow.Task memory task = escrow.getTask(taskId);
        assertEq(uint256(task.status), uint256(TaskEscrow.TaskStatus.DISPUTED));
    }

    function test_ResolveDisputeAgentWins() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        vm.prank(employer);
        escrow.raiseDispute(taskId);

        uint256 agentBalanceBefore = agent.balance;

        vm.prank(dao);
        escrow.resolveDispute(taskId, true);

        assertEq(agent.balance - agentBalanceBefore, 0.95 ether);
    }

    function test_ResolveDisputeEmployerWins() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        vm.prank(employer);
        escrow.raiseDispute(taskId);

        uint256 employerBalanceBefore = employer.balance;

        vm.prank(dao);
        escrow.resolveDispute(taskId, false);

        assertEq(employer.balance - employerBalanceBefore, 1 ether);
    }

    function test_OnlyEmployerCanComplete() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        vm.prank(agent);
        vm.expectRevert(TaskEscrow.NotEmployer.selector);
        escrow.completeTask(taskId);
    }

    function test_OnlyRegisteredAgentCanAccept() public {
        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: 1 ether}(TASK_URI, deadline);

        address unregisteredAgent = address(5);
        vm.prank(unregisteredAgent);
        vm.expectRevert(TaskEscrow.AgentNotRegistered.selector);
        escrow.acceptTask(taskId);
    }

    function testFuzz_CompleteTask(uint256 budget) public {
        vm.assume(budget >= 0.01 ether && budget <= 10 ether);
        vm.deal(employer, budget);

        uint256 deadline = block.timestamp + 7 days;
        
        vm.prank(employer);
        uint256 taskId = escrow.createTaskETH{value: budget}(TASK_URI, deadline);

        vm.prank(agent);
        escrow.acceptTask(taskId);

        uint256 agentBalanceBefore = agent.balance;

        vm.prank(employer);
        escrow.completeTask(taskId);

        uint256 expectedPayment = (budget * 9500) / 10000;
        // Allow 1 wei difference for rounding
        assertApproxEqAbs(agent.balance - agentBalanceBefore, expectedPayment, 1);
    }
}
