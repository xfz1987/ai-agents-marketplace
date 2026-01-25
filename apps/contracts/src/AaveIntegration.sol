// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "./interfaces/IAavePool.sol";

/**
 * @title AaveIntegration
 * @notice Aave V3 理财集成模块
 * @dev 支持用户将闲置资金存入 Aave 赚取收益
 */
contract AaveIntegration is Ownable, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    /// @notice Aave V3 Pool 合约地址
    IAavePool public aavePool;

    /// @notice 资产 => aToken 映射
    mapping(address => address) public aTokens;

    /// @notice 用户 => 资产 => 存款金额
    mapping(address => mapping(address => uint256)) public userDeposits;

    /// @notice 支持的资产列表
    address[] public supportedAssets;
    mapping(address => bool) public isAssetSupported;

    /// @notice 平台理财管理费率（基点）
    uint256 public managementFeeRate = 50; // 0.5%
    uint256 public constant BASIS_POINTS = 10000;

    /// @notice 推荐码
    uint16 public referralCode = 0;

    error AssetNotSupported();
    error InsufficientBalance();
    error ZeroAmount();

    event Deposited(address indexed user, address indexed asset, uint256 amount);
    event Withdrawn(address indexed user, address indexed asset, uint256 amount, uint256 yield);
    event AssetAdded(address indexed asset, address indexed aToken);
    event ManagementFeeCollected(address indexed asset, uint256 amount);

    constructor(
        address initialOwner,
        address _aavePool
    ) Ownable(initialOwner) {
        aavePool = IAavePool(_aavePool);
    }

    /**
     * @notice 添加支持的资产
     * @param asset 资产地址
     * @param aToken 对应的 aToken 地址
     */
    function addSupportedAsset(address asset, address aToken) external onlyOwner {
        if (!isAssetSupported[asset]) {
            supportedAssets.push(asset);
            isAssetSupported[asset] = true;
        }
        aTokens[asset] = aToken;
        
        // 授权 Aave Pool 最大额度
        IERC20(asset).approve(address(aavePool), type(uint256).max);
        
        emit AssetAdded(asset, aToken);
    }

    /**
     * @notice 存款到 Aave
     * @param asset 资产地址
     * @param amount 存款金额
     */
    function deposit(address asset, uint256 amount) external nonReentrant whenNotPaused {
        if (!isAssetSupported[asset]) revert AssetNotSupported();
        if (amount == 0) revert ZeroAmount();

        // 转入资产
        IERC20(asset).safeTransferFrom(msg.sender, address(this), amount);

        // 记录存款
        userDeposits[msg.sender][asset] += amount;

        // 存入 Aave
        aavePool.supply(asset, amount, address(this), referralCode);

        emit Deposited(msg.sender, asset, amount);
    }

    /**
     * @notice 从 Aave 取款
     * @param asset 资产地址
     * @param amount 取款金额（传 type(uint256).max 表示全部取出）
     */
    function withdraw(address asset, uint256 amount) external nonReentrant whenNotPaused {
        if (!isAssetSupported[asset]) revert AssetNotSupported();
        
        uint256 userDeposit = userDeposits[msg.sender][asset];
        if (userDeposit == 0) revert InsufficientBalance();

        // 如果传入最大值，则取出全部
        uint256 withdrawAmount = amount == type(uint256).max ? userDeposit : amount;
        if (withdrawAmount > userDeposit) revert InsufficientBalance();

        // 计算用户应得的 aToken 份额（包含收益）
        uint256 aTokenBalance = IAToken(aTokens[asset]).balanceOf(address(this));
        uint256 totalDeposits = _getTotalDeposits(asset);
        
        uint256 userShare = (aTokenBalance * userDeposit) / totalDeposits;
        uint256 yieldAmount = userShare > userDeposit ? userShare - userDeposit : 0;
        
        // 计算管理费
        uint256 managementFee = (yieldAmount * managementFeeRate) / BASIS_POINTS;
        uint256 netYield = yieldAmount - managementFee;

        // 更新用户存款记录
        userDeposits[msg.sender][asset] -= withdrawAmount;

        // 从 Aave 取款
        uint256 actualWithdrawn = aavePool.withdraw(asset, withdrawAmount + netYield, msg.sender);

        // 如果有管理费，转给平台
        if (managementFee > 0) {
            aavePool.withdraw(asset, managementFee, owner());
            emit ManagementFeeCollected(asset, managementFee);
        }

        emit Withdrawn(msg.sender, asset, withdrawAmount, netYield);
    }

    /**
     * @notice 获取用户在某资产上的当前余额（本金+收益）
     */
    function getUserBalance(address user, address asset) external view returns (
        uint256 principal,
        uint256 currentValue,
        uint256 yield
    ) {
        principal = userDeposits[user][asset];
        if (principal == 0) return (0, 0, 0);

        uint256 aTokenBalance = IAToken(aTokens[asset]).balanceOf(address(this));
        uint256 totalDeposits = _getTotalDeposits(asset);
        
        if (totalDeposits == 0) return (principal, principal, 0);
        
        currentValue = (aTokenBalance * principal) / totalDeposits;
        yield = currentValue > principal ? currentValue - principal : 0;
    }

    /**
     * @notice 获取某资产的总存款
     */
    function _getTotalDeposits(address asset) internal view returns (uint256 total) {
        // 注意：生产环境应使用更高效的方式追踪总存款
        // 这里简化处理，假设 aToken 余额就是总存款+收益
        return IAToken(aTokens[asset]).balanceOf(address(this));
    }

    /**
     * @notice 获取支持的资产列表
     */
    function getSupportedAssets() external view returns (address[] memory) {
        return supportedAssets;
    }

    /**
     * @notice 更新管理费率
     */
    function updateManagementFeeRate(uint256 newRate) external onlyOwner {
        require(newRate <= 500, "Fee too high"); // 最高 5%
        managementFeeRate = newRate;
    }

    /**
     * @notice 更新 Aave Pool 地址
     */
    function updateAavePool(address newPool) external onlyOwner {
        aavePool = IAavePool(newPool);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
}
