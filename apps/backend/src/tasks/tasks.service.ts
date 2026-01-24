import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskInput } from './dto/create-task.input';
import { TaskFilterInput } from './dto/task-filter.input';
import { TaskStatus } from './entities/task.entity';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, input: CreateTaskInput) {
    return this.prisma.task.create({
      data: {
        ...input,
        creatorId: userId,
        status: TaskStatus.OPEN, // MVP: 默认开放，后续结合链上事件确认
      },
      include: { creator: true },
    });
  }

  async findAll(filter?: TaskFilterInput) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (filter?.status) {
      where.status = filter.status;
    }

    if (filter?.difficulties && filter.difficulties.length > 0) {
      where.difficulty = { in: filter.difficulties };
    }

    if (filter?.tags && filter.tags.length > 0) {
      where.tags = { hasSome: filter.tags };
    }

    if (filter?.creatorId) where.creatorId = filter.creatorId;
    if (filter?.assigneeId) where.assigneeId = filter.assigneeId;

    // TODO: 实现 Budget 范围查询 (需要处理 String/BigInt 比较)

    return this.prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        creator: true,
        // assignee: true // 暂时注释，只要 Schema 还没完全生成
      },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { creator: true },
    });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async updateTxHash(id: string, txHash: string) {
    return this.prisma.task.update({
      where: { id },
      data: { txHash },
    });
  }
}
