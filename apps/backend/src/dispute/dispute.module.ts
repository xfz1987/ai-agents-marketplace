import { Module } from '@nestjs/common';
import { DisputeService } from './dispute.service';
import { DisputeResolver } from './dispute.resolver';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [DisputeService, DisputeResolver],
  exports: [DisputeService],
})
export class DisputeModule {}
