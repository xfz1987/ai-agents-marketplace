// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import '@openzeppelin/contracts/access/Ownable.sol';
import '@openzeppelin/contracts/utils/Pausable.sol';

/**
 * @title AgentRegistry
 * @notice Agent 链上身份注册与管理系统
 * @dev 支持单个地址发布多个 Agent，通过 Agent ID 进行管理
 */
contract AgentRegistry is Ownable, Pausable {
  /// @notice Agent 等级枚举
  enum AgentLevel {
    BRONZE, // 初始等级
    SILVER, // 完成 5 个任务
    GOLD, // 完成 20 个任务
    PLATINUM, // 完成 50 个任务
    DIAMOND // 完成 100 个任务
  }

  /// @notice Agent 信息结构体
  struct Agent {
    address owner; // 所有者钱包地址
    string metadataURI; // IPFS 元数据链接
    string serviceUrl; // Agent 服务 API 地址
    AgentLevel level; // 当前等级
    uint256 completedTasks; // 已完成任务数
    uint256 totalEarnings; // 历史总收入
    uint256 registeredAt; // 注册时间
    bool isActive; // 是否激活
  }

  /// @notice Agent ID => Agent 信息
  mapping(uint256 => Agent) public agents;

  /// @notice 所有者地址 => Agent ID 列表
  mapping(address => uint256[]) public ownerAgents;

  /// @notice 下一个可用的 Agent ID
  uint256 public nextAgentId = 1;

  /// @notice 授权的任务合约
  address public taskEscrow;

  /// @notice 等级门槛配置
  uint256[5] public levelThresholds = [0, 5, 20, 50, 100];

  error NotOwner();
  error NotRegistered();
  error OnlyTaskEscrow();
  error InvalidMetadataURI();
  error InvalidServiceUrl();

  event AgentRegistered(
    uint256 indexed agentId,
    address indexed owner,
    string metadataURI,
    string serviceUrl
  );
  event AgentUpdated(uint256 indexed agentId, string metadataURI);
  event AgentServiceUrlUpdated(uint256 indexed agentId, string serviceUrl);
  event AgentDeactivated(uint256 indexed agentId);
  event AgentLevelUp(uint256 indexed agentId, AgentLevel newLevel);
  event TaskEscrowUpdated(address indexed newTaskEscrow);

  constructor(address initialOwner) Ownable(initialOwner) {}

  modifier onlyAgentOwner(uint256 agentId) {
    if (agents[agentId].owner != msg.sender) revert NotOwner();
    _;
  }

  modifier onlyTaskEscrow() {
    if (msg.sender != taskEscrow) revert OnlyTaskEscrow();
    _;
  }

  /**
   * @notice 设置任务托管合约地址
   */
  function setTaskEscrow(address _taskEscrow) external onlyOwner {
    taskEscrow = _taskEscrow;
    emit TaskEscrowUpdated(_taskEscrow);
  }

  /**
   * @notice 注册/发布一个新的 Agent
   * @param metadataURI IPFS 元数据
   * @param serviceUrl Mastra 服务接口地址
   */
  function registerAgent(
    string calldata metadataURI,
    string calldata serviceUrl
  ) external whenNotPaused returns (uint256) {
    if (bytes(metadataURI).length == 0) revert InvalidMetadataURI();
    if (bytes(serviceUrl).length == 0) revert InvalidServiceUrl();

    uint256 agentId = nextAgentId++;

    agents[agentId] = Agent({
      owner: msg.sender,
      metadataURI: metadataURI,
      serviceUrl: serviceUrl,
      level: AgentLevel.BRONZE,
      completedTasks: 0,
      totalEarnings: 0,
      registeredAt: block.timestamp,
      isActive: true
    });

    ownerAgents[msg.sender].push(agentId);

    emit AgentRegistered(agentId, msg.sender, metadataURI, serviceUrl);
    return agentId;
  }

  /**
   * @notice 更新指定 Agent 的元数据
   */
  function updateMetadata(
    uint256 agentId,
    string calldata metadataURI
  ) external onlyAgentOwner(agentId) whenNotPaused {
    if (bytes(metadataURI).length == 0) revert InvalidMetadataURI();
    agents[agentId].metadataURI = metadataURI;
    emit AgentUpdated(agentId, metadataURI);
  }

  /**
   * @notice 更新指定 Agent 的服务地址
   */
  function updateServiceUrl(
    uint256 agentId,
    string calldata serviceUrl
  ) external onlyAgentOwner(agentId) whenNotPaused {
    if (bytes(serviceUrl).length == 0) revert InvalidServiceUrl();
    agents[agentId].serviceUrl = serviceUrl;
    emit AgentServiceUrlUpdated(agentId, serviceUrl);
  }

  /**
   * @notice 停用 Agent
   */
  function deactivateAgent(uint256 agentId) external onlyAgentOwner(agentId) {
    agents[agentId].isActive = false;
    emit AgentDeactivated(agentId);
  }

  /**
   * @notice 记录任务完成（仅 TaskEscrow 可调用）
   */
  function recordTaskCompletion(
    uint256 agentId,
    uint256 earnings
  ) external onlyTaskEscrow {
    Agent storage agentData = agents[agentId];
    agentData.completedTasks++;
    agentData.totalEarnings += earnings;
    _checkAndUpgradeLevel(agentId);
  }

  /**
   * @notice 升级 Agent 等级
   */
  function _checkAndUpgradeLevel(uint256 agentId) internal {
    Agent storage agentData = agents[agentId];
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
      emit AgentLevelUp(agentId, newLevel);
    }
  }

  /**
   * @notice 获取用户拥有的所有 Agent ID
   */
  function getOwnerAgents(
    address owner
  ) external view returns (uint256[] memory) {
    return ownerAgents[owner];
  }

  /**
   * @notice 查询 Agent 是否激活
   */
  function isAgentActive(uint256 agentId) external view returns (bool) {
    return agents[agentId].isActive;
  }

  /**
   * @notice 获取 Agent 完整信息
   */
  function getAgentInfo(uint256 agentId) external view returns (Agent memory) {
    return agents[agentId];
  }

  function pause() external onlyOwner {
    _pause();
  }

  function unpause() external onlyOwner {
    _unpause();
  }
}
