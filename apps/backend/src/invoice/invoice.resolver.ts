import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { Invoice, InvoiceSummary, InvoiceConnection } from './entities/invoice.entity';
import { InvoiceFilterInput, InvoicePaginationInput } from './dto/invoice-filter.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => Invoice)
export class InvoiceResolver {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Query(() => InvoiceConnection)
  @UseGuards(JwtAuthGuard)
  async invoices(
    @CurrentUser() user: User,
    @Args('filter', { nullable: true }) filter?: InvoiceFilterInput,
    @Args('pagination', { nullable: true }) pagination?: InvoicePaginationInput,
  ): Promise<InvoiceConnection> {
    return this.invoiceService.findAll(user.id, filter, pagination);
  }

  @Query(() => Invoice)
  @UseGuards(JwtAuthGuard)
  async invoice(
    @CurrentUser() user: User,
    @Args('id') id: string,
  ): Promise<Invoice> {
    return this.invoiceService.findById(id, user.id);
  }

  @Query(() => InvoiceSummary)
  @UseGuards(JwtAuthGuard)
  async invoiceSummary(@CurrentUser() user: User): Promise<InvoiceSummary> {
    return this.invoiceService.getSummary(user.id);
  }

  @Mutation(() => Invoice)
  @UseGuards(JwtAuthGuard)
  async payInvoice(
    @CurrentUser() user: User,
    @Args('id') id: string,
    @Args('txHash') txHash: string,
  ): Promise<Invoice> {
    return this.invoiceService.pay(id, user.id, txHash);
  }
}
