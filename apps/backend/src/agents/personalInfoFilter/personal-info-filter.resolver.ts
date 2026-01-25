import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { PersonalInfoFilterService } from './personal-info-filter.service';
import { FilterRequestInput, AutoFetchFilterInput } from './dto/filter-request.input';
import { FilterResponse } from './dto/filter-response.dto';

@Resolver()
export class PersonalInfoFilterResolver {
  constructor(
    private readonly personalInfoFilterService: PersonalInfoFilterService
  ) {}

  /**
   * 手动输入模式：用户提供信息列表，Agent 进行过滤和总结
   */
  @Mutation(() => FilterResponse, {
    description:
      '个人信息过滤与总结（手动模式）：从用户提供的信息中筛选出需要行动的事项',
  })
  async filterPersonalInfo(
    @Args('input') input: FilterRequestInput
  ): Promise<FilterResponse> {
    return this.personalInfoFilterService.filter(input);
  }

  /**
   * 自动抓取模式：自动从 GitHub、Google Calendar 拉取数据，然后过滤和总结
   */
  @Mutation(() => FilterResponse, {
    description:
      '个人信息过滤与总结（自动模式）：自动从 GitHub 和 Google Calendar 拉取数据，筛选出需要行动的事项',
  })
  async autoFetchAndFilter(
    @Args('input') input: AutoFetchFilterInput
  ): Promise<FilterResponse> {
    return this.personalInfoFilterService.autoFetchAndFilter(input);
  }
}
