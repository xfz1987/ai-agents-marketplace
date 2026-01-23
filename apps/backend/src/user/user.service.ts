import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserInput } from './dto/update-user.input';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByWalletAddress(walletAddress: string) {
    return this.prisma.user.findUnique({
      where: { walletAddress: walletAddress.toLowerCase() },
    });
  }

  async update(id: string, updateUserInput: UpdateUserInput) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserInput,
    });
  }

  async getUserStats(userId: string) {
    const [subscriptionCount, agentCount, disputeCount] = await Promise.all([
      this.prisma.userAgent.count({
        where: { userId, status: 'ACTIVE' },
      }),
      this.prisma.agent.count({
        where: { ownerId: userId },
      }),
      this.prisma.dispute.count({
        where: {
          OR: [{ plaintiffId: userId }, { defendantId: userId }],
        },
      }),
    ]);

    return {
      subscriptionCount,
      agentCount,
      disputeCount,
    };
  }
}
