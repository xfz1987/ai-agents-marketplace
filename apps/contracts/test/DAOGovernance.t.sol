// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PlatformToken.sol";
import "../src/AgentRegistry.sol";
import "../src/TaskEscrow.sol";
import "../src/DAOGovernance.sol";

contract DAOGovernanceTest is Test {
    PlatformToken public token;
    AgentRegistry public registry;
    TaskEscrow public escrow;
    DAOGovernance public dao;

    address public owner = address(1);
    address public proposer = address(2);
    address public voter1 = address(3);
    address public voter2 = address(4);

    function setUp() public {
        vm.startPrank(owner);
        
        token = new PlatformToken(owner);
        registry = new AgentRegistry(owner);
        escrow = new TaskEscrow(owner, address(registry), address(token));
        dao = new DAOGovernance(owner, address(token), address(escrow));
        
        registry.setTaskEscrow(address(escrow));
        escrow.setDAOGovernance(address(dao));
        token.addMinter(address(escrow));
        
        // 分配代币用于投票 (owner 已有 10M, 需要至少 10% = 1M 参与投票)
        token.mint(proposer, 500_000 * 10 ** 18);
        token.mint(voter1, 500_000 * 10 ** 18);
        token.mint(voter2, 500_000 * 10 ** 18);
        
        vm.stopPrank();
    }

    function test_CreateProposal() public {
        bytes memory data = abi.encode(uint256(600)); // 新佣金率 6%
        
        vm.prank(proposer);
        uint256 proposalId = dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Increase commission to 6%",
            data
        );

        assertEq(proposalId, 1);
        
        DAOGovernance.Proposal memory proposal = dao.getProposal(proposalId);
        assertEq(proposal.proposer, proposer);
        assertEq(uint256(proposal.proposalType), uint256(DAOGovernance.ProposalType.COMMISSION_RATE));
    }

    function test_CannotCreateProposalWithoutEnoughTokens() public {
        address poorUser = address(5);
        bytes memory data = abi.encode(uint256(600));
        
        vm.prank(poorUser);
        vm.expectRevert(DAOGovernance.InsufficientVotingPower.selector);
        dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Test proposal",
            data
        );
    }

    function test_Vote() public {
        bytes memory data = abi.encode(uint256(600));
        
        vm.prank(proposer);
        uint256 proposalId = dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Increase commission to 6%",
            data
        );

        vm.prank(voter1);
        dao.vote(proposalId, true);

        DAOGovernance.Proposal memory proposal = dao.getProposal(proposalId);
        assertEq(proposal.forVotes, 500_000 * 10 ** 18);
    }

    function test_CannotVoteTwice() public {
        bytes memory data = abi.encode(uint256(600));
        
        vm.prank(proposer);
        uint256 proposalId = dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Increase commission to 6%",
            data
        );

        vm.prank(voter1);
        dao.vote(proposalId, true);

        vm.prank(voter1);
        vm.expectRevert(DAOGovernance.AlreadyVoted.selector);
        dao.vote(proposalId, true);
    }

    function test_TallyVotes() public {
        bytes memory data = abi.encode(uint256(600));
        
        vm.prank(proposer);
        uint256 proposalId = dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Increase commission to 6%",
            data
        );

        // 投票
        vm.prank(proposer);
        dao.vote(proposalId, true);
        vm.prank(voter1);
        dao.vote(proposalId, true);
        vm.prank(voter2);
        dao.vote(proposalId, true);

        // 快进到投票结束
        vm.warp(block.timestamp + 4 days);

        dao.tallyVotes(proposalId);

        DAOGovernance.Proposal memory proposal = dao.getProposal(proposalId);
        assertEq(uint256(proposal.status), uint256(DAOGovernance.ProposalStatus.PASSED));
    }

    function test_ExecuteProposal() public {
        bytes memory data = abi.encode(uint256(600));
        
        vm.prank(proposer);
        uint256 proposalId = dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Increase commission to 6%",
            data
        );

        // 投票
        vm.prank(proposer);
        dao.vote(proposalId, true);
        vm.prank(voter1);
        dao.vote(proposalId, true);
        vm.prank(voter2);
        dao.vote(proposalId, true);

        // 快进到投票结束
        vm.warp(block.timestamp + 4 days);
        dao.tallyVotes(proposalId);

        // 快进过时间锁
        vm.warp(block.timestamp + 2 days);

        dao.executeProposal(proposalId);

        assertEq(escrow.commissionRate(), 600);
    }

    function test_CancelProposal() public {
        bytes memory data = abi.encode(uint256(600));
        
        vm.prank(proposer);
        uint256 proposalId = dao.createProposal(
            DAOGovernance.ProposalType.COMMISSION_RATE,
            "Test proposal",
            data
        );

        vm.prank(proposer);
        dao.cancelProposal(proposalId);

        DAOGovernance.Proposal memory proposal = dao.getProposal(proposalId);
        assertEq(uint256(proposal.status), uint256(DAOGovernance.ProposalStatus.CANCELLED));
    }

    function test_CheckCanCreateProposal() public view {
        assertTrue(dao.canCreateProposal(proposer));
        assertFalse(dao.canCreateProposal(address(99)));
    }
}
