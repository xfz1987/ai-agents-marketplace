// 暂时先不用这个，还没想好怎么使用
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OpenaiService {
  constructor(private configService: ConfigService) {
    // 统一校验并初始化 OpenAI 客户端
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set in environment variables');
    } else {
      process.env.OPENAI_API_KEY = apiKey;
    }
  }
}
