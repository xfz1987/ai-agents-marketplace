import { ObjectType, Field, Int } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-scalars';

@ObjectType()
export class TravelResponseDto {
  @Field(() => GraphQLJSON, { description: '用户输入信息' })
  userInput: {
    destination: string;
    duration: number;
    budget: number;
    travelers: number;
    preferences: string[];
  };

  @Field(() => GraphQLJSON, { description: '目的地分析结果' })
  destinationAnalysis: {
    destination: string;
    bestSeason: string;
    estimatedCost: any;
    highlights: string[];
    tips: string[];
    warnings: string[];
  };

  @Field(() => GraphQLJSON, { description: '详细行程安排' })
  itinerary: {
    dailyItinerary: any[];
    transportation: any;
    packingList: string[];
    summary: string;
  };

  @Field(() => String, { description: '生成时间' })
  generatedAt: string;
}
