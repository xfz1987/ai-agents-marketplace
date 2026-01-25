import 'dotenv/config';
import { travelPlannerAgent } from './src/agents/travel/mastra/agents/travel-planner-agent';
import { itineraryAgent } from './src/agents/travel/mastra/agents/itinerary-agent';

/**
 * 直接测试 Travel Agents（不使用 workflow）
 * 这个测试脚本绕过了 Mastra workflow API 的问题
 */
async function testTravelAgentsDirect() {
  console.log('🚀 开始直接测试旅游规划 Agents...\n');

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
    console.log('📋 分析结果（原始）：');
    console.log(analysisResult.text);
    console.log('\n');

    // 解析结果
    const jsonMatch = analysisResult.text?.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('无法解析分析结果');
    }
    const analysisData = JSON.parse(jsonMatch[0]);

    console.log('📋 解析后的分析数据：');
    console.log(JSON.stringify(analysisData, null, 2));
    console.log('\n');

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

    console.log('✅ 行程规划完成！\n');
    console.log('📋 行程结果（原始）：');
    console.log(itineraryResult.text);
    console.log('\n');

    // 解析行程结果
    const itineraryMatch = itineraryResult.text?.match(/\{[\s\S]*\}/);
    if (!itineraryMatch) {
      throw new Error('无法解析行程结果');
    }
    const itineraryData = JSON.parse(itineraryMatch[0]);

    console.log('📋 解析后的行程数据：');
    console.log(JSON.stringify(itineraryData, null, 2));
    console.log('\n');

    // 组装完整结果
    const finalResult = {
      userInput: userInfo,
      destinationAnalysis: analysisData,
      itinerary: itineraryData,
      generatedAt: new Date().toISOString(),
    };

    console.log('✅ 旅行计划生成成功！\n');
    console.log('📋 完整结果：');
    console.log(JSON.stringify(finalResult, null, 2));

  } catch (error) {
    console.error('❌ 错误：', error);
    process.exit(1);
  }
}

testTravelAgentsDirect();
