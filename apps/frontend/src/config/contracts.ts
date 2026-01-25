/**
 * 合约地址配置
 * 根据不同网络 chainId 配置相应的合约地址
 */

export type ContractAddresses = {
  PlatformToken: `0x${string}`;
  AgentRegistry: `0x${string}`;
  TaskEscrow: `0x${string}`;
  DAOGovernance: `0x${string}`;
  AaveIntegration: `0x${string}`;
};

export type SupportedChainId = 31337 | 11155111;

/**
 * 各网络合约地址配置
 */
export const CONTRACT_ADDRESSES: Record<SupportedChainId, ContractAddresses> = {
  // Localhost (Anvil/Hardhat)
  31337: {
    PlatformToken: '0x8464135c8F25Da09e49BC8782676a84730C318bC',
    AgentRegistry: '0x71C95911E9a5D330f4D621842EC243EE1343292e',
    TaskEscrow: '0x948B3c65b89DF0B4894ABE91E6D02FE579834F8F',
    DAOGovernance: '0x712516e61C8B383dF4A63CFe83d7701Bce54B03e',
    AaveIntegration: '0xbCF26943C0197d2eE0E5D05c716Be60cc2761508',
  },
  // Sepolia Testnet (需要部署后更新地址)
  11155111: {
    PlatformToken: '0x0000000000000000000000000000000000000000',
    AgentRegistry: '0x0000000000000000000000000000000000000000',
    TaskEscrow: '0x0000000000000000000000000000000000000000',
    DAOGovernance: '0x0000000000000000000000000000000000000000',
    AaveIntegration: '0x0000000000000000000000000000000000000000',
  },
} as const;

/**
 * 根据 chainId 获取合约地址
 * @param chainId 链 ID
 * @returns 合约地址配置，如果不支持则返回 undefined
 */
export function getContractAddresses(
  chainId: number
): ContractAddresses | undefined {
  return CONTRACT_ADDRESSES[chainId as SupportedChainId];
}

/**
 * 获取指定合约地址
 * @param chainId 链 ID
 * @param contractName 合约名称
 * @returns 合约地址，如果不支持则返回 undefined
 */
export function getContractAddress<K extends keyof ContractAddresses>(
  chainId: number,
  contractName: K
): ContractAddresses[K] | undefined {
  const addresses = getContractAddresses(chainId);
  return addresses?.[contractName];
}

/**
 * 默认 chainId（本地开发）
 */
export const DEFAULT_CHAIN_ID: SupportedChainId = 31337;
