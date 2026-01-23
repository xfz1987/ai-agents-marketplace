import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { verifyMessage } from 'ethers';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async getNonce(walletAddress: string) {
    const normalizedAddress = walletAddress.toLowerCase();

    // Find or create user
    let user = await this.prisma.user.findUnique({
      where: { walletAddress: normalizedAddress },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          walletAddress: normalizedAddress,
          nonce: uuidv4(),
        },
      });
    } else {
      // Regenerate nonce for security
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { nonce: uuidv4() },
      });
    }

    const message = this.createSignMessage(user.nonce);

    return {
      nonce: user.nonce,
      message,
    };
  }

  async verifySignature(walletAddress: string, signature: string) {
    const normalizedAddress = walletAddress.toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { walletAddress: normalizedAddress },
    });

    if (!user) {
      throw new UnauthorizedException('User not found. Please request a nonce first.');
    }

    const message = this.createSignMessage(user.nonce);

    try {
      const recoveredAddress = verifyMessage(message, signature);

      if (recoveredAddress.toLowerCase() !== normalizedAddress) {
        throw new UnauthorizedException('Invalid signature');
      }
    } catch (error) {
      throw new UnauthorizedException('Invalid signature');
    }

    // Regenerate nonce after successful auth to prevent replay attacks
    await this.prisma.user.update({
      where: { id: user.id },
      data: { nonce: uuidv4() },
    });

    // Generate JWT
    const payload = {
      sub: user.id,
      walletAddress: user.walletAddress,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user,
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  private createSignMessage(nonce: string): string {
    return `Welcome to Aladdin Protocol AI Agent Marketplace!

Click to sign in and accept the Terms of Service.

This request will not trigger a blockchain transaction or cost any gas fees.

Nonce: ${nonce}`;
  }
}
