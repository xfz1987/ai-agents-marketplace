// TODO: 修复 Mastra workflow API 后再启用此测试
// 目前请使用 test-agents-simple.ts 来测试 travel agents

/*
import { mastra } from './src/agents/travel/mastra';

async function testTravelAgent() {
  console.log('🚀 开始测试旅游规划 Agent...\n');

  try {
    // 获取 workflow
    const workflows = mastra.getWorkflows();
    const travelWorkflow = workflows.travelWorkflow;

    // 测试数据
    const testInput = {
      destination: '京都',
      duration: 3,
      budget: 5000,
      travelers: 2,
      preferences: ['文化', '美食', '寺庙'],
    };

    console.log('📝 输入数据：');
    console.log(JSON.stringify(testInput, null, 2));
    console.log('\n⏳ 正在生成旅行计划...\n');

    // 执行 workflow
    const result = await travelWorkflow.execute({
      inputData: testInput,
    });

    console.log('✅ 旅行计划生成成功！\n');
    console.log('📋 结果：');
    console.log(JSON.stringify(result.results, null, 2));
  } catch (error) {
    console.error('❌ 错误：', error);
  }
}

testTravelAgent();
*/

console.log('此测试文件已被注释，请使用 test-agents-simple.ts 来测试 travel agents');
