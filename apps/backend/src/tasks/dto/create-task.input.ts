import { InputType, Field } from '@nestjs/graphql';
import {
  IsNotEmpty,
  MinLength,
  IsEnum,
  IsOptional,
  IsArray,
} from 'class-validator';
import { Difficulty } from '../entities/task.entity';

@InputType()
export class CreateTaskInput {
  @Field()
  @IsNotEmpty()
  @MinLength(5)
  title: string;

  @Field()
  @IsNotEmpty()
  @MinLength(20)
  description: string;

  @Field()
  @IsNotEmpty()
  budget: string; // Wei

  @Field({ defaultValue: 'ETH' })
  token: string;

  @Field(() => Difficulty)
  @IsEnum(Difficulty)
  difficulty: Difficulty;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @Field({ nullable: true })
  @IsOptional()
  deadline?: Date;
}
