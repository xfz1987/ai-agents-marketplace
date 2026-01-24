import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

@InputType()
export class CreateApplicationInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  taskId: string;

  @Field({ nullable: true })
  @IsOptional()
  price?: string;

  @Field({ nullable: true })
  @IsOptional()
  coverLetter?: string;
}

@InputType()
export class UpdateApplicationStatusInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  applicationId: string;

  @Field()
  @IsNotEmpty()
  action: 'accept' | 'reject';
}
