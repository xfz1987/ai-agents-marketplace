import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { travelPlannerAgent } from '../agents/travel-planner-agent';
import { itineraryAgent } from '../agents/itinerary-agent';

// Step 1: 旅行目的地分析
const destinationAnalysisStep = createStep({
  id: 'destination-analysis',
  inputSchema: z.object({
    destination: z.string(),
    duration: z.number(),
    budget: z.number(),
    travelers: z.number(),
    preferences: z.array(z.string()),
  }),
  outputSchema: z.object({
    destination: z.string(),
    bestSeason: z.string(),
    estimatedCost: z.object({
      min: z.number(),
      max: z.number(),
      breakdown: z.object({
        accommodation: z.string(),
        food: z.string(),
        transportation: z.string(),
        activities: z.string(),
      }),
    }),
    highlights: z.array(z.string()),
    tips: z.array(z.string()),
    warnings: z.array(z.string()),
    userInput: z.object({
      destination: z.string(),
      duration: z.number(),
      budget: z.number(),
      travelers: z.number(),
      preferences: z.array(z.string()),
    }),
  }),
  execute: async ({ inputData }) => {
    const { destination, duration, budget, travelers, preferences } = inputData;

    // 调用 travel-planner-agent 进行目的地分析
    const userInput = `
旅行需求信息：
- 目的地：${destination}
- 旅行天数：${duration}天
- 预算：${budget}元人民币
- 旅行人数：${travelers}人
- 旅行偏好：${preferences.join('、')}

请分析该目的地的特点，并给出旅行建议。

请严格按照以下 JSON 格式返回结果（不要添加其他文字）：
{
  "destination": "目的地名称",
  "bestSeason": "最佳旅行季节",
  "estimatedCost": {
    "min": 最低预算,
    "max": 最高预算,
    "breakdown": {
      "accommodation": "住宿费用范围",
      "food": "餐饮费用范围",
      "transportation": "交通费用范围",
      "activities": "活动费用范围"
    }
  },
  "highlights": ["必游景点1", "必游景点2", "必游景点3"],
  "tips": ["旅行建议1", "旅行建议2", "旅行建议3"],
  "warnings": ["注意事项1", "注意事项2"]
}`;

    const result = await travelPlannerAgent.generate(userInput);

    // 解析 agent 返回的结果
    let analysisData;
    try {
      const text = result.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('未找到 JSON 数据');
      }
    } catch (error) {
      console.error('解析目的地分析结果失败:', error);
      throw new Error('目的地分析数据格式错误');
    }

    return {
      ...analysisData,
      userInput: { destination, duration, budget, travelers, preferences },
    };
  },
});

// Step 2: 生成详细行程
const generateItineraryStep = createStep({
  id: 'generate-itinerary',
  inputSchema: z.object({
    destination: z.string(),
    bestSeason: z.string(),
    estimatedCost: z.object({
      min: z.number(),
      max: z.number(),
      breakdown: z.object({
        accommodation: z.string(),
        food: z.string(),
        transportation: z.string(),
        activities: z.string(),
      }),
    }),
    highlights: z.array(z.string()),
    tips: z.array(z.string()),
    warnings: z.array(z.string()),
    userInput: z.object({
      destination: z.string(),
      duration: z.number(),
      budget: z.number(),
      travelers: z.number(),
      preferences: z.array(z.string()),
    }),
  }),
  outputSchema: z.object({
    dailyItinerary: z.array(z.any()),
    transportation: z.any(),
    packingList: z.array(z.string()),
    summary: z.string(),
  }),
  execute: async ({ inputData }) => {
    const { userInput, highlights, bestSeason, ...analysisData } = inputData;

    // 构建给 itinerary-agent 的提示
    const prompt = `
旅行信息：
- 目的地：${userInput.destination}
- 旅行天数：${userInput.duration}天
- 预算：${userInput.budget}元人民币
- 旅行人数：${userInput.travelers}人
- 旅行偏好：${userInput.preferences.join('、')}

目的地分析结果：
- 最佳旅行季节：${bestSeason}
- 必游景点：${highlights.join('、')}
- 预算范围：${analysisData.estimatedCost.min}-${analysisData.estimatedCost.max}元

请根据以上信息，制定详细的每日行程安排。`.trim();

    // 调用 itinerary-agent
    const result = await itineraryAgent.generate(prompt);

    // 解析 agent 返回的行程
    let itineraryData;
    try {
      const text = result.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        itineraryData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('未找到 JSON 数据');
      }
    } catch (error) {
      console.error('解析行程结果失败:', error);
      throw new Error('行程数据格式错误');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return itineraryData;
  },
});

// Step 3: 生成最终旅行计划报告
const generateTravelReportStep = createStep({
  id: 'generate-travel-report',
  inputSchema: z.object({
    dailyItinerary: z.array(z.any()),
    transportation: z.any(),
    packingList: z.array(z.string()),
    summary: z.string(),
  }),
  outputSchema: z.object({
    userInput: z.object({
      destination: z.string(),
      duration: z.number(),
      budget: z.number(),
      travelers: z.number(),
      preferences: z.array(z.string()),
    }),
    destinationAnalysis: z.object({
      destination: z.string(),
      bestSeason: z.string(),
      estimatedCost: z.any(),
      highlights: z.array(z.string()),
      tips: z.array(z.string()),
      warnings: z.array(z.string()),
    }),
    itinerary: z.object({
      dailyItinerary: z.array(z.any()),
      transportation: z.any(),
      packingList: z.array(z.string()),
      summary: z.string(),
    }),
    generatedAt: z.string(),
  }),
  // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/unbound-method
  execute: async ({ inputData, getStepResult }) => {
    // 获取目的地分析结果
    const analysisResult = getStepResult(destinationAnalysisStep);

    if (!analysisResult) {
      throw new Error('目的地分析步骤失败');
    }

    const { userInput, ...analysisData } = analysisResult;

    // 组装完整的旅行计划报告
    const report = {
      userInput,
      destinationAnalysis: analysisData,
      itinerary: {
        dailyItinerary: inputData.dailyItinerary,
        transportation: inputData.transportation,
        packingList: inputData.packingList,
        summary: inputData.summary,
      },
      generatedAt: new Date().toISOString(),
    };

    return report;
  },
});

// 创建完整的 workflow
export const travelWorkflow = createWorkflow({
  id: 'travel-workflow',
  description: '完整的旅行规划工作流',
  inputSchema: z.object({
    destination: z.string().describe('目的地（城市或国家）'),
    duration: z.number().min(1).max(30).describe('旅行天数'),
    budget: z.number().min(100).describe('预算（人民币）'),
    travelers: z.number().min(1).max(20).describe('旅行人数'),
    preferences: z.array(z.string()).describe('旅行偏好'),
  }),
  outputSchema: z.object({
    userInput: z.object({
      destination: z.string(),
      duration: z.number(),
      budget: z.number(),
      travelers: z.number(),
      preferences: z.array(z.string()),
    }),
    destinationAnalysis: z.object({
      destination: z.string(),
      bestSeason: z.string(),
      estimatedCost: z.any(),
      highlights: z.array(z.string()),
      tips: z.array(z.string()),
      warnings: z.array(z.string()),
    }),
    itinerary: z.object({
      dailyItinerary: z.array(z.any()),
      transportation: z.any(),
      packingList: z.array(z.string()),
      summary: z.string(),
    }),
    generatedAt: z.string(),
  }),
})
  .then(destinationAnalysisStep)
  .then(generateItineraryStep)
  .then(generateTravelReportStep);

travelWorkflow.commit();

