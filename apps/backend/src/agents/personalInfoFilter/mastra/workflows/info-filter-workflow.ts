import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { filterAgent } from '../agents/filter-agent';
import { summaryAgent } from '../agents/summary-agent';

// 信息项 Schema
const infoItemSchema = z.object({
  id: z.string(),
  source: z.enum([
    'EMAIL',
    'GITHUB',
    'CALENDAR',
    'WECHAT',
    'TWITTER',
    'NEWS',
  ]),
  title: z.string(),
  content: z.string(),
  sender: z.string().optional(),
  timestamp: z.string().optional(),
  link: z.string().optional(),
});

// Step 1: 去重处理
const dedupStep = createStep({
  id: 'dedup-step',
  inputSchema: z.object({
    items: z.array(infoItemSchema),
    reportType: z.enum(['MORNING', 'EVENING', 'REALTIME']),
    userInterests: z.string().optional(),
    userContext: z.string().optional(),
  }),
  outputSchema: z.object({
    uniqueItems: z.array(infoItemSchema),
    duplicatesRemoved: z.number(),
    reportType: z.enum(['MORNING', 'EVENING', 'REALTIME']),
    userInterests: z.string().optional(),
    userContext: z.string().optional(),
  }),
  execute: async ({ inputData }) => {
    const { items, reportType, userInterests, userContext } = inputData;

    // 简单去重：基于标题相似度
    const seen = new Map<string, (typeof items)[0]>();

    for (const item of items) {
      const normalizedTitle = item.title.toLowerCase().trim();

      // 检查是否存在相似标题
      let isDuplicate = false;
      for (const existingItem of seen.values()) {
        if (
          normalizedTitle === existingItem.title.toLowerCase().trim() ||
          calculateSimilarity(normalizedTitle, existingItem.title.toLowerCase()) > 0.8
        ) {
          isDuplicate = true;
          break;
        }
      }

      if (!isDuplicate) {
        seen.set(item.id, item);
      }
    }

    return {
      uniqueItems: Array.from(seen.values()),
      duplicatesRemoved: items.length - seen.size,
      reportType,
      userInterests,
      userContext,
    };
  },
});

// Step 2: AI 分类与过滤
const classifyStep = createStep({
  id: 'classify-step',
  inputSchema: z.object({
    uniqueItems: z.array(infoItemSchema),
    duplicatesRemoved: z.number(),
    reportType: z.enum(['MORNING', 'EVENING', 'REALTIME']),
    userInterests: z.string().optional(),
    userContext: z.string().optional(),
  }),
  outputSchema: z.object({
    actionItems: z.array(
      z.object({
        id: z.string(),
        source: z.string(),
        title: z.string(),
        summary: z.string(),
        category: z.string(),
        priority: z.string(),
        actionRequired: z.boolean(),
        suggestedAction: z.string().optional(),
        link: z.string().optional(),
        timestamp: z.string().optional(),
      })
    ),
    informationItems: z.array(
      z.object({
        id: z.string(),
        source: z.string(),
        title: z.string(),
        summary: z.string(),
        category: z.string(),
        priority: z.string(),
        actionRequired: z.boolean(),
        suggestedAction: z.string().optional(),
        link: z.string().optional(),
        timestamp: z.string().optional(),
      })
    ),
    reportType: z.enum(['MORNING', 'EVENING', 'REALTIME']),
    totalProcessed: z.number(),
    duplicatesRemoved: z.number(),
  }),
  execute: async ({ inputData }) => {
    const { uniqueItems, duplicatesRemoved, reportType, userInterests, userContext } = inputData;

    if (uniqueItems.length === 0) {
      return {
        actionItems: [],
        informationItems: [],
        reportType,
        totalProcessed: 0,
        duplicatesRemoved,
      };
    }

    // 构建给 filter-agent 的提示
    const userInput = `
请分析以下 ${uniqueItems.length} 条信息，进行分类和优先级判断。

${userContext ? `**用户背景**：${userContext}` : ''}
${userInterests ? `**用户关注领域**：${userInterests}` : ''}

**待分析信息**：
${JSON.stringify(uniqueItems, null, 2)}

请对每条信息进行分析，返回 JSON 格式的分类结果。
    `.trim();

    const result = await filterAgent.generate(userInput);

    // 解析结果
    let filteredItems: Array<{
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
    }> = [];

    try {
      const text = result.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        filteredItems = parsed.filteredItems || [];
      }
    } catch (error) {
      console.error('解析过滤结果失败:', error);
      // 降级处理：返回原始数据的简单分类
      filteredItems = uniqueItems.map((item) => ({
        id: item.id,
        source: item.source,
        title: item.title,
        summary: item.title.substring(0, 50),
        category: 'NOTIFICATION',
        priority: 'MEDIUM',
        actionRequired: false,
        link: item.link,
        timestamp: item.timestamp,
      }));
    }

    // 分离需要行动和仅供参考的事项
    const actionItems = filteredItems.filter((item) => item.actionRequired);
    const informationItems = filteredItems.filter((item) => !item.actionRequired);

    // 按优先级排序
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2, IGNORE: 3 };
    actionItems.sort(
      (a, b) =>
        (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
        (priorityOrder[b.priority as keyof typeof priorityOrder] || 3)
    );

    return {
      actionItems,
      informationItems,
      reportType,
      totalProcessed: uniqueItems.length,
      duplicatesRemoved,
    };
  },
});

