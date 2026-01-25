import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { analyzerAgent } from './agents/analyzer-agent';
import { advisorAgent } from './agents/advisor-agent';
import { consumeDecisionWorkflow } from './workflows/consume-decision-workflow';

// 注册 Mastra 实例
export const mastra = new Mastra({
  workflows: { consumeDecisionWorkflow },
  agents: { analyzerAgent, advisorAgent },
  logger: new PinoLogger({
    name: 'ConsumeHelper',
    level: 'info',
  }),
});
