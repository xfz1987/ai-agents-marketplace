import { Module } from '@nestjs/common';
import { GovernanceService } from './governance.service';
import { GovernanceResolver } from './governance.resolver';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [GovernanceResolver, GovernanceService],
  exports: [GovernanceService],
})
export class GovernanceModule {}
