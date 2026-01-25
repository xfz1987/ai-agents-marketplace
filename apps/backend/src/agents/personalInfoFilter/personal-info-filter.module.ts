import { Module } from '@nestjs/common';
import { PersonalInfoFilterService } from './personal-info-filter.service';
import { PersonalInfoFilterResolver } from './personal-info-filter.resolver';

@Module({
  providers: [PersonalInfoFilterResolver, PersonalInfoFilterService],
  exports: [PersonalInfoFilterService],
})
export class PersonalInfoFilterModule {}
