import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { PersonalInfoFilterService } from './personal-info-filter.service';
import { FilterRequestInput } from './dto/filter-request.input';
import { FilterResponse } from './dto/filter-response.dto';

@Resolver()
export class PersonalInfoFilterResolver {
  constructor(
    private readonly personalInfoFilterService: PersonalInfoFilterService
  ) {}

  @Mutation(() => FilterResponse, {
    description:
      '个人信息过滤与总结：从邮件、GitHub、日程等多源信息中筛选出需要你行动的事项',
  })
  async filterPersonalInfo(
    @Args('input') input: FilterRequestInput
  ): Promise<FilterResponse> {
    return this.personalInfoFilterService.filter(input);
  }
}
