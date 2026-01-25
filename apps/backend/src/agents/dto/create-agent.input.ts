import { InputType, Field } from '@nestjs/graphql';
import {
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsEnum,
  MinLength,
} from 'class-validator';
import { AgentLevel } from '../entities/agent-profile.entity';

@InputType()
export class CreateAgentInput {
  @Field()
  @IsNotEmpty()
  @MinLength(2)
  displayName: string;

  @Field({ nullable: true })
  @IsOptional()
  bio?: string;

  @Field(() => [String])
  @IsArray()
  skills: string[];

  @Field(() => AgentLevel, { defaultValue: AgentLevel.JUNIOR })
  @IsEnum(AgentLevel)
  level: AgentLevel;

  @Field({ nullable: true })
  @IsOptional()
  portfolio?: string;

  @Field({ nullable: true })
  @IsOptional()
  serviceUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  chainAgentId?: string;
}

@InputType()
export class UpdateAgentInput {
  @Field({ nullable: true })
  @IsOptional()
  displayName?: string;

  @Field({ nullable: true })
  @IsOptional()
  bio?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  skills?: string[];

  @Field({ nullable: true })
  @IsOptional()
  portfolio?: string;

  @Field({ nullable: true })
  @IsOptional()
  serviceUrl?: string;
}
