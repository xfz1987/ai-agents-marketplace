import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvoiceFilterInput, InvoicePaginationInput } from './dto/invoice-filter.input';
import { InvoiceStatus } from './entities/invoice.entity';
import { Prisma } from '@prisma/client';

@Injectable()
export class InvoiceService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    userId: string,
    filter?: InvoiceFilterInput,
    pagination?: InvoicePaginationInput,
  ) {
    const where: Prisma.InvoiceWhereInput = { userId };

    if (filter) {
      if (filter.status) {
        where.status = filter.status;
      }
      if (filter.agentId) {
        where.agentId = filter.agentId;
      }
      if (filter.startDate || filter.endDate) {
        where.createdAt = {};
        if (filter.startDate) {
          where.createdAt.gte = filter.startDate;
        }
        if (filter.endDate) {
          where.createdAt.lte = filter.endDate;
        }
      }
    }

    const skip = pagination?.skip ?? 0;
    const take = pagination?.take ?? 20;

    const [items, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          user: true,
          agent: true,
        },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      items,
      total,
      hasMore: skip + items.length < total,
    };
  }

  async findById(id: string, userId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
      include: {
        user: true,
        agent: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }

  async getSummary(userId: string) {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [pending, paid, yearly, overdue, nextDue] = await Promise.all([
      this.prisma.invoice.aggregate({
        where: { userId, status: InvoiceStatus.PENDING },
        _sum: { amountUsd: true },
        _count: true,
      }),
      this.prisma.invoice.aggregate({
        where: { userId, status: InvoiceStatus.PAID },
        _sum: { amountUsd: true },
      }),
      this.prisma.invoice.aggregate({
        where: {
          userId,
          status: InvoiceStatus.PAID,
          paidAt: { gte: startOfYear },
        },
        _sum: { amountUsd: true },
      }),
      this.prisma.invoice.count({
        where: { userId, status: InvoiceStatus.OVERDUE },
      }),
      this.prisma.invoice.findFirst({
        where: { userId, status: InvoiceStatus.PENDING },
        orderBy: { dueDate: 'asc' },
      }),
    ]);

    return {
      totalPending: pending._sum.amountUsd ?? 0,
      totalPaid: paid._sum.amountUsd ?? 0,
      yearlySpend: yearly._sum.amountUsd ?? 0,
      pendingCount: pending._count,
      overdueCount: overdue,
      nextDueDate: nextDue?.dueDate ?? null,
      nextDueAmount: nextDue?.amountUsd ?? null,
    };
  }

  async pay(id: string, userId: string, txHash: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, userId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Invoice is already paid');
    }

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Invoice is cancelled');
    }

    return this.prisma.invoice.update({
      where: { id },
      data: {
        status: InvoiceStatus.PAID,
        paidAt: new Date(),
        txHash,
      },
      include: {
        user: true,
        agent: true,
      },
    });
  }

  async createInvoice(
    userId: string,
    agentId: string,
    amount: number,
    currency: string,
    amountUsd: number,
  ) {
    const invoiceNo = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    return this.prisma.invoice.create({
      data: {
        invoiceNo,
        userId,
        agentId,
        amount,
        currency,
        amountUsd,
        dueDate,
      },
      include: {
        user: true,
        agent: true,
      },
    });
  }

  async checkOverdueInvoices() {
    const now = new Date();

    return this.prisma.invoice.updateMany({
      where: {
        status: InvoiceStatus.PENDING,
        dueDate: { lt: now },
      },
      data: {
        status: InvoiceStatus.OVERDUE,
      },
    });
  }
}
