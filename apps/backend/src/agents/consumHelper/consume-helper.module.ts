import { Module } from '@nestjs/common';
import { ConsumeHelperService } from './consume-helper.service';
import { ConsumeHelperResolver } from './consume-helper.resolver';

@Module({
  providers: [ConsumeHelperResolver, ConsumeHelperService],
  exports: [ConsumeHelperService],
})
export class ConsumeHelperModule {}
