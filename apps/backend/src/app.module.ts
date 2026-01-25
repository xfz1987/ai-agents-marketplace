import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { ConfigModule } from '@nestjs/config';
import type { ApolloDriverConfig } from '@nestjs/apollo';

// 基础模块
import { PrismaModule } from './prisma/prisma.module';

// 业务模块
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { AgentsModule } from './agents/agents.module';
import { ApplicationsModule } from './applications/applications.module';
import { DeFiModule } from './defi/defi.module';
import { GovernanceModule } from './governance/governance.module';

// AI Agent 模块 (Mastra)
import { NutritionModule } from './agents/nutrition/nutrition.module';
import { PersonalInfoFilterModule } from './agents/personalInfoFilter/personal-info-filter.module';
import { ConsumeHelperModule } from './agents/consumHelper/consume-helper.module';

@Module({
  imports: [
    // 配置 GraphQL 模块
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true, // 内存 schema
      sortSchema: true,
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // 基础模块
    PrismaModule,
    // 业务模块
    UserModule,
    AuthModule,
    TasksModule,
    AgentsModule,
    ApplicationsModule,
    DeFiModule,
    GovernanceModule,
    // AI Agent 模块
    NutritionModule,
    PersonalInfoFilterModule,
    ConsumeHelperModule,
  ],
})
export class AppModule {}
