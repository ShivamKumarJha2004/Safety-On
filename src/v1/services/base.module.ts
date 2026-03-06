import { Module } from '@nestjs/common';
import { BaseService } from './base.service';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';

@Module({
  imports: [WinstonLoggerModule],
  providers: [BaseService],
  exports: [BaseService],
})
export class BaseModule {}
