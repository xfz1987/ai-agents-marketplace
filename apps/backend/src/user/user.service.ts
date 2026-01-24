import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';
import { randomBytes } from 'crypto';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findByAddress(walletAddress: string) {
    return this.prisma.user.findUnique({
      where: { walletAddress },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async create(walletAddress: string) {
    // 创建新用户时生成随机 Nonce
    return this.prisma.user.create({
      data: {
        walletAddress,
        nonce: this.generateNonce(),
        role: UserRole.USER,
      },
    });
  }

  async updateNonce(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { nonce: this.generateNonce() },
    });
  }

  // 生成随机 Nonce 用于签名
  private generateNonce(): string {
    return `Sign this message to login to NexusHub: ${randomBytes(16).toString('hex')}`;
  }
}
