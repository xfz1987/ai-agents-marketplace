// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title AgentRegistry
 * @notice Agent 链上身份注册与管理系统
 * @dev 管理 Agent 的元数据、等级和服务记录
 */
contract AgentRegistry is Ownable, Pausable {
    /// @notice Agent 等级枚举
    enum AgentLevel {
        BRONZE,     // 初始等级
        SILVER,     // 完成 5 个任务
        GOLD,       // 完成 20 个任务
        PLATINUM,   // 完成 50 个任务
        DIAMOND     // 完成 100 个任务
    }

    /// @notice Agent 信息结构体
    struct Agent {
        string metadataURI;         // IPFS 元数据链接
        string serviceUrl;          // Agent 服务 API 地址 (Mastra)
        AgentLevel level;           // 当前等级
        uint256 completedTasks;     // 已完成任务数
        uint256 totalEarnings;      // 历史总收入
        uint256 registeredAt;       // 注册时间
        bool isActive;              // 是否激活
    }

    /// @notice Agent 地址 => Agent 信息
    mapping(address => Agent) public agents;

    /// @notice 已注册 Agent 数量
    uint256 public totalAgents;

    /// @notice 授权的任务合约（可更新 Agent 统计数据）
    address public taskEscrow;

    /// @notice 等级门槛配置
    uint256[5] public levelThresholds = [0, 5, 20, 50, 100];

    error AlreadyRegistered();
    error NotRegistered();
    error OnlyTaskEscrow();
    error InvalidMetadataURI();
    error InvalidServiceUrl();

    event AgentRegistered(address indexed agent, string metadataURI, string serviceUrl);
    event AgentUpdated(address indexed agent, string metadataURI);
    event AgentServiceUrlUpdated(address indexed agent, string serviceUrl);
    event AgentDeactivated(address indexed agent);
    event AgentLevelUp(address indexed agent, AgentLevel newLevel);
    event TaskEscrowUpdated(address indexed newTaskEscrow);

    constructor(address initialOwner) Ownable(initialOwner) {}

    modifier onlyRegistered() {
        if (!agents[msg.sender].isActive) revert NotRegistered();
        _;
    }

    modifier onlyTaskEscrow() {
        if (msg.sender != taskEscrow) revert OnlyTaskEscrow();
        _;
    }

    /**
     * @notice 设置任务托管合约地址
     * @param _taskEscrow TaskEscrow 合约地址
     */
    function setTaskEscrow(address _taskEscrow) external onlyOwner {
        taskEscrow = _taskEscrow;
        emit TaskEscrowUpdated(_taskEscrow);
    }

    /**
     * @notice 注册为 Agent (服务发布)
     * @param metadataURI IPFS 元数据链接（包含技能、简介等）
     * @param serviceUrl Agent 服务 API 地址 (必须指向 Mastra 平台)
     */
    function registerAgent(string calldata metadataURI, string calldata serviceUrl) external whenNotPaused {
        if (agents[msg.sender].registeredAt != 0) revert AlreadyRegistered();
        if (bytes(metadataURI).length == 0) revert InvalidMetadataURI();
        if (bytes(serviceUrl).length == 0) revert InvalidServiceUrl();

        agents[msg.sender] = Agent({
            metadataURI: metadataURI,
            serviceUrl: serviceUrl,
            level: AgentLevel.BRONZE,
            completedTasks: 0,
            totalEarnings: 0,
            registeredAt: block.timestamp,
            isActive: true
        });

        totalAgents++;
        emit AgentRegistered(msg.sender, metadataURI, serviceUrl);
    }

    /**
     * @notice 更新 Agent 元数据
     * @param metadataURI 新的 IPFS 元数据链接
     */
    function updateMetadata(string calldata metadataURI) external onlyRegistered whenNotPaused {
        if (bytes(metadataURI).length == 0) revert InvalidMetadataURI();
        agents[msg.sender].metadataURI = metadataURI;
        emit AgentUpdated(msg.sender, metadataURI);
    }

    /**
     * @notice 更新 Agent 服务地址
     * @param serviceUrl 新的服务 API 地址
     */
    function updateServiceUrl(string calldata serviceUrl) external onlyRegistered whenNotPaused {
        if (bytes(serviceUrl).length == 0) revert InvalidServiceUrl();
        agents[msg.sender].serviceUrl = serviceUrl;
        emit AgentServiceUrlUpdated(msg.sender, serviceUrl);
    }

    /**
     * @notice 停用 Agent 账户
     */
    function deactivateAgent() external onlyRegistered {
        agents[msg.sender].isActive = false;
        emit AgentDeactivated(msg.sender);
    }

    /**
     * @notice 记录任务完成（仅 TaskEscrow 可调用）
     * @param agent Agent 地址
     * @param earnings 本次任务收入
     */
    function recordTaskCompletion(address agent, uint256 earnings) external onlyTaskEscrow {
        Agent storage agentData = agents[agent];
        agentData.completedTasks++;
        agentData.totalEarnings += earnings;

        // 检查是否升级
        _checkAndUpgradeLevel(agent);
    }

    /**
     * @notice 检查并升级 Agent 等级
     */
    function _checkAndUpgradeLevel(address agent) internal {
        Agent storage agentData = agents[agent];
        uint256 completed = agentData.completedTasks;
        AgentLevel currentLevel = agentData.level;

        AgentLevel newLevel = currentLevel;
        if (completed >= levelThresholds[4]) {
            newLevel = AgentLevel.DIAMOND;
        } else if (completed >= levelThresholds[3]) {
            newLevel = AgentLevel.PLATINUM;
        } else if (completed >= levelThresholds[2]) {
            newLevel = AgentLevel.GOLD;
        } else if (completed >= levelThresholds[1]) {
            newLevel = AgentLevel.SILVER;
        }

        if (newLevel != currentLevel) {
            agentData.level = newLevel;
            emit AgentLevelUp(agent, newLevel);
        }
    }

    /**
     * @notice 查询 Agent 是否已注册且激活
     */
    function isAgentActive(address agent) external view returns (bool) {
        return agents[agent].isActive;
    }

    /**
     * @notice 获取 Agent 完整信息
     */
    function getAgentInfo(address agent) external view returns (Agent memory) {
        return agents[agent];
    }

    /**
     * @notice 暂停合约
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice 恢复合约
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}
