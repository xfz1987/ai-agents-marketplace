// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "./AgentRegistry.sol";
import "./PlatformToken.sol";

/**
 * @title TaskEscrow
 * @notice 任务托管、撮合与结算核心合约
 * @dev 处理任务生命周期：创建 → 接单 → 完成/争议 → 结算
 */
contract TaskEscrow is ReentrancyGuard, Ownable, Pausable {
    using SafeERC20 for IERC20;

    /// @notice 任务状态
    enum TaskStatus {
        OPEN,           // 开放中，等待 Agent 接单
        IN_PROGRESS,    // 进行中
        COMPLETED,      // 已完成
        DISPUTED,       // 争议中
        CANCELLED       // 已取消
    }

    /// @notice 支持的支付代币
    enum PaymentToken {
        ETH,
        USDT,
        USDC
    }

    /// @notice 任务结构体
    struct Task {
        uint256 id;
        address employer;           // 雇主
        address agent;              // 承接的 Agent
        uint256 budget;             // 预算金额
        PaymentToken paymentToken;  // 支付代币类型
        string metadataURI;         // IPFS 任务详情链接
        TaskStatus status;
        uint256 deadline;           // 截止时间
        uint256 createdAt;
        uint256 completedAt;
    }

    /// @notice 任务 ID 计数器
    uint256 public taskCounter;

    /// @notice 任务 ID => 任务信息
    mapping(uint256 => Task) public tasks;

    /// @notice 平台佣金率（基点，500 = 5%）
    uint256 public commissionRate = 500;
    uint256 public constant MAX_COMMISSION_RATE = 1000; // 最大 10%
    uint256 public constant BASIS_POINTS = 10000;

    /// @notice 累计平台收入
    uint256 public platformEarningsETH;
    mapping(address => uint256) public platformEarningsToken;

    /// @notice 支持的 ERC20 代币地址
    mapping(PaymentToken => address) public supportedTokens;

    /// @notice 关联合约
    AgentRegistry public agentRegistry;
    PlatformToken public platformToken;
    address public daoGovernance;

    /// @notice Agent 任务奖励代币数量（每完成一个任务）
    uint256 public taskRewardAmount = 10 * 10 ** 18; // 10 AMT

    error InvalidBudget();
    error InvalidDeadline();
    error TaskNotOpen();
    error TaskNotInProgress();
    error NotEmployer();
    error NotAgent();
    error AgentNotRegistered();
    error TransferFailed();
    error TaskAlreadyAccepted();
    error OnlyDAO();
    error InvalidCommissionRate();

    event TaskCreated(
        uint256 indexed taskId,
        address indexed employer,
        uint256 budget,
        PaymentToken paymentToken,
        uint256 deadline
    );
    event TaskAccepted(uint256 indexed taskId, address indexed agent);
    event TaskCompleted(uint256 indexed taskId, uint256 agentPayment, uint256 commission);
    event TaskCancelled(uint256 indexed taskId);
    event TaskDisputed(uint256 indexed taskId);
    event DisputeResolved(uint256 indexed taskId, bool agentWins);
    event CommissionRateUpdated(uint256 newRate);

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

    modifier onlyAgent(uint256 taskId) {
        if (tasks[taskId].agent != msg.sender) revert NotAgent();
        _;
    }

    modifier onlyDAO() {
        if (msg.sender != daoGovernance) revert OnlyDAO();
        _;
    }

    /**
     * @notice 设置 DAO 治理合约地址
     */
    function setDAOGovernance(address _daoGovernance) external onlyOwner {
        daoGovernance = _daoGovernance;
    }

    /**
     * @notice 设置支持的 ERC20 代币地址
     */
    function setSupportedToken(PaymentToken tokenType, address tokenAddress) external onlyOwner {
        supportedTokens[tokenType] = tokenAddress;
    }

    /**
     * @notice 更新佣金率（仅 DAO 可调用）
     */
    function updateCommissionRate(uint256 newRate) external onlyDAO {
        if (newRate > MAX_COMMISSION_RATE) revert InvalidCommissionRate();
        commissionRate = newRate;
        emit CommissionRateUpdated(newRate);
    }

    /**
     * @notice 创建任务（ETH 支付）
     * @param metadataURI 任务详情 IPFS 链接
     * @param deadline 截止时间戳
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
            agent: address(0),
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
     * @notice 创建任务（ERC20 支付）
     * @param tokenType 支付代币类型
     * @param amount 预算金额
     * @param metadataURI 任务详情 IPFS 链接
     * @param deadline 截止时间戳
     */
    function createTaskToken(
        PaymentToken tokenType,
        uint256 amount,
        string calldata metadataURI,
        uint256 deadline
    ) external whenNotPaused returns (uint256) {
        if (amount == 0) revert InvalidBudget();
        if (deadline <= block.timestamp) revert InvalidDeadline();
        
        address tokenAddress = supportedTokens[tokenType];
        IERC20(tokenAddress).safeTransferFrom(msg.sender, address(this), amount);

        uint256 taskId = ++taskCounter;
        tasks[taskId] = Task({
            id: taskId,
            employer: msg.sender,
            agent: address(0),
            budget: amount,
            paymentToken: tokenType,
            metadataURI: metadataURI,
            status: TaskStatus.OPEN,
            deadline: deadline,
            createdAt: block.timestamp,
            completedAt: 0
        });

        emit TaskCreated(taskId, msg.sender, amount, tokenType, deadline);
        return taskId;
    }

    /**
     * @notice Agent 接受任务
     * @param taskId 任务 ID
     */
    function acceptTask(uint256 taskId) external whenNotPaused {
        Task storage task = tasks[taskId];
        if (task.status != TaskStatus.OPEN) revert TaskNotOpen();
        if (!agentRegistry.isAgentActive(msg.sender)) revert AgentNotRegistered();

        task.agent = msg.sender;
        task.status = TaskStatus.IN_PROGRESS;

        emit TaskAccepted(taskId, msg.sender);
    }

    /**
     * @notice 雇主确认任务完成，触发结算
     * @param taskId 任务 ID
     */
    function completeTask(uint256 taskId) external nonReentrant onlyEmployer(taskId) {
        Task storage task = tasks[taskId];
        if (task.status != TaskStatus.IN_PROGRESS) revert TaskNotInProgress();

        // Effects
        task.status = TaskStatus.COMPLETED;
        task.completedAt = block.timestamp;

        // 计算佣金和 Agent 收入
        uint256 commission = (task.budget * commissionRate) / BASIS_POINTS;
        uint256 agentPayment = task.budget - commission;

        // Interactions
        _processPayment(task.agent, agentPayment, task.paymentToken);
        _recordPlatformEarnings(commission, task.paymentToken);

        // 更新 Agent 统计并发放奖励
        agentRegistry.recordTaskCompletion(task.agent, agentPayment);
        
        // 铸造奖励代币给 Agent
        if (taskRewardAmount > 0) {
            platformToken.mint(task.agent, taskRewardAmount);
        }

        emit TaskCompleted(taskId, agentPayment, commission);
    }

    /**
     * @notice 取消任务（仅 OPEN 状态）
     */
    function cancelTask(uint256 taskId) external nonReentrant onlyEmployer(taskId) {
        Task storage task = tasks[taskId];
        if (task.status != TaskStatus.OPEN) revert TaskNotOpen();

        task.status = TaskStatus.CANCELLED;

        // 退还预算
        _processPayment(task.employer, task.budget, task.paymentToken);

        emit TaskCancelled(taskId);
    }

    /**
     * @notice 发起争议（雇主或 Agent 可调用）
     */
    function raiseDispute(uint256 taskId) external {
        Task storage task = tasks[taskId];
        if (task.status != TaskStatus.IN_PROGRESS) revert TaskNotInProgress();
        if (msg.sender != task.employer && msg.sender != task.agent) {
            revert NotEmployer();
        }

        task.status = TaskStatus.DISPUTED;
        emit TaskDisputed(taskId);
    }

    /**
     * @notice 解决争议（仅 DAO 可调用）
     * @param taskId 任务 ID
     * @param agentWins Agent 是否胜诉
     */
    function resolveDispute(uint256 taskId, bool agentWins) external nonReentrant onlyDAO {
        Task storage task = tasks[taskId];
        require(task.status == TaskStatus.DISPUTED, "Not disputed");

        if (agentWins) {
            // Agent 胜诉：正常结算
            task.status = TaskStatus.COMPLETED;
            uint256 commission = (task.budget * commissionRate) / BASIS_POINTS;
            uint256 agentPayment = task.budget - commission;
            
            _processPayment(task.agent, agentPayment, task.paymentToken);
            _recordPlatformEarnings(commission, task.paymentToken);
            agentRegistry.recordTaskCompletion(task.agent, agentPayment);
        } else {
            // 雇主胜诉：退还预算
            task.status = TaskStatus.CANCELLED;
            _processPayment(task.employer, task.budget, task.paymentToken);
        }

        emit DisputeResolved(taskId, agentWins);
    }

    /**
     * @notice 处理支付
     */
    function _processPayment(address to, uint256 amount, PaymentToken tokenType) internal {
        if (tokenType == PaymentToken.ETH) {
            (bool success, ) = payable(to).call{value: amount}("");
            if (!success) revert TransferFailed();
        } else {
            address tokenAddress = supportedTokens[tokenType];
            IERC20(tokenAddress).safeTransfer(to, amount);
        }
    }

    /**
     * @notice 记录平台收入
     */
    function _recordPlatformEarnings(uint256 amount, PaymentToken tokenType) internal {
        if (tokenType == PaymentToken.ETH) {
            platformEarningsETH += amount;
        } else {
            address tokenAddress = supportedTokens[tokenType];
            platformEarningsToken[tokenAddress] += amount;
        }
    }

    /**
     * @notice 提取平台 ETH 收入
     */
    function withdrawPlatformEarningsETH() external onlyOwner nonReentrant {
        uint256 amount = platformEarningsETH;
        platformEarningsETH = 0;
        (bool success, ) = payable(owner()).call{value: amount}("");
        if (!success) revert TransferFailed();
    }

    /**
     * @notice 提取平台 ERC20 收入
     */
    function withdrawPlatformEarningsToken(address token) external onlyOwner {
        uint256 amount = platformEarningsToken[token];
        platformEarningsToken[token] = 0;
        IERC20(token).safeTransfer(owner(), amount);
    }

    /**
     * @notice 获取任务信息
     */
    function getTask(uint256 taskId) external view returns (Task memory) {
        return tasks[taskId];
    }

    /**
     * @notice 暂停/恢复合约
     */
    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    receive() external payable {}
}
