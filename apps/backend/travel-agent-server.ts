import 'dotenv/config';
import express from 'express';
import { json } from 'body-parser';
import { join } from 'path';
import { travelPlannerAgent } from './src/agents/travel/mastra/agents/travel-planner-agent';
import { itineraryAgent } from './src/agents/travel/mastra/agents/itinerary-agent';

const app = express();
const PORT = 3111;

// 中间件
app.use(json());
app.use(express.static(join(__dirname, 'public')));

// GraphQL endpoint
app.post('/graphql', async (req, res) => {
  try {
    const { query, variables } = req.body;

    // 检查是否是 generateTravelPlan mutation
    if (!query.includes('generateTravelPlan')) {
      return res.status(400).json({
        errors: [{ message: 'Unsupported query' }],
      });
    }

    const input = variables.input;
    console.log('📝 收到旅行规划请求:', input);

    // Step 1: 目的地分析
    console.log('⏳ Step 1: 分析目的地...');
    const analysisPrompt = `
旅行需求信息：
- 目的地：${input.destination}
- 旅行天数：${input.duration}天
- 预算：${input.budget}元人民币
- 旅行人数：${input.travelers}人
- 旅行偏好：${input.preferences.join('、')}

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

    const analysisResult = await travelPlannerAgent.generate(analysisPrompt);
    const jsonMatch = analysisResult.text?.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析分析结果');
    }
    const destinationAnalysis = JSON.parse(jsonMatch[0]);
    console.log('✅ 目的地分析完成');

    // Step 2: 生成行程
    console.log('⏳ Step 2: 生成详细行程...');
    const itineraryPrompt = `
旅行信息：
- 目的地：${input.destination}
- 旅行天数：${input.duration}天
- 预算：${input.budget}元人民币
- 旅行人数：${input.travelers}人
- 旅行偏好：${input.preferences.join('、')}

目的地分析结果：
- 最佳旅行季节：${destinationAnalysis.bestSeason}
- 必游景点：${destinationAnalysis.highlights.join('、')}
- 预算范围：${destinationAnalysis.estimatedCost.min}-${destinationAnalysis.estimatedCost.max}元

请根据以上信息，制定详细的每日行程安排。

请严格按照以下 JSON 格式返回结果（不要添加其他文字）：
{
  "dailyItinerary": [
    {
      "day": 1,
      "title": "第一天标题",
      "morning": {
        "time": "09:00-12:00",
        "activity": "活动名称",
        "location": "地点",
        "cost": 100,
        "tips": "小贴士"
      },
      "afternoon": {
        "time": "14:00-17:00",
        "activity": "活动名称",
        "location": "地点",
        "cost": 150,
        "tips": "小贴士"
      },
      "evening": {
        "time": "18:00-21:00",
        "activity": "活动名称",
        "location": "地点",
        "cost": 200,
        "tips": "小贴士"
      },
      "dailyCost": 450
    }
  ],
  "transportation": {
    "arrival": "到达方式建议",
    "local": "当地交通建议",
    "departure": "离开方式建议"
  },
  "packingList": ["物品1", "物品2", "物品3"],
  "summary": "行程总结"
}`;

    const itineraryResult = await itineraryAgent.generate(itineraryPrompt);
    const itineraryMatch = itineraryResult.text?.match(/\{[\s\S]*\}/);
    if (!itineraryMatch) {
      throw new Error('无法解析行程结果');
    }
    const itinerary = JSON.parse(itineraryMatch[0]);
    console.log('✅ 行程规划完成');

    // 返回结果
    const response = {
      data: {
        generateTravelPlan: {
          userInput: input,
          destinationAnalysis,
          itinerary,
          generatedAt: new Date().toISOString(),
        },
      },
    };

    res.json(response);
  } catch (error) {
    console.error('❌ 错误:', error);
    res.status(500).json({
      errors: [{ message: error.message || '生成旅行计划失败' }],
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 Travel Agent Server 已启动！`);
  console.log(`📍 服务地址: http://localhost:${PORT}`);
  console.log(`🌏 Travel Agent UI: http://localhost:${PORT}/travel-agent.html`);
  console.log(`🔌 GraphQL API: http://localhost:${PORT}/graphql`);
});