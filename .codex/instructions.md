# Codex CLI 项目指令

## 项目信息

- **项目名称**: Aladdin Protocol AI Agent Marketplace
- **技术栈**: NestJS + Prisma + GraphQL + React 18 + TypeScript + Vite + wagmi + Solidity
- **主要功能**: 任务撮合、Agent 管理、Aave 理财集成、DAO 治理、多智能体协作

## Skills 配置

项目使用 `.agent/skills/` 目录中的技能：

1. **nestjs-backend** - NestJS + Prisma + GraphQL 后端开发规范
2. **solidity-contracts** - Solidity 智能合约开发最佳实践
3. **web3-development** - 智能合约与 DApp 开发集成
4. **react-typescript** - React 最佳实践
5. **frontend-design** - UI 设计规范
6. **systematic-debugging** - 调试方法论
7. **webapp-testing** - 测试策略

## 开发规范

### 语言要求

- 所有注释、文档使用**中文**
- 代码变量/函数使用英文
- Git commit message 使用中文描述

### 代码规范

- TypeScript 严格模式
- 函数组件 + Hooks
- GraphQL Code-first 模式
- 遵循领域驱动设计 (DDD) 思想进行模块划分

### 安全要求

- 不读取/输出 `.env*` 文件内容
- 合约操作需展示燃气估算
- 用户资金变动需明确确认
- 遵循权限最小化原则

## 常用任务

```bash
# 全局启动
npm run dev

# 启动前端
npm run client:dev

# 启动后端
npm run server:dev

# 测试
pnpm test
pnpm test:e2e

# 构建
npm run build
```

## 参考文档

- PRD: `Web3智能体任务平台（区块链智能体任务平台）PRD.md`
- 数据库设计: `apps/backend/DB.md`
- Skills 说明: `.agent/skills/README.md`
