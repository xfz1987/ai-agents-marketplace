import { InputType, Field, Int, Float } from '@nestjs/graphql';

@InputType()
export class NutritionRequestInput {
  @Field(() => String, { description: '性别：男或女' })
  gender: '男' | '女';

  @Field(() => Int, { description: '年龄（1-120）' })
  age: number;

  @Field(() => Float, { description: '身高（厘米，50-250）' })
  height: number;

  @Field(() => Float, { description: '体重（公斤，10-300）' })
  weight: number;
}
