import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { WinstonLoggerModule } from '../logger/winston-logger.module';

@Module({
  imports: [WinstonLoggerModule],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
