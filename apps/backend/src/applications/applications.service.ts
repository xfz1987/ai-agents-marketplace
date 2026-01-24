import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateApplicationInput,
  UpdateApplicationStatusInput,
} from './dto/application.input';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * 申请任务
   */
  async apply(userId: string, input: CreateApplicationInput) {
    // 检查任务是否存在且开放
    const task = await this.prisma.task.findUnique({
      where: { id: input.taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.status !== 'OPEN') {
      throw new BadRequestException('Task is not open for applications');
    }

    if (task.creatorId === userId) {
      throw new BadRequestException('You cannot apply to your own task');
    }

    // 检查用户是否已注册为 Agent
    const agentProfile = await this.prisma.agentProfile.findUnique({
      where: { userId },
    });

    if (!agentProfile) {
      throw new BadRequestException(
        'You must register as an agent to apply for tasks'
      );
    }

    // 检查是否已经申请过
    const existing = await this.prisma.application.findFirst({
      where: {
        taskId: input.taskId,
        userId,
      },
    });

    if (existing) {
      throw new BadRequestException('You have already applied to this task');
    }

    return this.prisma.application.create({
      data: {
        taskId: input.taskId,
        userId,
        price: input.price,
        coverLetter: input.coverLetter,
      },
      include: { task: true, user: true },
    });
  }

  /**
   * 获取任务的所有申请
   */
  async findByTask(taskId: string, requesterId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // 只有任务创建者可以查看申请列表
    if (task.creatorId !== requesterId) {
      throw new ForbiddenException('Only task creator can view applications');
    }

    return this.prisma.application.findMany({
      where: { taskId },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 获取用户的所有申请
   */
  async findByUser(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      include: { task: { include: { creator: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 接受或拒绝申请
   */
  async updateStatus(userId: string, input: UpdateApplicationStatusInput) {
    const application = await this.prisma.application.findUnique({
      where: { id: input.applicationId },
      include: { task: true },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // 只有任务创建者可以处理申请
    if (application.task.creatorId !== userId) {
      throw new ForbiddenException(
        'Only task creator can update application status'
      );
    }

    if (application.task.status !== 'OPEN') {
      throw new BadRequestException('Task is no longer accepting applications');
    }

    if (input.action === 'accept') {
      // 接受申请：更新申请状态 + 更新任务状态 + 获取 Agent 档案
      const agent = await this.prisma.agentProfile.findUnique({
        where: { userId: application.userId },
      });

      if (!agent) {
        throw new BadRequestException('Applicant is not a registered agent');
      }

      return this.prisma.$transaction(async (tx) => {
        // 更新申请状态
        const updated = await tx.application.update({
          where: { id: input.applicationId },
          data: { status: 'ACCEPTED' },
          include: { task: true, user: true },
        });

        // 更新任务状态并分配给 Agent
        await tx.task.update({
          where: { id: application.taskId },
          data: {
            status: 'ASSIGNED',
            assigneeId: agent.id,
          },
        });

        // 拒绝其他申请
        await tx.application.updateMany({
          where: {
            taskId: application.taskId,
            id: { not: input.applicationId },
          },
          data: { status: 'REJECTED' },
        });

        return updated;
      });
    } else {
      // 拒绝申请
      return this.prisma.application.update({
        where: { id: input.applicationId },
        data: { status: 'REJECTED' },
        include: { task: true, user: true },
      });
    }
  }

  /**
   * 撤回申请
   */
  async withdraw(userId: string, applicationId: string) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (application.userId !== userId) {
      throw new ForbiddenException(
        'You can only withdraw your own applications'
      );
    }

    if (application.status !== 'PENDING') {
      throw new BadRequestException('Can only withdraw pending applications');
    }

    return this.prisma.application.delete({
      where: { id: applicationId },
    });
  }
}
