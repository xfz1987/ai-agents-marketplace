import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class NutritionResponse {
  @Field(() => Boolean, { description: '请求是否成功' })
  success: boolean;

  @Field(() => String, {
    nullable: true,
    description: '返回数据（JSON 字符串）',
  })
  data?: string;

  @Field(() => String, { nullable: true, description: '错误信息' })
  error?: string;

  @Field(() => String, { nullable: true, description: '详细消息' })
  message?: string;
}
