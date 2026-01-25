import { Injectable, NotFoundException } from '@nestjs/common';
// HR TMrigger
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateAgentInput,
  UpdateAgentInput,
} from './dto/create-agent.input';

@Injectable()
export class AgentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * 发布为 Agent
   */
  async register(userId: string, input: CreateAgentInput) {
    // 移除已注册检查，允许用户拥有多个 Agent
    // 但我们可以检查是否已经有完全相同的 serviceUrl 或其他业务唯一性限制，这里暂时完全放开

    return this.prisma.agentProfile.create({
      data: {
        userId,
        displayName: input.displayName,
        bio: input.bio,
        skills: input.skills,
        level: input.level,
        portfolio: input.portfolio,
        // @ts-ignore: Prisma client type generation issue
        serviceUrl: input.serviceUrl,
        chainAgentId: input.chainAgentId,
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
   * 根据用户 ID 获取 Agent 档案列表
   */
  async findByUserId(userId: string) {
    return this.prisma.agentProfile.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
      include: { user: true },
    });
  }

  /**
   * 更新 Agent 档案
   */
  /**
   * 更新 Agent 档案
   */
  async update(id: string, userId: string, input: UpdateAgentInput) {
    // 1. 查找指定 ID 且属于该用户的 Agent
    const agent = await this.prisma.agentProfile.findFirst({
      where: { id, userId },
    });

    if (!agent) {
      throw new NotFoundException('Agent profile not found or access denied');
    }

    // 2. 使用 ID 进行更新
    return this.prisma.agentProfile.update({
      where: { id },
      data: {
        ...(input.displayName && { displayName: input.displayName }),
        ...(input.bio !== undefined && { bio: input.bio }),
        ...(input.skills && { skills: input.skills }),
        ...(input.portfolio !== undefined && { portfolio: input.portfolio }),
        // @ts-ignore: Prisma client type generation issue
        ...(input.serviceUrl !== undefined && { serviceUrl: input.serviceUrl }),
      },
      include: { user: true },
    });
  }

  /**
   * 根据技能匹配 Agent
   * 智能匹配算法：按技能交集数量、等级匹配度、完成率和评分综合排序
   */
  async matchBySkills(
    skills: string[],
    difficulty?: string,
    limit = 10
  ): Promise<any[]> {
    // 获取与任意技能匹配的 Agent
    const agents = await this.prisma.agentProfile.findMany({
      where: {
        skills: {
          hasSome: skills,
        },
      },
      include: { user: true },
    });

    // 计算匹配分数并排序
    const scoredAgents = agents.map((agent) => {
      // 技能匹配数量 (0-1)
      const matchedSkills = agent.skills.filter((s) => skills.includes(s));
      const skillScore =
        skills.length > 0 ? matchedSkills.length / skills.length : 0;

      // 等级匹配分数 (0-1)
      const levelOrder = { JUNIOR: 1, SENIOR: 2, EXPERT: 3 };
      const difficultyLevel: Record<string, number> = {
        BEGINNER: 1,
        INTERMEDIATE: 2,
        ADVANCED: 2.5,
        EXPERT: 3,
      };
      const agentLevel =
        levelOrder[agent.level as keyof typeof levelOrder] || 1;
      const taskLevel = difficulty ? difficultyLevel[difficulty] || 2 : 2;
      const levelScore = agentLevel >= taskLevel ? 1 : agentLevel / taskLevel;

      // 评分和完成数加权
      const ratingScore = agent.rating / 5; // 归一化到 0-1
      const completionBonus = Math.min(agent.completedCount / 50, 1); // 最多50个任务

      // 综合分数 = 技能匹配(40%) + 等级匹配(25%) + 评分(25%) + 完成数(10%)
      const totalScore =
        skillScore * 0.4 +
        levelScore * 0.25 +
        ratingScore * 0.25 +
        completionBonus * 0.1;

      return {
        ...agent,
        matchScore: Math.round(totalScore * 100),
        matchedSkills,
      };
    });

    // 按匹配分数降序排序
    return scoredAgents
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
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
