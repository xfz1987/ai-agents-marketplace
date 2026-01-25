import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { TravelService } from './travel.service';
import { TravelRequestInput } from './dto/travel-request.input';
import { TravelResponseDto } from './dto/travel-response.dto';

@Resolver()
export class TravelResolver {
  constructor(private readonly travelService: TravelService) {}

  @Mutation(() => TravelResponseDto, {
    description: '生成旅行计划',
  })
  async generateTravelPlan(
    @Args('input') input: TravelRequestInput,
  ): Promise<TravelResponseDto> {
    return this.travelService.generateTravelPlan(input);
  }
}
