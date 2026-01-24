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

> **注意**: 获取到 `accessToken` 后，后续所有需要权限的请求（如 `createTask`），都需要在 HTTP Header 中添加：
> `Authorization: Bearer <your_access_token>`

---

## 2. 任务模块 (Tasks)

### 2.1 创建任务 (Auth Required)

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

### 2.2 查询任务列表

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

**Variables (示例: 筛选 Open 状态且包含 AI 标签的任务):**

```json
{
  "filter": {
    "status": "OPEN",
    "tags": ["AI"],
    "minBudget": "500000000000000000"
  }
}
```

### 2.3 获取任务详情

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
      userId # 暂未实现 Agent Profile 关联
    }
    createdAt
  }
}
```

---

## 3. 用户模块 (User)

### 3.1 获取用户信息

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

## 4. 枚举定义 (Enums)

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

## 5. 测试流程建议

1.  **Auth Flow**:
    - 调用 `getNonce(walletAddress: "0x...")`。
    - 使用 Metamask 或脚本对 nonce 字符串进行签名。
    - 调用 `login(walletAddress, signature)` 获取 Token。
2.  **Task Flow**:
    - 设置 Header `Authorization: Bearer <Token>`。
    - 调用 `createTask` 创建几个任务。
    - 调用 `tasks` 查看列表，测试 `status` 或 `tags` 过滤。
