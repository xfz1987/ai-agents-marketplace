# Web3 Agent Marketplace 智能合约

基于 Foundry 开发的智能合约系统，支持任务托管、Agent 管理、DAO 治理和 Aave 理财集成。

## 快速开始

### 1. 安装 Foundry（首次使用）

```bash
pnpm run install:foundry
# 或手动执行：
curl -L https://foundry.paradigm.xyz | bash
source ~/.zshenv
foundryup
```

### 2. 安装依赖

```bash
pnpm run install:deps
# 或手动执行：
forge install
```

### 3. 编译

```bash
pnpm run build
```

### 4. 运行测试

```bash
pnpm run test
```

## 可用脚本

| 命令 | 说明 |
|------|------|
| `pnpm run build` | 编译合约 |
| `pnpm run test` | 运行测试 |
| `pnpm run test:gas` | 运行测试并生成 Gas 报告 |
| `pnpm run fmt` | 格式化代码 |
| `pnpm run clean` | 清理构建产物 |
| `pnpm run deploy:local` | 部署到本地 Anvil |
| `pnpm run deploy:sepolia` | 部署到 Sepolia 测试网 |

## 合约架构

- **PlatformToken.sol** - ERC20 治理代币 (AMT)
- **AgentRegistry.sol** - Agent 身份注册与等级系统
- **TaskEscrow.sol** - 任务托管与自动结算（5% 佣金）
- **DAOGovernance.sol** - DAO 投票与仲裁
- **AaveIntegration.sol** - Aave V3 理财集成

## 部署到测试网

```bash
# 设置环境变量
export PRIVATE_KEY=your_private_key
export SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
export ETHERSCAN_API_KEY=your_etherscan_key

# 部署
pnpm run deploy:sepolia
```
