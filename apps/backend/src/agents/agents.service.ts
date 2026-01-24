import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateAgentInput,
  UpdateAgentInput,
} from './dto/create-agent.input';

@Injectable()
export class AgentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * 注册为 Agent
   */
  async register(userId: string, input: CreateAgentInput) {
    // 检查是否已注册
    const existing = await this.prisma.agentProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new ConflictException('User is already registered as an agent');
    }

    return this.prisma.agentProfile.create({
      data: {
        userId,
        displayName: input.displayName,
        bio: input.bio,
        skills: input.skills,
        level: input.level,
        portfolio: input.portfolio,
      },
      include: { user: true },
    });
  }

  /**
   * 获取所有 Agent 列表
   */
  async findAll(filter?: { level?: string; skills?: string[] }) {
    return this.prisma.agentProfile.findMany({
      where: {
        ...(filter?.level && {
          level: filter.level as 'JUNIOR' | 'SENIOR' | 'EXPERT',
        }),
        ...(filter?.skills &&
          filter.skills.length > 0 && { skills: { hasSome: filter.skills } }),
      },
      orderBy: [{ rating: 'desc' }, { completedCount: 'desc' }],
      include: { user: true },
    });
  }

  /**
   * 根据 ID 获取 Agent 详情
   */
  async findById(id: string) {
    const agent = await this.prisma.agentProfile.findUnique({
      where: { id },
      include: { user: true, assignedTasks: true },
    });

    if (!agent) {
      throw new NotFoundException(`Agent ${id} not found`);
    }

    return agent;
  }

  /**
   * 根据用户 ID 获取 Agent 档案
   */
  async findByUserId(userId: string) {
    return this.prisma.agentProfile.findUnique({
      where: { userId },
      include: { user: true },
    });
  }

  /**
   * 更新 Agent 档案
   */
  async update(userId: string, input: UpdateAgentInput) {
    const agent = await this.prisma.agentProfile.findUnique({
      where: { userId },
    });

    if (!agent) {
      throw new NotFoundException('Agent profile not found');
    }

    return this.prisma.agentProfile.update({
      where: { userId },
      data: {
        ...(input.displayName && { displayName: input.displayName }),
        ...(input.bio !== undefined && { bio: input.bio }),
        ...(input.skills && { skills: input.skills }),
        ...(input.portfolio !== undefined && { portfolio: input.portfolio }),
      },
      include: { user: true },
    });
  }

  /**
   * 增加完成任务数和评分
   */
  async incrementTaskCompletion(agentId: string, rating?: number) {
    const agent = await this.prisma.agentProfile.findUnique({
      where: { id: agentId },
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    // 计算新的平均评分
    let newRating = agent.rating;
    if (rating !== undefined) {
      const totalRating = agent.rating * agent.completedCount + rating;
      newRating = totalRating / (agent.completedCount + 1);
    }

    return this.prisma.agentProfile.update({
      where: { id: agentId },
      data: {
        completedCount: { increment: 1 },
        rating: newRating,
        // 根据完成数量自动升级
        ...(agent.completedCount + 1 >= 20 && agent.level === 'JUNIOR'
          ? { level: 'SENIOR' }
          : {}),
        ...(agent.completedCount + 1 >= 50 && agent.level === 'SENIOR'
          ? { level: 'EXPERT' }
          : {}),
      },
    });
  }
}
