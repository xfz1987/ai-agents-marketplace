import 'dotenv/config';
import { travelPlannerAgent } from './src/agents/travel/mastra/agents/travel-planner-agent';
import { itineraryAgent } from './src/agents/travel/mastra/agents/itinerary-agent';

async function testTravelAgents() {
  console.log('🚀 开始测试旅游规划 Agent...\n');

  try {
    // 测试数据
    const userInfo = {
      destination: '京都',
      duration: 3,
      budget: 5000,
      travelers: 2,
      preferences: ['文化', '美食', '寺庙'],
    };

    console.log('📝 输入数据：');
    console.log(JSON.stringify(userInfo, null, 2));
    console.log('\n⏳ Step 1: 正在分析目的地...\n');

    // Step 1: 调用目的地分析 Agent
    const analysisPrompt = `
旅行需求信息：
- 目的地：${userInfo.destination}
- 旅行天数：${userInfo.duration}天
- 预算：${userInfo.budget}元人民币
- 旅行人数：${userInfo.travelers}人
- 旅行偏好：${userInfo.preferences.join('、')}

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

    console.log('✅ 目的地分析完成！\n');
    console.log('📋 分析结果：');
    console.log(analysisResult.text);
    console.log('\n');

    // 解析结果
    const jsonMatch = analysisResult.text?.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析分析结果');
    }
    const analysisData = JSON.parse(jsonMatch[0]);

    console.log('⏳ Step 2: 正在生成详细行程...\n');

    // Step 2: 调用行程规划 Agent
    const itineraryPrompt = `
旅行信息：
- 目的地：${userInfo.destination}
- 旅行天数：${userInfo.duration}天
- 预算：${userInfo.budget}元人民币
- 旅行人数：${userInfo.travelers}人
- 旅行偏好：${userInfo.preferences.join('、')}

目的地分析结果：
- 最佳旅行季节：${analysisData.bestSeason}
- 必游景点：${analysisData.highlights.join('、')}
- 预算范围：${analysisData.estimatedCost.min}-${analysisData.estimatedCost.max}元

请根据以上信息，制定详细的每日行程安排。`;

    const itineraryResult = await itineraryAgent.generate(itineraryPrompt);

    console.log('✅ 行程规划完成！\n');
    console.log('📋 行程结果：');
    console.log(itineraryResult.text);

  } catch (error) {
    console.error('❌ 错误：', error);
  }
}

testTravelAgents();
