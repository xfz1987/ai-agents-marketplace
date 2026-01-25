import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { analyzerAgent } from '../agents/analyzer-agent';
import { advisorAgent } from '../agents/advisor-agent';

// 商品选项 Schema
const productOptionSchema = z.object({
  name: z.string(),
  price: z.number(),
  platform: z.string().optional(),
  link: z.string().optional(),
  specs: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

// 用户偏好 Schema
const preferenceSchema = z.object({
  priorities: z.array(z.string()).optional(),
  notImportant: z.array(z.string()).optional(),
  useCase: z.string().optional(),
  brandPreference: z.string().optional(),
  specialNeeds: z.string().optional(),
});

// Step 1: 参数分析
const analyzeStep = createStep({
  id: 'analyze-specs',
  inputSchema: z.object({
    productType: z.string(),
    category: z.string().optional(),
    budget: z.number(),
    budgetFlexibility: z.number().optional(),
    options: z.array(productOptionSchema).optional(),
    preference: preferenceSchema.optional(),
    additionalInfo: z.string().optional(),
  }),
  outputSchema: z.object({
    specComparisons: z.array(
      z.object({
        specName: z.string(),
        values: z.array(
          z.object({
            productName: z.string(),
            value: z.string(),
            rating: z.string().optional(),
          })
        ),
        importance: z.string().optional(),
        bestOption: z.string().optional(),
      })
    ),
    keyDifferences: z.array(z.string()),
    originalInput: z.object({
      productType: z.string(),
      budget: z.number(),
      options: z.array(productOptionSchema).optional(),
      preference: preferenceSchema.optional(),
    }),
  }),
  execute: async ({ inputData }) => {
    const { productType, budget, options, preference, additionalInfo } = inputData;

    // 构建给 analyzer-agent 的提示
    let prompt = `
请分析以下商品的参数差异：

**商品类型**：${productType}
**预算**：${budget}元
`;

    if (options && options.length > 0) {
      prompt += `
**待比较的商品**：
${options.map((opt, i) => `
${i + 1}. ${opt.name}
   - 价格: ${opt.price}元 ${opt.platform ? `(${opt.platform})` : ''}
   ${opt.specs ? `- 参数: ${opt.specs.join(', ')}` : ''}
   ${opt.notes ? `- 备注: ${opt.notes}` : ''}
`).join('')}
`;
    } else {
      prompt += `
用户没有提供具体选项，请根据 ${productType} 类型和 ${budget}元预算，
列出这个价位的 2-3 个主流选择，并分析它们的参数差异。
`;
    }

    if (preference) {
      if (preference.priorities?.length) {
        prompt += `\n**用户最看重**：${preference.priorities.join('、')}`;
      }
      if (preference.useCase) {
        prompt += `\n**使用场景**：${preference.useCase}`;
      }
    }

    if (additionalInfo) {
      prompt += `\n**补充说明**：${additionalInfo}`;
    }

    const result = await analyzerAgent.generate(prompt);

    // 解析结果
    let analysisResult = {
      specComparisons: [] as Array<{
        specName: string;
        values: Array<{ productName: string; value: string; rating?: string }>;
        importance?: string;
        bestOption?: string;
      }>,
      keyDifferences: [] as string[],
    };

    try {
      const text = result.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        analysisResult = {
          specComparisons: parsed.specComparisons || [],
          keyDifferences: parsed.keyDifferences || [],
        };
      }
    } catch (error) {
      console.error('解析参数分析结果失败:', error);
    }

    return {
      ...analysisResult,
      originalInput: {
        productType,
        budget,
        options,
        preference,
      },
    };
  },
});

// Step 2: 性价比分析和推荐
const adviseStep = createStep({
  id: 'advise-decision',
  inputSchema: z.object({
    specComparisons: z.array(z.any()),
    keyDifferences: z.array(z.string()),
    originalInput: z.object({
      productType: z.string(),
      budget: z.number(),
      options: z.array(productOptionSchema).optional(),
      preference: preferenceSchema.optional(),
    }),
  }),
  outputSchema: z.object({
    specComparisons: z.array(z.any()),
    valueForMoney: z.array(
      z.object({
        name: z.string(),
        price: z.number(),
        rank: z.number(),
        score: z.number(),
        pros: z.array(z.string()),
        cons: z.array(z.string()),
        summary: z.string(),
      })
    ),
    recommendations: z.array(
      z.object({
        name: z.string(),
        price: z.number(),
        reason: z.string(),
        suitableFor: z.string(),
        buyingAdvice: z.string().optional(),
        link: z.string().optional(),
      })
    ),
    summary: z.object({
      coreAdvice: z.string(),
      analysis: z.string(),
      keyFactors: z.array(z.string()),
      moneyTip: z.string().optional(),
    }),
  }),
  execute: async ({ inputData }) => {
    const { specComparisons, keyDifferences, originalInput } = inputData;
    const { productType, budget, options, preference } = originalInput;

    // 构建给 advisor-agent 的提示
    let prompt = `
请基于以下参数分析，给出性价比排序和购买推荐：

**商品类型**：${productType}
**预算**：${budget}元

**参数分析结果**：
${JSON.stringify(specComparisons, null, 2)}

**主要差异**：
${keyDifferences.map((d) => `- ${d}`).join('\n')}
`;

    if (options && options.length > 0) {
      prompt += `
**商品选项**：
${options.map((opt) => `- ${opt.name}: ${opt.price}元`).join('\n')}
`;
    }

    if (preference) {
      prompt += `
**用户偏好**：
${preference.priorities?.length ? `- 最看重: ${preference.priorities.join('、')}` : ''}
${preference.notImportant?.length ? `- 不在意: ${preference.notImportant.join('、')}` : ''}
${preference.useCase ? `- 使用场景: ${preference.useCase}` : ''}
${preference.brandPreference ? `- 品牌偏好: ${preference.brandPreference}` : ''}
`;
    }

    prompt += `
请给出：
1. 性价比排序（从高到低）
2. 明确推荐 1-2 个最适合用户的商品
3. 一句话核心建议（参考格式："这个价位下你更看重XX而不是YY，推荐ZZ"）
`;

    const result = await advisorAgent.generate(prompt);

    // 解析结果
    let adviceResult = {
      valueForMoney: [] as Array<{
        name: string;
        price: number;
        rank: number;
        score: number;
        pros: string[];
        cons: string[];
        summary: string;
      }>,
      recommendations: [] as Array<{
        name: string;
        price: number;
        reason: string;
        suitableFor: string;
        buyingAdvice?: string;
        link?: string;
      }>,
      summary: {
        coreAdvice: '',
        analysis: '',
        keyFactors: [] as string[],
        moneyTip: '',
      },
    };

    try {
      const text = result.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        adviceResult = {
          valueForMoney: parsed.valueForMoney || [],
          recommendations: parsed.recommendations || [],
          summary: parsed.summary || adviceResult.summary,
        };
      }
    } catch (error) {
      console.error('解析推荐结果失败:', error);
    }

    // 为推荐商品添加链接（如果原始数据有的话）
    if (options && adviceResult.recommendations.length > 0) {
      for (const rec of adviceResult.recommendations) {
        const originalOption = options.find(
          (opt) => opt.name.toLowerCase() === rec.name.toLowerCase()
        );
        if (originalOption?.link) {
          rec.link = originalOption.link;
        }
      }
    }

    return {
      specComparisons,
      ...adviceResult,
    };
  },
});

// 创建完整的 workflow
export const consumeDecisionWorkflow = createWorkflow({
  id: 'consume-decision-workflow',
  description: '日常消费决策工作流：分析参数差异 → 性价比排序 → 明确推荐',
  inputSchema: z.object({
    productType: z.string().describe('想买什么'),
    category: z.string().optional().describe('商品类别'),
    budget: z.number().describe('预算（元）'),
    budgetFlexibility: z.number().optional().describe('预算浮动范围'),
    options: z.array(productOptionSchema).optional().describe('已在考虑的选项'),
    preference: preferenceSchema.optional().describe('用户偏好'),
    additionalInfo: z.string().optional().describe('补充说明'),
  }),
  outputSchema: z.object({
    specComparisons: z.array(z.any()),
    valueForMoney: z.array(z.any()),
    recommendations: z.array(z.any()),
    summary: z.object({
      coreAdvice: z.string(),
      analysis: z.string(),
      keyFactors: z.array(z.string()),
      moneyTip: z.string().optional(),
    }),
  }),
})
  .then(analyzeStep)
  .then(adviseStep);

consumeDecisionWorkflow.commit();
