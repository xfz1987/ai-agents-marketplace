import { Module } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { AgentsResolver } from './agents.resolver';
import { PrismaModule } from '../prisma/prisma.module';
import { NutritionModule } from './nutrition/nutrition.module';
import { TravelModule } from './travel/travel.module';

@Module({
  imports: [PrismaModule, NutritionModule, TravelModule],
  providers: [AgentsResolver, AgentsService],
  exports: [AgentsService],
})
export class AgentsModule { }
