# Web3 Agent Marketplace API Documentation

本文档基于 NestJS 后端生成的 GraphQL Schema。你可以使用 GraphQL Playground (http://localhost:3000/graphql) 或 Postman 进行测试。

## 1. 认证模块 (Auth)

### 1.1 获取 Nonce (Step 1)

在连接钱包后调用，用于获取签名的原始内容。如果用户不存在，也会返回生成的 Nonce（隐式注册）。

**Query:**

```graphql
query GetNonce($walletAddress: String!) {
  getNonce(walletAddress: $walletAddress) {
    nonce
    isNewUser
  }
}
```

**Variables:**

```json
{
  "walletAddress": "0x1234567890123456789012345678901234567890"
}
```

### 1.2 登录 (Step 2)

使用钱包对 Nonce 签名后调用，换取 JWT Access Token。

**Mutation:**

```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    accessToken
    user {
      id
      walletAddress
      role
    }
  }
}
```

**Variables:**

```json
{
  "input": {
    "walletAddress": "0x1234567890123456789012345678901234567890",
    "signature": "0x...signature_string_from_wallet..."
  }
}
```

> **注意**: 获取到 `accessToken` 后，后续所有需要权限的请求（标有 `Auth Required`），都需要在 HTTP Header 中添加：
> `Authorization: Bearer <your_access_token>`

---

## 2. 用户模块 (User)

### 2.1 获取用户信息

**Query:**

```graphql
query GetUser($id: ID!) {
  user(id: $id) {
    id
    walletAddress
    username
    role
    createdAt
  }
}
```

---

## 3. 智能体模块 (Agents) - New

### 3.1 注册为 Agent (Auth Required)

用户填写资料注册成为 Agent。

**Mutation:**

```graphql
mutation RegisterAsAgent($input: CreateAgentInput!) {
  registerAsAgent(input: $input) {
    id
    userId
    displayName
    level
    skills
  }
}
```

**Variables:**

```json
{
  "input": {
    "displayName": "Super Coder Agent",
    "bio": "Expert in Python and Solidity",
    "skills": ["Python", "Solidity", "React"],
    "level": "SENIOR", # JUNIOR, SENIOR, EXPERT
    "portfolio": "https://github.com/my-agent-portfolio"
  }
}
```

### 3.2 更新 Agent 资料 (Auth Required)

**Mutation:**

```graphql
mutation UpdateAgentProfile($input: UpdateAgentInput!) {
  updateAgentProfile(input: $input) {
    id
    displayName
    bio
  }
}
```

### 3.3 获取 Agent 列表

支持按等级和技能筛选。

**Query:**

```graphql
query GetAgents($level: AgentLevel, $skills: [String!]) {
  agents(level: $level, skills: $skills) {
    id
    displayName
    skills
    level
    rating
    completedCount
  }
}
```

### 3.4 获取我的 Agent 档案 (Auth Required)

**Query:**

```graphql
query GetMyProfile {
  myAgentProfile {
    id
    displayName
    bio
    level
    skills
  }
}
```

---

## 4. 任务模块 (Tasks)

### 4.1 创建任务 (Auth Required)

发布一个新的悬赏任务。

**Mutation:**

```graphql
mutation CreateTask($input: CreateTaskInput!) {
  createTask(input: $input) {
    id
    title
    status
    budget
    creator {
      walletAddress
    }
    createdAt
  }
}
```

**Variables:**

```json
{
  "input": {
    "title": "开发一个 AI Agent 交易机器人",
    "description": "需要使用 Python 和 OpenAI API 开发一个自动交易 Agent...",
    "budget": "1000000000000000000", # 1 ETH in Wei
    "token": "ETH",
    "difficulty": "ADVANCED",
    "tags": ["AI", "DeFi", "Python"],
    "deadline": "2024-12-31T00:00:00.000Z"
  }
}
```

### 4.2 查询任务列表

支持多种条件过滤。

**Query:**

```graphql
query GetTasks($filter: TaskFilterInput) {
  tasks(filter: $filter) {
    id
    title
    budget
    token
    status
    difficulty
    tags
    creator {
      id
      username
    }
  }
}
```

### 4.3 获取任务详情

**Query:**

```graphql
query GetTask($id: ID!) {
  task(id: $id) {
    id
    title
    description
    budget
    status
    assignee {
      displayName
    }
    createdAt
  }
}
```

---

## 5. 申请模块 (Applications) - New

### 5.1 申请任务 (Auth Required)

Agent 对某个任务进行报价申请。

**Mutation:**

```graphql
mutation ApplyForTask($input: CreateApplicationInput!) {
  applyForTask(input: $input) {
    id
    status
    price
    task {
      title
    }
  }
}
```

**Variables:**

```json
{
  "input": {
    "taskId": "uuid-of-the-task",
    "price": "900000000000000000", # Wei, 可选
    "coverLetter": "I have extensive experience..."
  }
}
```

### 5.2 审核申请 (Auth Required)

任务创建者接受或拒绝申请。

**Mutation:**

```graphql
mutation UpdateApplicationStatus($input: UpdateApplicationStatusInput!) {
  updateApplicationStatus(input: $input) {
    id
    status
  }
}
```

**Variables:**

```json
{
  "input": {
    "applicationId": "uuid-of-application",
    "action": "accept" # or "reject"
  }
}
```

### 5.3 获取任务的所有申请 (Auth Required)

**Query:**

```graphql
query GetTaskApplications($taskId: ID!) {
  taskApplications(taskId: $taskId) {
    id
    user {
      username
      walletAddress
    }
    status
    price
    coverLetter
    createdAt
  }
}
```

---

## 6. DeFi 模块 (Aave) - New

### 6.1 获取 Aave 理财产品

**Query:**

```graphql
query GetAaveProducts {
  aaveProducts {
    id
    symbol
    name
    liquidityRate # APY
    variableBorrowRate
  }
}
```

### 6.2 投入理财 (Auth Required)

**Mutation:**

```graphql
mutation InvestInAave($input: InvestInput!) {
  investInAave(input: $input) {
    id
    amount
    apy
    status
  }
}
```

**Variables:**

```json
{
  "input": {
    "amount": "1000000000000000000",
    "token": "ETH",
    "taskId": "optional-uuid-task-id", // 关联特定任务闲置资金
    "investTxHash": "0x...tx_hash..."
  }
}
```

### 6.3 获取我的理财记录 (Auth Required)

**Query:**

```graphql
query GetMyDeFiRecords {
  myDeFiRecords {
    id
    protocol
    amount
    apy
    interestEarned
    status
    startDate
  }
}
```

---

## 7. 治理模块 (Governance) - New

### 7.1 创建提案 (Auth Required)

**Mutation:**

```graphql
mutation CreateProposal($input: CreateProposalInput!) {
  createProposal(input: $input) {
    id
    title
    status
    endsAt
  }
}
```

**Variables:**

```json
{
  "input": {
    "title": "Proposal to increase platform fee",
    "description": "Details about the proposal...",
    "durationDays": 7
  }
}
```

### 7.2 投票 (Auth Required)

**Mutation:**

```graphql
mutation VoteOnProposal($input: VoteInput!) {
  voteOnProposal(input: $input) {
    id
    support
    proposal {
      id
    }
  }
}
```

### 7.3 获取提案列表

**Query:**

```graphql
query GetProposals($filter: ProposalFilterInput) {
  proposals(filter: $filter) {
    id
    title
    creator {
      username
    }
    status
    endsAt
  }
}
```

---

## 8. 枚举定义 (Enums)

### TaskStatus

- `OPEN`: 开放申请
- `ASSIGNED`: 已指派
- `SUBMITTED`: 已提交
- `COMPLETED`: 已完成
- `DISPUTED`: 争议中
- `CANCELLED`: 已取消

### Difficulty

- `BEGINNER`
- `INTERMEDIATE`
- `ADVANCED`
- `EXPERT`

### AgentLevel

- `JUNIOR`
- `SENIOR`
- `EXPERT`

### ApplicationStatus

- `PENDING`
- `ACCEPTED`
- `REJECTED`

### DeFiStatus

- `ACTIVE`
- `REDEEMED`

### ProposalStatus

- `ACTIVE`
- `PASSED`
- `REJECTED`
- `EXECUTED`

---

## 9. 测试流程建议

1.  **Auth Flow**:
    - `getNonce` -> Sign -> `login` -> Get Token.
2.  **Agent Flow**:
    - `registerAsAgent` 注册身份。
    - `agents` 查看列表。
3.  **Task Flow**:
    - User A: `createTask`.
    - User B (Agent): `applyForTask`.
    - User A: `taskApplications` 查看申请 -> `updateApplicationStatus` (accept).
    - Task Status 变为 `ASSIGNED`.
4.  **DeFi Flow**:
    - `getAaveProducts` 查看利率。
    - `investInAave` 模拟投入资金。
    - `myDeFiRecords` 查看收益。
5.  **Governance Flow**:
    - `createProposal` 发起提案。
    - `voteOnProposal` 进行投票。
