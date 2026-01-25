import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { verifyMessage } from 'ethers';
import { LoginInput } from './dto/login.input';
import { AuthPayload, NoncePayload } from './entities/auth.payload';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService
  ) {}

  async getNonce(walletAddress: string): Promise<NoncePayload> {
    const address = walletAddress.toLowerCase();
    let user = await this.userService.findByAddress(address);

    let isNewUser = false;
    if (!user) {
      user = await this.userService.create(address);
      isNewUser = true;
    } else if (!user.nonce) {
      // 确保有 nonce
      user = await this.userService.updateNonce(user.id);
    }

    return { nonce: user.nonce!, isNewUser };
  }

  async login(input: LoginInput): Promise<AuthPayload> {
    const { walletAddress, signature } = input;
    const address = walletAddress.toLowerCase();
    const user = await this.userService.findByAddress(address);

    if (!user || !user.nonce) {
      throw new UnauthorizedException(
        'User not found or nonce missing. Request nonce first.'
      );
    }

    let recoveredAddress: string;
    try {
      recoveredAddress = verifyMessage(user.nonce, signature);
    } catch {
      throw new UnauthorizedException('Invalid signature format');
    }

    if (recoveredAddress.toLowerCase() !== address) {
      throw new UnauthorizedException('Signature validation failed');
    }

    // 验证通过，更新 Nonce 防止重放
    await this.userService.updateNonce(user.id);

    const payload = {
      sub: user.id,
      walletAddress: user.walletAddress,
      role: user.role,
    };
    return {
      accessToken: this.jwtService.sign(payload),
      user,
    };
  }

  async generateMastraToken(userId: string): Promise<string> {
    const user = await this.userService.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');

    // 生成专门用于 Mastra 的 Token，可以包含特殊 audience 或 claim
    const payload = {
      sub: user.id,
      aud: 'mastra-service',
      walletAddress: user.walletAddress,
    };

    return this.jwtService.sign(payload, { expiresIn: '1h' });
  }
}
