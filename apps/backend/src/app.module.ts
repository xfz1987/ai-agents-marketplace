import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { DeFiModule } from './defi/defi.module';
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
      // envFilePath: '.env',
    }),
    PrismaModule,
    UserModule,
    AuthModule,
    TasksModule,
    DeFiModule,
    NutritionModule,
  ],
})
export class AppModule {}
