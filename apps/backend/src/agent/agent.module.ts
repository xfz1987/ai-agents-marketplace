import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentResolver } from './agent.resolver';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [AgentService, AgentResolver],
  exports: [AgentService],
})
export class AgentModule {}
