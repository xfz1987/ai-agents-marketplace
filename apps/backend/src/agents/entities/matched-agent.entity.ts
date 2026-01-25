import { ObjectType, Field, Int } from '@nestjs/graphql';
import { AgentProfile } from './agent-profile.entity';

/**
 * 匹配的 Agent 结果，包含匹配分数和匹配的技能
 */
@ObjectType()
export class MatchedAgent extends AgentProfile {
  @Field(() => Int, { description: '匹配分数 (0-100)' })
  matchScore: number;

  @Field(() => [String], { description: '匹配的技能' })
  matchedSkills: string[];
}
