import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { filterAgent } from './agents/filter-agent';
import { summaryAgent } from './agents/summary-agent';
import { fetcherAgent } from './agents/fetcher-agent';
import { infoFilterWorkflow } from './workflows/info-filter-workflow';

// 注册 Mastra 实例
export const mastra = new Mastra({
  workflows: { infoFilterWorkflow },
  agents: { filterAgent, summaryAgent, fetcherAgent },
  logger: new PinoLogger({
    name: 'PersonalInfoFilter',
    level: 'info',
  }),
});
