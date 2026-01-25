import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { ConsumeHelperService } from './consume-helper.service';
import { ConsumeDecisionInput } from './dto/consume-request.input';
import { ConsumeDecisionResponse } from './dto/consume-response.dto';

@Resolver()
export class ConsumeHelperResolver {
  constructor(private readonly consumeHelperService: ConsumeHelperService) {}

  @Mutation(() => ConsumeDecisionResponse, {
    description:
      '日常消费决策助手：输入你想买什么、预算和偏好，AI 帮你分析参数差异、排序性价比、推荐最适合的 1-2 个选项',
  })
  async analyzeConsumption(
    @Args('input') input: ConsumeDecisionInput
  ): Promise<ConsumeDecisionResponse> {
    return this.consumeHelperService.analyze(input);
  }
}