// Step 3: 生成总结报告
const summaryStep = createStep({
  id: 'summary-step',
  inputSchema: z.object({
    actionItems: z.array(z.any()),
    informationItems: z.array(z.any()),
    reportType: z.enum(['MORNING', 'EVENING', 'REALTIME']),
    totalProcessed: z.number(),
    duplicatesRemoved: z.number(),
  }),
  outputSchema: z.object({
    actionItems: z.array(z.any()),
    informationItems: z.array(z.any()),
    dailySummary: z.object({
      date: z.string(),
      totalItems: z.number(),
      actionRequiredCount: z.number(),
      overallSummary: z.string(),
      topPriorities: z.array(z.string()),
      canIgnore: z.array(z.string()),
    }),
  }),
  execute: async ({ inputData }) => {
    const { actionItems, informationItems, reportType, totalProcessed, duplicatesRemoved } =
      inputData;

    // 构建给 summary-agent 的提示
    const userInput = `
请根据以下已分类的信息生成${reportType === 'MORNING' ? '早报' : reportType === 'EVENING' ? '日终总结' : '实时'}报告。

**统计信息**：
- 处理信息总数：${totalProcessed}
- 去除重复：${duplicatesRemoved} 条
- 需要行动事项：${actionItems.length} 项
- 仅供参考信息：${informationItems.length} 项

**需要行动的事项**：
${JSON.stringify(actionItems, null, 2)}

**仅供参考的信息**：
${JSON.stringify(informationItems, null, 2)}

请生成简洁的总结报告。
    `.trim();

    const result = await summaryAgent.generate(userInput);

    // 解析总结结果
    let summary = {
      date: new Date().toISOString().split('T')[0],
      totalItems: totalProcessed,
      actionRequiredCount: actionItems.length,
      overallSummary: `共处理 ${totalProcessed} 条信息，${actionItems.length} 项需要行动`,
      topPriorities: actionItems.slice(0, 3).map((item) => item.title || item.summary),
      canIgnore: ['系统通知', '营销邮件'],
    };

    try {
      const text = result.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        summary = {
          date: parsed.date || summary.date,
          totalItems: totalProcessed,
          actionRequiredCount: actionItems.length,
          overallSummary: parsed.overallSummary || summary.overallSummary,
          topPriorities: parsed.topPriorities || summary.topPriorities,
          canIgnore: parsed.canIgnore || summary.canIgnore,
        };
      }
    } catch (error) {
      console.error('解析总结结果失败:', error);
    }

    return {
      actionItems,
      informationItems,
      dailySummary: summary,
    };
  },
});

// 创建完整的 workflow
export const infoFilterWorkflow = createWorkflow({
  id: 'info-filter-workflow',
  description: '个人信息过滤与总结工作流：去重 → 分类 → 总结',
  inputSchema: z.object({
    items: z.array(infoItemSchema).describe('待处理的信息列表'),
    reportType: z
      .enum(['MORNING', 'EVENING', 'REALTIME'])
      .describe('报告类型'),
    userInterests: z.string().optional().describe('用户关注的领域'),
    userContext: z.string().optional().describe('用户背景描述'),
  }),
  outputSchema: z.object({
    actionItems: z.array(z.any()).describe('需要行动的事项'),
    informationItems: z.array(z.any()).describe('仅供参考的信息'),
    dailySummary: z.object({
      date: z.string(),
      totalItems: z.number(),
      actionRequiredCount: z.number(),
      overallSummary: z.string(),
      topPriorities: z.array(z.string()),
      canIgnore: z.array(z.string()),
    }),
  }),
})
  .then(dedupStep)
  .then(classifyStep)
  .then(summaryStep);

infoFilterWorkflow.commit();

// 辅助函数：计算字符串相似度
function calculateSimilarity(str1: string, str2: string): number {
  const set1 = new Set(str1.split(/\s+/));
  const set2 = new Set(str2.split(/\s+/));

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return union.size > 0 ? intersection.size / union.size : 0;
}
