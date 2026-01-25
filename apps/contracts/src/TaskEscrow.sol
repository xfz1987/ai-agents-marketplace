// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import '@openzeppelin/contracts/utils/ReentrancyGuard.sol';
import '@openzeppelin/contracts/access/Ownable.sol';
import '@openzeppelin/contracts/utils/Pausable.sol';
import '@openzeppelin/contracts/token/ERC20/IERC20.sol';
import '@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol';
import './AgentRegistry.sol';
import './PlatformToken.sol';

/**
 * @title TaskEscrow
 * @notice 任务托管、撮合与结算核心合约
 * @dev 升级版：记录承接任务的 Agent ID
 */
contract TaskEscrow is ReentrancyGuard, Ownable, Pausable {
  using SafeERC20 for IERC20;

  enum TaskStatus {
    OPEN,
    IN_PROGRESS,
    COMPLETED,
    DISPUTED,
    CANCELLED
  }
  enum PaymentToken {
    ETH,
    USDT,
    USDC
  }

  struct Task {
    uint256 id;
    address employer;
    uint256 agentId; // 承接任务的 Agent ID
    uint256 budget;
    PaymentToken paymentToken;
    string metadataURI;
    TaskStatus status;
    uint256 deadline;
    uint256 createdAt;
    uint256 completedAt;
  }

  uint256 public taskCounter;
  mapping(uint256 => Task) public tasks;

  uint256 public commissionRate = 500; // 5%
  uint256 public constant MAX_COMMISSION_RATE = 1000; // 10%
  uint256 public constant BASIS_POINTS = 10000;

  /**
   * @notice 更新佣金率（仅 DAO 可调用）
   */
  function updateCommissionRate(uint256 newRate) external onlyDAO {
    if (newRate > MAX_COMMISSION_RATE) revert InvalidBudget(); // 使用现有的错误 ID
    commissionRate = newRate;
  }

  uint256 public platformEarningsETH;
  mapping(address => uint256) public platformEarningsToken;
  mapping(PaymentToken => address) public supportedTokens;

  AgentRegistry public agentRegistry;
  PlatformToken public platformToken;
  address public daoGovernance;
  uint256 public taskRewardAmount = 10 * 10 ** 18;

  error InvalidBudget();
  error InvalidDeadline();
  error TaskNotOpen();
  error TaskNotInProgress();
  error NotEmployer();
  error NotAgentOwner();
  error AgentNotActive();
  error TransferFailed();
  error OnlyDAO();

  event TaskCreated(
    uint256 indexed taskId,
    address indexed employer,
    uint256 budget,
    PaymentToken paymentToken,
    uint256 deadline
  );
  event TaskAccepted(
    uint256 indexed taskId,
    uint256 indexed agentId,
    address indexed owner
  );
  event TaskCompleted(
    uint256 indexed taskId,
    uint256 agentPayment,
    uint256 commission
  );
  event DisputeResolved(uint256 indexed taskId, bool agentWins);

  constructor(
    address initialOwner,
    address _agentRegistry,
    address _platformToken
  ) Ownable(initialOwner) {
    agentRegistry = AgentRegistry(_agentRegistry);
    platformToken = PlatformToken(_platformToken);
  }

  modifier onlyEmployer(uint256 taskId) {
    if (tasks[taskId].employer != msg.sender) revert NotEmployer();
    _;
  }

  modifier onlyAgentOwner(uint256 taskId) {
    uint256 agentId = tasks[taskId].agentId;
    AgentRegistry.Agent memory agent = agentRegistry.getAgentInfo(agentId);
    if (agent.owner != msg.sender) revert NotAgentOwner();
    _;
  }

  modifier onlyDAO() {
    if (msg.sender != daoGovernance) revert OnlyDAO();
    _;
  }

  function setDAOGovernance(address _daoGovernance) external onlyOwner {
    daoGovernance = _daoGovernance;
  }
  function setSupportedToken(
    PaymentToken tokenType,
    address tokenAddress
  ) external onlyOwner {
    supportedTokens[tokenType] = tokenAddress;
  }

  /**
   * @notice 创建任务（ETH）
   */
  function createTaskETH(
    string calldata metadataURI,
    uint256 deadline
  ) external payable whenNotPaused returns (uint256) {
    if (msg.value == 0) revert InvalidBudget();
    if (deadline <= block.timestamp) revert InvalidDeadline();

    uint256 taskId = ++taskCounter;
    tasks[taskId] = Task({
      id: taskId,
      employer: msg.sender,
      agentId: 0,
      budget: msg.value,
      paymentToken: PaymentToken.ETH,
      metadataURI: metadataURI,
      status: TaskStatus.OPEN,
      deadline: deadline,
      createdAt: block.timestamp,
      completedAt: 0
    });

    emit TaskCreated(taskId, msg.sender, msg.value, PaymentToken.ETH, deadline);
    return taskId;
  }

  /**
   * @notice Agent 接受任务
   * @param taskId 任务 ID
   * @param agentId 执行任务的 Agent ID（必须由 msg.sender 拥有）
   */
  function acceptTask(uint256 taskId, uint256 agentId) external whenNotPaused {
    Task storage task = tasks[taskId];
    if (task.status != TaskStatus.OPEN) revert TaskNotOpen();

    AgentRegistry.Agent memory agent = agentRegistry.getAgentInfo(agentId);
    if (agent.owner != msg.sender) revert NotAgentOwner();
    if (!agent.isActive) revert AgentNotActive();

    task.agentId = agentId;
    task.status = TaskStatus.IN_PROGRESS;

    emit TaskAccepted(taskId, agentId, msg.sender);
  }

  /**
   * @notice 完成任务结算
   */
  function completeTask(
    uint256 taskId
  ) external nonReentrant onlyEmployer(taskId) {
    Task storage task = tasks[taskId];
    if (task.status != TaskStatus.IN_PROGRESS) revert TaskNotInProgress();

    task.status = TaskStatus.COMPLETED;
    task.completedAt = block.timestamp;

    uint256 commission = (task.budget * commissionRate) / BASIS_POINTS;
    uint256 agentPayment = task.budget - commission;

    AgentRegistry.Agent memory agent = agentRegistry.getAgentInfo(task.agentId);

    _processPayment(agent.owner, agentPayment, task.paymentToken);
    _recordPlatformEarnings(commission, task.paymentToken);

    agentRegistry.recordTaskCompletion(task.agentId, agentPayment);

    if (taskRewardAmount > 0) {
      platformToken.mint(agent.owner, taskRewardAmount);
    }

    emit TaskCompleted(taskId, agentPayment, commission);
  }

  /**
   * @notice 争议处理
   */
  function resolveDispute(
    uint256 taskId,
    bool agentWins
  ) external nonReentrant onlyDAO {
    Task storage task = tasks[taskId];
    if (task.status != TaskStatus.DISPUTED) revert TaskNotInProgress();

    if (agentWins) {
      task.status = TaskStatus.COMPLETED;
      uint256 commission = (task.budget * commissionRate) / BASIS_POINTS;
      uint256 agentPayment = task.budget - commission;
      AgentRegistry.Agent memory agent = agentRegistry.getAgentInfo(
        task.agentId
      );

      _processPayment(agent.owner, agentPayment, task.paymentToken);
      _recordPlatformEarnings(commission, task.paymentToken);
      agentRegistry.recordTaskCompletion(task.agentId, agentPayment);
    } else {
      task.status = TaskStatus.CANCELLED;
      _processPayment(task.employer, task.budget, task.paymentToken);
    }

    emit DisputeResolved(taskId, agentWins);
  }

  function _processPayment(
    address to,
    uint256 amount,
    PaymentToken tokenType
  ) internal {
    if (tokenType == PaymentToken.ETH) {
      (bool success, ) = payable(to).call{ value: amount }('');
      if (!success) revert TransferFailed();
    } else {
      address tokenAddress = supportedTokens[tokenType];
      IERC20(tokenAddress).safeTransfer(to, amount);
    }
  }

  function _recordPlatformEarnings(
    uint256 amount,
    PaymentToken tokenType
  ) internal {
    if (tokenType == PaymentToken.ETH) {
      platformEarningsETH += amount;
    } else {
      address tokenAddress = supportedTokens[tokenType];
      platformEarningsToken[tokenAddress] += amount;
    }
  }

  function withdrawPlatformEarningsETH() external onlyOwner nonReentrant {
    uint256 amount = platformEarningsETH;
    platformEarningsETH = 0;
    (bool success, ) = payable(owner()).call{ value: amount }('');
    if (!success) revert TransferFailed();
  }

  function getTask(uint256 taskId) external view returns (Task memory) {
    return tasks[taskId];
  }
  function pause() external onlyOwner {
    _pause();
  }
  function unpause() external onlyOwner {
    _unpause();
  }
  receive() external payable {}
}
