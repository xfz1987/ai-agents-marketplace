import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsNumber, IsArray, Min, Max } from 'class-validator';

@InputType()
export class TravelRequestInput {
  @Field(() => String, { description: '目的地（城市或国家）' })
  @IsString()
  destination: string;

  @Field(() => Int, { description: '旅行天数' })
  @IsNumber()
  @Min(1)
  @Max(30)
  duration: number;

  @Field(() => Int, { description: '预算（人民币）' })
  @IsNumber()
  @Min(100)
  budget: number;

  @Field(() => Int, { description: '旅行人数' })
  @IsNumber()
  @Min(1)
  @Max(20)
  travelers: number;

  @Field(() => [String], { description: '旅行偏好（如：美食、文化、自然风光等）' })
  @IsArray()
  preferences: string[];
}
