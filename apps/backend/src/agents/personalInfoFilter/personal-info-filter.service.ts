import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FilterRequestInput } from './dto/filter-request.input';
import { FilterResponse, FilteredItem, Category, Priority } from './dto/filter-response.dto';
import { mastra } from './mastra';

@Injectable()
export class PersonalInfoFilterService {
  private readonly logger = new Logger(PersonalInfoFilterService.name);

  constructor(private configService: ConfigService) {
    // 确保环境变量已设置
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'OPENAI_API_KEY is not set in environment variables. Workflow may fail.'
      );
    } else {
      process.env.OPENAI_API_KEY = apiKey;
    }
  }

  async filter(input: FilterRequestInput): Promise<FilterResponse> {
    try {
      // 验证输入
      this.validateInput(input);

      this.logger.log(
        `Starting info filter with ${input.items.length} items, report type: ${input.reportType}`
      );

      // 获取 workflow
      const workflow = mastra.getWorkflow('infoFilterWorkflow');
      if (!workflow) {
        throw new InternalServerErrorException('Info filter workflow not found');
      }

      // 为每个 item 添加 ID
      const itemsWithIds = input.items.map((item, index) => ({
        id: `item-${index}-${Date.now()}`,
        source: item.source,
        title: item.title,
        content: item.content,
        sender: item.sender,
        timestamp: item.timestamp || new Date().toISOString(),
        link: item.link,
      }));

      // 创建并启动 workflow run
      const run = await workflow.createRunAsync();
      const result = await run.start({
        inputData: {
          items: itemsWithIds,
          reportType: input.reportType,
          userInterests: input.userInterests,
          userContext: input.userContext,
        },
      });

      // 处理结果
      if (result.status === 'success') {
        this.logger.log('Info filter completed successfully');

        const data = result.result as {
          actionItems: Array<{
            id: string;
            source: string;
            title: string;
            summary: string;
            category: string;
            priority: string;
            actionRequired: boolean;
            suggestedAction?: string;
            link?: string;
            timestamp?: string;
          }>;
          informationItems: Array<{
            id: string;
            source: string;
            title: string;
            summary: string;
            category: string;
            priority: string;
            actionRequired: boolean;
            suggestedAction?: string;
            link?: string;
            timestamp?: string;
          }>;
          dailySummary: {
            date: string;
            totalItems: number;
            actionRequiredCount: number;
            overallSummary: string;
            topPriorities: string[];
            canIgnore: string[];
          };
        };

        // 转换为响应格式
        const actionItems: FilteredItem[] = data.actionItems.map((item) => ({
          id: item.id,
          source: item.source,
          title: item.title,
          summary: item.summary,
          category: this.mapCategory(item.category),
          priority: this.mapPriority(item.priority),
          actionRequired: item.actionRequired,
          suggestedAction: item.suggestedAction,
          link: item.link,
          timestamp: item.timestamp,
        }));

        const informationItems: FilteredItem[] = data.informationItems.map((item) => ({
          id: item.id,
          source: item.source,
          title: item.title,
          summary: item.summary,
          category: this.mapCategory(item.category),
          priority: this.mapPriority(item.priority),
          actionRequired: item.actionRequired,
          suggestedAction: item.suggestedAction,
          link: item.link,
          timestamp: item.timestamp,
        }));

        return {
          success: true,
          actionItems,
          informationItems,
          dailySummary: data.dailySummary,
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
      this.logger.error(`Error during info filter: ${error}`);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    }
  }

  private validateInput(input: FilterRequestInput): void {
    if (!input) {
      throw new BadRequestException('请提供请求体');
    }

    if (!input.items || input.items.length === 0) {
      throw new BadRequestException('请提供至少一条信息');
    }

    if (input.items.length > 100) {
      throw new BadRequestException('单次最多处理 100 条信息');
    }

    for (const item of input.items) {
      if (!item.title || item.title.trim() === '') {
        throw new BadRequestException('每条信息必须包含标题');
      }
      if (!item.content || item.content.trim() === '') {
        throw new BadRequestException('每条信息必须包含内容');
      }
    }
  }

  private mapCategory(category: string): Category {
    const categoryMap: Record<string, Category> = {
      ACTION_REQUIRED: Category.ACTION_REQUIRED,
      FYI: Category.FYI,
      MEETING: Category.MEETING,
      CODE_REVIEW: Category.CODE_REVIEW,
      ISSUE: Category.ISSUE,
      NOTIFICATION: Category.NOTIFICATION,
      SOCIAL: Category.SOCIAL,
      NEWS: Category.NEWS,
    };
    return categoryMap[category] || Category.NOTIFICATION;
  }

  private mapPriority(priority: string): Priority {
    const priorityMap: Record<string, Priority> = {
      HIGH: Priority.HIGH,
      MEDIUM: Priority.MEDIUM,
      LOW: Priority.LOW,
      IGNORE: Priority.IGNORE,
    };
    return priorityMap[priority] || Priority.MEDIUM;
  }
}
