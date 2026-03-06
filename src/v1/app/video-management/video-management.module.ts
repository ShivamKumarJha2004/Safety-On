import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { VideoManagementController } from 'src/v1/app/video-management/video-management.controller';
import { VideoManagementService } from 'src/v1/app/video-management/video-management.service';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
        files: 5, // Maximum 5 files
      },
    }),
    CloudinaryModule,
    WinstonLoggerModule,
  ],
  controllers: [VideoManagementController],
  providers: [VideoManagementService],
  exports: [VideoManagementService],
})
export class VideoManagementModule {}
