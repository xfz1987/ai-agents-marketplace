// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IAavePool
 * @notice Aave V3 Pool 接口简化版
 */
interface IAavePool {
    /**
     * @notice 存款
     * @param asset 资产地址
     * @param amount 存款金额
     * @param onBehalfOf 代表谁存款
     * @param referralCode 推荐码
     */
    function supply(
        address asset,
        uint256 amount,
        address onBehalfOf,
        uint16 referralCode
    ) external;

    /**
     * @notice 取款
     * @param asset 资产地址
     * @param amount 取款金额
     * @param to 接收地址
     * @return 实际取款金额
     */
    function withdraw(
        address asset,
        uint256 amount,
        address to
    ) external returns (uint256);

    /**
     * @notice 获取用户账户数据
     */
    function getUserAccountData(address user) external view returns (
        uint256 totalCollateralBase,
        uint256 totalDebtBase,
        uint256 availableBorrowsBase,
        uint256 currentLiquidationThreshold,
        uint256 ltv,
        uint256 healthFactor
    );
}

/**
 * @title IAToken
 * @notice Aave aToken 接口
 */
interface IAToken {
    function balanceOf(address account) external view returns (uint256);
    function scaledBalanceOf(address user) external view returns (uint256);
}
