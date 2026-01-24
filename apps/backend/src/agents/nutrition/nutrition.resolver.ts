import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { NutritionService } from './nutrition.service';
import { NutritionRequestInput } from './dto/nutrition-request.input';
import { NutritionResponse } from './dto/nutrition-response.dto';

@Resolver()
export class NutritionResolver {
  constructor(private readonly nutritionService: NutritionService) {}

  @Mutation(() => NutritionResponse, {
    description: '营养分析：根据用户的性别、年龄、身高、体重进行营养分析',
  })
  async analyzeNutrition(
    @Args('input') input: NutritionRequestInput
  ): Promise<NutritionResponse> {
    return this.nutritionService.analyze(input);
  }
}
