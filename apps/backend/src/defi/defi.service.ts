import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvestInput, RedeemInput, DeFiFilterInput } from './dto/defi.input';

/**
 * 模拟 Aave 产品数据（真实环境应从链上获取）
 */
const MOCK_AAVE_PRODUCTS = [
  {
    id: 'aave-eth',
    name: 'Aave ETH Supply',
    token: 'ETH',
    supplyApy: 3.21,
    borrowApy: 4.15,
    totalLiquidity: '1500000000000000000000', // 1500 ETH
    availableLiquidity: '1200000000000000000000', // 1200 ETH
    utilizationRate: 20,
  },
  {
    id: 'aave-usdt',
    name: 'Aave USDT Supply',
    token: 'USDT',
    supplyApy: 4.85,
    borrowApy: 6.12,
    totalLiquidity: '5000000000000', // 5,000,000 USDT (6 decimals)
    availableLiquidity: '3500000000000', // 3,500,000 USDT
    utilizationRate: 30,
  },
  {
    id: 'aave-usdc',
    name: 'Aave USDC Supply',
    token: 'USDC',
    supplyApy: 4.52,
    borrowApy: 5.89,
    totalLiquidity: '8000000000000', // 8,000,000 USDC
    availableLiquidity: '6000000000000', // 6,000,000 USDC
    utilizationRate: 25,
  },
  {
    id: 'aave-dai',
    name: 'Aave DAI Supply',
    token: 'DAI',
    supplyApy: 4.15,
    borrowApy: 5.43,
    totalLiquidity: '3000000000000000000000000', // 3,000,000 DAI (18 decimals)
    availableLiquidity: '2200000000000000000000000',
    utilizationRate: 27,
  },
];

@Injectable()
export class DeFiService {
  constructor(private prisma: PrismaService) {}

  /**
   * 获取 Aave 理财产品列表
   */
  getAaveProducts() {
    // 真实环境应从 Aave 合约或 API 获取实时数据
    return MOCK_AAVE_PRODUCTS;
  }

  /**
   * 获取特定产品详情
   */
  getProductById(productId: string) {
    const product = MOCK_AAVE_PRODUCTS.find((p) => p.id === productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  /**
   * 投资理财
   */
  async invest(userId: string, input: InvestInput) {
    // 获取对应产品的 APY
    const product = MOCK_AAVE_PRODUCTS.find((p) => p.token === input.token);
    const apy = product?.supplyApy || 3.0;

    // 如果关联任务，检查任务是否属于该用户
    if (input.taskId) {
      const task = await this.prisma.task.findUnique({
        where: { id: input.taskId },
      });

      if (!task || task.creatorId !== userId) {
        throw new BadRequestException(
          'Invalid task or task does not belong to you'
        );
      }

      // 检查任务是否已有理财记录
      const existingRecord = await this.prisma.deFiRecord.findUnique({
        where: { taskId: input.taskId },
      });

      if (existingRecord) {
        throw new BadRequestException(
          'Task already has an active DeFi investment'
        );
      }
    }

    // 创建理财记录
    // 注意：真实环境应该先与 Aave 合约交互，确认交易成功后再创建记录
    return this.prisma.deFiRecord.create({
      data: {
        taskId: input.taskId,
        protocol: 'AAVE',
        amount: input.amount,
        apy,
        investTxHash: input.investTxHash,
        status: 'ACTIVE',
      },
      include: { task: true },
    });
  }

  /**
   * 赎回理财
   */
  async redeem(userId: string, input: RedeemInput) {
    const record = await this.prisma.deFiRecord.findUnique({
      where: { id: input.recordId },
      include: { task: true },
    });

    if (!record) {
      throw new NotFoundException('DeFi record not found');
    }

    if (record.status !== 'ACTIVE') {
      throw new BadRequestException('Record is not active');
    }

    // 检查所有权：通过关联的任务或其他方式验证
    if (record.task && record.task.creatorId !== userId) {
      throw new BadRequestException('You do not own this investment');
    }

    // 计算利息（简化计算）
    const startDate = new Date(record.startDate).getTime();
    const now = Date.now();
    const daysHeld = (now - startDate) / (1000 * 60 * 60 * 24);
    const yearlyRate = record.apy / 100;
    const interestRate = (yearlyRate * daysHeld) / 365;
    const principal = BigInt(record.amount);
    const interest =
      (principal * BigInt(Math.floor(interestRate * 10000))) / BigInt(10000);

    return this.prisma.deFiRecord.update({
      where: { id: input.recordId },
      data: {
        status: 'REDEEMED',
        endDate: new Date(),
        interestEarned: interest.toString(),
        redeemTxHash: input.redeemTxHash,
      },
      include: { task: true },
    });
  }

  /**
   * 获取用户的理财记录
   */
  async findByUser(userId: string, filter?: DeFiFilterInput) {
    // 获取用户创建的任务关联的理财记录
    const tasks = await this.prisma.task.findMany({
      where: { creatorId: userId },
      select: { id: true },
    });

    const taskIds = tasks.map((t) => t.id);

    const where: any = {
      taskId: { in: taskIds },
    };

    if (filter?.status) {
      where.status = filter.status;
    }

    if (filter?.protocol) {
      where.protocol = filter.protocol;
    }

    return this.prisma.deFiRecord.findMany({
      where,
      include: { task: true },
      orderBy: { startDate: 'desc' },
    });
  }

  /**
   * 获取单个理财记录
   */
  async findById(id: string) {
    const record = await this.prisma.deFiRecord.findUnique({
      where: { id },
      include: { task: true },
    });

    if (!record) {
      throw new NotFoundException('DeFi record not found');
    }

    return record;
  }

  /**
   * 获取用户 DeFi 统计数据
   */
  async getStats(userId: string) {
    const tasks = await this.prisma.task.findMany({
      where: { creatorId: userId },
      select: { id: true },
    });

    const taskIds = tasks.map((t) => t.id);

    const records = await this.prisma.deFiRecord.findMany({
      where: { taskId: { in: taskIds } },
    });

    let totalInvested = BigInt(0);
    let totalEarned = BigInt(0);
    let activePositions = 0;
    let totalApy = 0;

    for (const record of records) {
      if (record.status === 'ACTIVE') {
        totalInvested += BigInt(record.amount);
        activePositions++;
        totalApy += record.apy;
      } else if (record.interestEarned) {
        totalEarned += BigInt(record.interestEarned);
      }
    }

    return {
      totalInvested: totalInvested.toString(),
      totalEarned: totalEarned.toString(),
      activePositions,
      averageApy: activePositions > 0 ? totalApy / activePositions : 0,
    };
  }
}
