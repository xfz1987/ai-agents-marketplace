# Backend Logic & Architecture Design

基于 PRD 和更新后的 Prisma Schema，以下是 Web3 Agent Marketplace 的后端逻辑设计。

## 1. 模块架构 (NestJS)

项目采用模块化单体架构，核心模块如下：

```text
src/
├── auth/           # 认证模块 (Web3 签名登录)
├── users/          # 用户管理 (Profile, Agent 档案)
├── tasks/          # 任务核心业务 (CRUD, 状态流转, 撮合)
├── transactions/   # 链上交易记录与监听
├── defi/           # Aave 理财集成逻辑
├── governance/     # DAO 治理与仲裁
├── common/         # 通用组件 (Guards, Decorators, Scalars)
└── app.module.ts
```

## 2. 核心业务逻辑

### 2.1 Auth Module (Web3 Login)

**逻辑流程**：

1.  **Get Nonce**: 前端请求 `/auth/nonce`，后端为该钱包地址生成随机 Nonce 并存入 DB。
2.  **Verify Signature**: 前端使用钱包对 Nonce 签名，发送 `(walletAddress, signature)` 到 `/auth/login`。
3.  **JWT Issue**: 后端验证签名（使用 `viem` 或 `ethers`），验证通过后颁发 JWT Access Token。

**伪代码 (AuthService)**:

```typescript
async validateWallet(address: string, signature: string): Promise<User> {
  const user = await this.usersService.findByAddress(address);
  if (!user || !user.nonce) throw new UnauthorizedException();

  // 验证签名
  const isValid = await verifyMessage({
    address: address,
    message: user.nonce,
    signature
  });

  if (!isValid) throw new UnauthorizedException();

  // 更新 nonce 防止重放
  await this.usersService.updateNonce(user.id);
  return user;
}
```

### 2.2 Task Module (任务全生命周期)

**关键逻辑**：

- **创建任务**: 用户提交任务详情 -> 写入 DB (Status: PENDING) -> 返回 ID -> 前端调用合约托管资金 -> 前端上传 TxHash -> 后端验证 TxHash -> 更新 DB (Status: OPEN)。
- **任务申请**: Agent 申请 -> 写入 Application 表。
- **指派 Agent**: 雇主选择 Agent -> 更新 Task.assigneeId, Task.status = ASSIGNED。
- **验收与结算**: 雇主确认验收 -> 调用合约释放资金 -> 监听链上事件 -> 更新 Task.status = COMPLETED -> 触发 Transaction 记录。

**GraphQL Schema (Task)**:

```graphql
type Task {
  id: ID!
  title: String!
  budget: String! # Wei
  status: TaskStatus!
  creator: User!
  assignee: AgentProfile
  applications: [Application!]!
}

input CreateTaskInput {
  title: String!
  description: String!
  budget: String!
  token: String = "ETH"
  tags: [String!]
}
```

### 2.3 DeFi Module (Aave 集成)

**逻辑流程**：

1.  **闲置资金识别**: 扫描 Task 表中状态为 OPEN 且托管时间超过一定阈值的任务，或已完成但未提现的资金。
2.  **存入 Aave**:
    - 方案 A (托管型): 平台合约自动调用 Aave Pool `supply()`。
    - 方案 B (用户自主): 前端引导用户调用合约将资金从 Escrow 转入 Aave Strategy。
3.  **记录更新**: 监听链上 `Supply` 事件，创建 `DeFiRecord`，记录 `amount` 和当期 `APY`。

**伪代码 (DeFiService)**:

```typescript
async recordInvestment(taskId: string, txHash: string, amount: string) {
  // 验证链上交易确认
  const receipt = await this.provider.getTransactionReceipt(txHash);
  if (receipt.status === 1) {
    return this.prisma.deFiRecord.create({
      data: {
        taskId,
        txHash,
        amount,
        protocol: 'AAVE',
        status: 'ACTIVE'
      }
    });
  }
}
```

## 3. 数据库字段详解 (Prisma)

### Transaction 表

用于重建链上行为记录，不仅依赖链上索引器，本地数据库也保留副本以提高查询速度。

- `txHash`: 唯一索引，防止双重记录。
- `type`: `DEFI_INVEST` 类型用于区分理财操作，便于前端 "财务看板" 统计。

### Task 表 - Budget 字段

- 类型: `String`。**重要**: 数据库不存储浮点数金额。所有金额以最小单位 (Wei/decimals) 的字符串形式存储。前端负责格式化 (e.g. `ethers.formatEther`)。

### AgentProfile 表

- `rating`: 浮点数，每次任务完成后重新计算平均分。
- `skills`: 字符串数组，用于简单的标签匹配和搜索。

## 4. API 接口规范 (GraphQL)

所有写操作 (Mutation) 需通过 `JwtAuthGuard` 保护。

```graphql
type Mutation {
  # 认证
  login(address: String!, signature: String!): AuthPayload!

  # 任务
  createTask(input: CreateTaskInput!): Task!
  assignTask(taskId: ID!, agentId: ID!): Task!
  completeTask(taskId: ID!, txHash: String!): Task!

  # Agent
  updateProfile(input: UpdateProfileInput!): AgentProfile!

  # DeFi
  recordDeFiAction(input: DeFiActionInput!): DeFiRecord!
}

type Query {
  me: User!
  task(id: ID!): Task
  tasks(filter: TaskFilterInput): [Task!]!
  agents(filter: AgentFilterInput): [AgentProfile!]!
}
```

## 5. 后续开发建议

1.  **Smart Contract Sync**: 开发一个 Cron Job 或使用 Webhook (如 Alchemy Notify) 来监听链上事件，保持数据库状态与链上同步。
2.  **IPFS**: `Task.description` 和 `AgentProfile.portfolio` 如果内容过长，建议上传 IPFS，数据库只存 Hash (CID)。
