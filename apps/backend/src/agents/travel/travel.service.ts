import { Injectable } from '@nestjs/common';
import { TravelRequestInput } from './dto/travel-request.input';
import { TravelResponseDto } from './dto/travel-response.dto';
// import { mastra } from './mastra';

@Injectable()
export class TravelService {
  async generateTravelPlan(
    input: TravelRequestInput,
  ): Promise<TravelResponseDto> {
    // TODO: 修复 Mastra workflow API 调用
    throw new Error('Travel workflow 功能暂时不可用，请使用独立的 travel-agent-server.ts');

    /* try {
      // 获取 workflow
      const workflows = mastra.getWorkflows();
      const travelWorkflow = workflows.travelWorkflow;

      // 调用 Mastra workflow
      const result = await travelWorkflow.execute({
        inputData: {
          destination: input.destination,
          duration: input.duration,
          budget: input.budget,
          travelers: input.travelers,
          preferences: input.preferences,
        },
      });

      return result.results as TravelResponseDto;
    } catch (error) {
      console.error('生成旅行计划失败:', error);
      throw new Error('生成旅行计划失败，请稍后重试');
    }
    */
  }
}
