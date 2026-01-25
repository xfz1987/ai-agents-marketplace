import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { mastra } from './agents/nutrition/mastra';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors({
    origin: true, // 允许所有来源（开发环境）
    methods: ['GET', 'POST', 'OPTIONS'], // 允许的 HTTP 方法
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'], // 允许的请求头
    credentials: true, // 允许携带 Cookie（需前端请求时配合 withCredentials: true）
    maxAge: 86400, // 预检请求（OPTIONS）的缓存时间（秒），减少重复预检
  });

  // await mastra.start({
  //   port: 4111, // 显式指定，避免迷惑
  // });
  await app.listen(process.env.PORT ?? 3111, () => {
    console.log('Server is started port:3111...');
  });

  console.log('Mastra running on http://localhost:4111');
}
void bootstrap();
