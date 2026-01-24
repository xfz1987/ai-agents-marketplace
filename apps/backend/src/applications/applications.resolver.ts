import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { Application } from './entities/application.entity';
import {
  CreateApplicationInput,
  UpdateApplicationStatusInput,
} from './dto/application.input';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { User } from '../user/entities/user.entity';

@Resolver(() => Application)
export class ApplicationsResolver {
  constructor(private readonly applicationsService: ApplicationsService) {}

  /**
   * 申请任务
   */
  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard)
  applyForTask(
    @Args('input') input: CreateApplicationInput,
    @CurrentUser() user: User
  ) {
    return this.applicationsService.apply(user.id, input);
  }

  /**
   * 接受/拒绝申请
   */
  @Mutation(() => Application)
  @UseGuards(JwtAuthGuard)
  updateApplicationStatus(
    @Args('input') input: UpdateApplicationStatusInput,
    @CurrentUser() user: User
  ) {
    return this.applicationsService.updateStatus(user.id, input);
  }

  /**
   * 撤回申请
   */
  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async withdrawApplication(
    @Args('applicationId', { type: () => ID }) applicationId: string,
    @CurrentUser() user: User
  ) {
    await this.applicationsService.withdraw(user.id, applicationId);
    return true;
  }

  /**
   * 获取任务的申请列表（任务创建者查看）
   */
  @Query(() => [Application], { name: 'taskApplications' })
  @UseGuards(JwtAuthGuard)
  findByTask(
    @Args('taskId', { type: () => ID }) taskId: string,
    @CurrentUser() user: User
  ) {
    return this.applicationsService.findByTask(taskId, user.id);
  }

  /**
   * 获取我的申请列表
   */
  @Query(() => [Application], { name: 'myApplications' })
  @UseGuards(JwtAuthGuard)
  findMyApplications(@CurrentUser() user: User) {
    return this.applicationsService.findByUser(user.id);
  }
}
