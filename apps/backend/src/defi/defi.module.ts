import { Module } from '@nestjs/common';
import { DeFiService } from './defi.service';
import { DeFiResolver } from './defi.resolver';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [DeFiResolver, DeFiService],
  exports: [DeFiService],
})
export class DeFiModule {}
