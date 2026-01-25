import { Module } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { AgentsResolver } from './agents.resolver';
import { PrismaModule } from '../prisma/prisma.module';
import { NutritionModule } from './nutrition/nutrition.module';

@Module({
  imports: [PrismaModule, NutritionModule],
  providers: [AgentsResolver, AgentsService],
  exports: [AgentsService],
})
export class AgentsModule {}
