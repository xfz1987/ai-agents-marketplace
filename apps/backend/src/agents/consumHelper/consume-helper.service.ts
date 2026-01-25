import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConsumeDecisionInput } from './dto/consume-request.input';
import {
  ConsumeDecisionResponse,
  SpecComparison,
  SpecValue,
  ValueForMoneyItem,
  Recommendation,
  DecisionSummary,
} from './dto/consume-response.dto';
import { mastra } from './mastra';

@Injectable()
export class ConsumeHelperService {
  private readonly logger = new Logger(ConsumeHelperService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'OPENAI_API_KEY is not set in environment variables. Workflow may fail.'
      );
    } else {
      process.env.OPENAI_API_KEY = apiKey;
    }
  }

  async analyze(input: ConsumeDecisionInput): Promise<ConsumeDecisionResponse> {
    try {
      this.validateInput(input);

      this.logger.log(
        `Starting consume decision analysis for: ${input.productType}, budget: ${input.budget}`
      );

      const workflow = mastra.getWorkflow('consumeDecisionWorkflow');
      if (!workflow) {
        throw new InternalServerErrorException('Consume decision workflow not found');
      }

      const run = await workflow.createRunAsync();
      const result = await run.start({
        inputData: {
          productType: input.productType,
          category: input.category,
          budget: input.budget,
          budgetFlexibility: input.budgetFlexibility,
          options: input.options?.map((opt) => ({
            name: opt.name,
            price: opt.price,
            platform: opt.platform,
            link: opt.link,
            specs: opt.specs,
            notes: opt.notes,
          })),
          preference: input.preference
            ? {
                priorities: input.preference.priorities,
                notImportant: input.preference.notImportant,
                useCase: input.preference.useCase,
                brandPreference: input.preference.brandPreference,
                specialNeeds: input.preference.specialNeeds,
              }
            : undefined,
          additionalInfo: input.additionalInfo,
        },
      });

      if (result.status === 'success') {
        this.logger.log('Consume decision analysis completed successfully');

        const data = result.result as {
          specComparisons: Array<{
            specName: string;
            values: Array<{ productName: string; value: string; rating?: string }>;
            importance?: string;
            bestOption?: string;
          }>;
          valueForMoney: Array<{
            name: string;
            price: number;
            rank: number;
            score: number;
            pros: string[];
            cons: string[];
            summary: string;
          }>;
          recommendations: Array<{
            name: string;
            price: number;
            reason: string;
            suitableFor: string;
            buyingAdvice?: string;
            link?: string;
          }>;
          summary: {
            coreAdvice: string;
            analysis: string;
            keyFactors: string[];
            moneyTip?: string;
          };
        };

        // 转换参数对比
        const specComparisons: SpecComparison[] = (data.specComparisons || []).map(
          (comp) => ({
            specName: comp.specName,
            values: comp.values.map(
              (v): SpecValue => ({
                productName: v.productName,
                value: v.value,
                rating: v.rating,
              })
            ),
            importance: comp.importance,
            bestOption: comp.bestOption,
          })
        );

        // 转换性价比排序
        const valueForMoney: ValueForMoneyItem[] = (data.valueForMoney || []).map(
          (item) => ({
            name: item.name,
            price: item.price,
            rank: item.rank,
            score: item.score,
            pros: item.pros || [],
            cons: item.cons || [],
            summary: item.summary,
          })
        );

        // 转换推荐
        const recommendations: Recommendation[] = (data.recommendations || []).map(
          (rec) => ({
            name: rec.name,
            price: rec.price,
            reason: rec.reason,
            suitableFor: rec.suitableFor,
            buyingAdvice: rec.buyingAdvice,
            link: rec.link,
          })
        );

        // 转换总结
        const summary: DecisionSummary = {
          coreAdvice: data.summary?.coreAdvice || '',
          analysis: data.summary?.analysis || '',
          keyFactors: data.summary?.keyFactors || [],
          moneyTip: data.summary?.moneyTip,
        };

        return {
          success: true,
          specComparisons,
          valueForMoney,
          recommendations,
          summary,
        };
      } else if (result.status === 'failed') {
        this.logger.error(`Workflow failed: ${result.error?.message}`);
        return {
          success: false,
          error: 'Workflow Error',
          message: result.error?.message || 'Workflow execution failed',
        };
      } else {
        this.logger.error('Workflow was suspended');
        return {
          success: false,
          error: 'Workflow Suspended',
          message: 'Workflow execution was suspended',
        };
      }
    } catch (error) {
      this.logger.error(`Error during consume decision analysis: ${error}`);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    }
  }

  private validateInput(input: ConsumeDecisionInput): void {
    if (!input) {
      throw new BadRequestException('请提供请求参数');
    }

    if (!input.productType || input.productType.trim() === '') {
      throw new BadRequestException('请说明你想买什么');
    }

    if (input.budget === undefined || input.budget <= 0) {
      throw new BadRequestException('请提供有效的预算金额');
    }

    if (input.options && input.options.length > 10) {
      throw new BadRequestException('最多支持比较10个商品');
    }
  }
}
