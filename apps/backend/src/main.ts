import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors({
    origin: [
      'http://localhost:3000', // 本地开发前端地址（如 React/Vue 启动的端口）
    ],
    methods: ['GET', 'POST', 'OPTIONS'], // 允许的 HTTP 方法
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'], // 允许的请求头
    credentials: true, // 允许携带 Cookie（需前端请求时配合 withCredentials: true）
    maxAge: 86400, // 预检请求（OPTIONS）的缓存时间（秒），减少重复预检
  });
  await app.listen(process.env.PORT ?? 3111, () => {
    console.log('Server is started port:3111...');
  });
}
void bootstrap();
