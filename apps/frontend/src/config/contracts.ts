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
    PlatformToken: '0x5fbdb2315678afecb367f032d93f642f64180aa3',
    AgentRegistry: '0xe7f1725e7734ce288f8367e1bb143e90bb3f0512',
    TaskEscrow: '0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0',
    DAOGovernance: '0xcf7ed3acca5a467e9e704c703e8d87f634fb0fc9',
    AaveIntegration: '0xdc64a140aa3e981100a9beca4e685f962f0cf6c9',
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
