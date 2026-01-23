import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { AgentModule } from './agent/agent.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { InvoiceModule } from './invoice/invoice.module';
import { DisputeModule } from './dispute/dispute.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { WalletModule } from './wallet/wallet.module';
import { NutritionModule } from './agents/nutrition/nutrition.module';
import type { ApolloDriverConfig } from '@nestjs/apollo';

@Module({
  imports: [
    // 配置 GraphQL 模块
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true, // 内存 schema
      sortSchema: true,
      playground: true,
      introspection: true,
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    AgentModule,
    SubscriptionModule,
    InvoiceModule,
    DisputeModule,
    DashboardModule,
    WalletModule,
    NutritionModule,
  ],
})
export class AppModule {}
