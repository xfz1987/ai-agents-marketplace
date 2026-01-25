// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PlatformToken
 * @notice ERC20 治理代币，用于 DAO 投票和平台激励
 * @dev 支持燃烧、许可签名，以及任务奖励铸造
 */
contract PlatformToken is ERC20, ERC20Burnable, ERC20Permit, Ownable {
    /// @notice 最大供应量: 1亿枚
    uint256 public constant MAX_SUPPLY = 100_000_000 * 10 ** 18;

    /// @notice 授权的铸造者地址（如 TaskEscrow 合约）
    mapping(address => bool) public minters;

    error MaxSupplyExceeded();
    error NotAuthorizedMinter();

    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);

    constructor(address initialOwner) ERC20("Agent Marketplace Token", "AMT") ERC20Permit("Agent Marketplace Token") Ownable(initialOwner) {
        // 初始铸造 10% 给平台财库
        _mint(initialOwner, 10_000_000 * 10 ** 18);
    }

    /**
     * @notice 添加授权铸造者
     * @param minter 铸造者地址
     */
    function addMinter(address minter) external onlyOwner {
        minters[minter] = true;
        emit MinterAdded(minter);
    }

    /**
     * @notice 移除授权铸造者
     * @param minter 铸造者地址
     */
    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
        emit MinterRemoved(minter);
    }

    /**
     * @notice 铸造代币（仅授权地址可调用）
     * @param to 接收地址
     * @param amount 铸造数量
     */
    function mint(address to, uint256 amount) external {
        if (!minters[msg.sender] && msg.sender != owner()) {
            revert NotAuthorizedMinter();
        }
        if (totalSupply() + amount > MAX_SUPPLY) {
            revert MaxSupplyExceeded();
        }
        _mint(to, amount);
    }
}
