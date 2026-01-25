import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { travelPlannerAgent } from './agents/travel-planner-agent';
import { itineraryAgent } from './agents/itinerary-agent';
import { travelWorkflow } from './workflows/travel-workflow';

// 注册 Mastra 实例
export const mastra = new Mastra({
  workflows: { travelWorkflow },
  agents: { travelPlannerAgent, itineraryAgent },
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
});
