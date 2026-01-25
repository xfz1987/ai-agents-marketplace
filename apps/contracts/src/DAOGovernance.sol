// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./PlatformToken.sol";
import "./TaskEscrow.sol";

/**
 * @title DAOGovernance
 * @notice DAO 治理与仲裁系统
 * @dev 支持提案、投票、时间锁执行
 */
contract DAOGovernance is Ownable, Pausable {
    /// @notice 提案类型
    enum ProposalType {
        COMMISSION_RATE,    // 修改佣金率
        ARBITRATION,        // 任务仲裁
        PARAMETER_CHANGE,   // 其他参数修改
        UPGRADE             // 合约升级
    }

    /// @notice 提案状态
    enum ProposalStatus {
        PENDING,    // 投票中
        PASSED,     // 已通过
        REJECTED,   // 已拒绝
        EXECUTED,   // 已执行
        CANCELLED   // 已取消
    }

    /// @notice 提案结构体
    struct Proposal {
        uint256 id;
        address proposer;
        ProposalType proposalType;
        string description;
        bytes data;                 // 编码的执行数据
        uint256 forVotes;           // 赞成票
        uint256 againstVotes;       // 反对票
        uint256 startTime;          // 开始时间
        uint256 endTime;            // 结束时间
        uint256 executeAfter;       // 可执行时间（时间锁）
        ProposalStatus status;
    }

    /// @notice 提案 ID 计数器
    uint256 public proposalCounter;

    /// @notice 提案 ID => 提案信息
    mapping(uint256 => Proposal) public proposals;

    /// @notice 提案 ID => 用户 => 是否已投票
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    /// @notice 投票快照：提案 ID => 用户 => 投票权重
    mapping(uint256 => mapping(address => uint256)) public voteSnapshots;

    /// @notice 关联合约
    PlatformToken public platformToken;
    TaskEscrow public taskEscrow;

    /// @notice 投票参数
    uint256 public votingPeriod = 3 days;       // 投票周期
    uint256 public timelockPeriod = 1 days;     // 时间锁
    uint256 public quorumPercentage = 10;       // 最低参与率 10%
    uint256 public passThreshold = 6600;        // 通过门槛 66%（基点）

    /// @notice 创建提案所需最低代币持有量
    uint256 public proposalThreshold = 1000 * 10 ** 18; // 1000 AMT

    error InsufficientVotingPower();
    error ProposalNotActive();
    error AlreadyVoted();
    error VotingNotEnded();
    error ProposalNotPassed();
    error TimelockNotExpired();
    error ProposalAlreadyExecuted();
    error InvalidProposalType();

    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed proposer,
        ProposalType proposalType,
        string description
    );
    event Voted(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId);
    event ProposalCancelled(uint256 indexed proposalId);

    constructor(
        address initialOwner,
        address _platformToken,
        address _taskEscrow
    ) Ownable(initialOwner) {
        platformToken = PlatformToken(_platformToken);
        taskEscrow = TaskEscrow(payable(_taskEscrow));
    }

    /**
     * @notice 创建提案
     * @param proposalType 提案类型
     * @param description 提案描述
     * @param data 编码的执行数据
     */
    function createProposal(
        ProposalType proposalType,
        string calldata description,
        bytes calldata data
    ) external whenNotPaused returns (uint256) {
        uint256 votingPower = platformToken.balanceOf(msg.sender);
        if (votingPower < proposalThreshold) revert InsufficientVotingPower();

        uint256 proposalId = ++proposalCounter;
        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + votingPeriod;

        proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            proposalType: proposalType,
            description: description,
            data: data,
            forVotes: 0,
            againstVotes: 0,
            startTime: startTime,
            endTime: endTime,
            executeAfter: endTime + timelockPeriod,
            status: ProposalStatus.PENDING
        });

        emit ProposalCreated(proposalId, msg.sender, proposalType, description);
        return proposalId;
    }

    /**
     * @notice 创建仲裁提案（简化接口）
     * @param taskId 争议任务 ID
     * @param description 仲裁说明
     * @param agentShouldWin Agent 是否应该胜诉
     */
    function createArbitrationProposal(
        uint256 taskId,
        string calldata description,
        bool agentShouldWin
    ) external whenNotPaused returns (uint256) {
        uint256 votingPower = platformToken.balanceOf(msg.sender);
        if (votingPower < proposalThreshold) revert InsufficientVotingPower();

        bytes memory data = abi.encode(taskId, agentShouldWin);
        
        uint256 proposalId = ++proposalCounter;
        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + votingPeriod;

        proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            proposalType: ProposalType.ARBITRATION,
            description: description,
            data: data,
            forVotes: 0,
            againstVotes: 0,
            startTime: startTime,
            endTime: endTime,
            executeAfter: endTime + timelockPeriod,
            status: ProposalStatus.PENDING
        });

        emit ProposalCreated(proposalId, msg.sender, ProposalType.ARBITRATION, description);
        return proposalId;
    }

    /**
     * @notice 投票
     * @param proposalId 提案 ID
     * @param support 是否支持
     */
    function vote(uint256 proposalId, bool support) external whenNotPaused {
        Proposal storage proposal = proposals[proposalId];
        
        if (block.timestamp < proposal.startTime || block.timestamp > proposal.endTime) {
            revert ProposalNotActive();
        }
        if (hasVoted[proposalId][msg.sender]) revert AlreadyVoted();

        uint256 votingPower = platformToken.balanceOf(msg.sender);
        if (votingPower == 0) revert InsufficientVotingPower();

        hasVoted[proposalId][msg.sender] = true;
        voteSnapshots[proposalId][msg.sender] = votingPower;

        if (support) {
            proposal.forVotes += votingPower;
        } else {
            proposal.againstVotes += votingPower;
        }

        emit Voted(proposalId, msg.sender, support, votingPower);
    }

    /**
     * @notice 统计投票结果
     */
    function tallyVotes(uint256 proposalId) external {
        Proposal storage proposal = proposals[proposalId];
        if (block.timestamp <= proposal.endTime) revert VotingNotEnded();
        if (proposal.status != ProposalStatus.PENDING) return;

        uint256 totalVotes = proposal.forVotes + proposal.againstVotes;
        uint256 totalSupply = platformToken.totalSupply();
        
        // 检查最低参与率
        bool quorumMet = (totalVotes * 100) >= (totalSupply * quorumPercentage);
        
        // 检查通过门槛
        bool passed = quorumMet && 
            (proposal.forVotes * 10000) >= (totalVotes * passThreshold);

        proposal.status = passed ? ProposalStatus.PASSED : ProposalStatus.REJECTED;
    }

    /**
     * @notice 执行已通过的提案
     */
    function executeProposal(uint256 proposalId) external nonReentrant {
        Proposal storage proposal = proposals[proposalId];
        
        if (proposal.status != ProposalStatus.PASSED) revert ProposalNotPassed();
        if (block.timestamp < proposal.executeAfter) revert TimelockNotExpired();

        proposal.status = ProposalStatus.EXECUTED;

        // 根据提案类型执行
        if (proposal.proposalType == ProposalType.COMMISSION_RATE) {
            uint256 newRate = abi.decode(proposal.data, (uint256));
            taskEscrow.updateCommissionRate(newRate);
        } else if (proposal.proposalType == ProposalType.ARBITRATION) {
            (uint256 taskId, bool agentWins) = abi.decode(proposal.data, (uint256, bool));
            taskEscrow.resolveDispute(taskId, agentWins);
        }
        // 其他类型可以扩展

        emit ProposalExecuted(proposalId);
    }

    /**
     * @notice 取消提案（仅提案者或 Owner）
     */
    function cancelProposal(uint256 proposalId) external {
        Proposal storage proposal = proposals[proposalId];
        require(
            msg.sender == proposal.proposer || msg.sender == owner(),
            "Not authorized"
        );
        require(proposal.status == ProposalStatus.PENDING, "Cannot cancel");

        proposal.status = ProposalStatus.CANCELLED;
        emit ProposalCancelled(proposalId);
    }

    /**
     * @notice 获取提案信息
     */
    function getProposal(uint256 proposalId) external view returns (Proposal memory) {
        return proposals[proposalId];
    }

    /**
     * @notice 检查用户是否可以创建提案
     */
    function canCreateProposal(address user) external view returns (bool) {
        return platformToken.balanceOf(user) >= proposalThreshold;
    }

    /**
     * @notice 更新投票参数（仅 Owner）
     */
    function updateVotingParams(
        uint256 _votingPeriod,
        uint256 _timelockPeriod,
        uint256 _quorumPercentage,
        uint256 _passThreshold,
        uint256 _proposalThreshold
    ) external onlyOwner {
        votingPeriod = _votingPeriod;
        timelockPeriod = _timelockPeriod;
        quorumPercentage = _quorumPercentage;
        passThreshold = _passThreshold;
        proposalThreshold = _proposalThreshold;
    }

    /**
     * @dev nonReentrant modifier implementation
     */
    bool private _locked;
    modifier nonReentrant() {
        require(!_locked, "ReentrancyGuard: reentrant call");
        _locked = true;
        _;
        _locked = false;
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
}
