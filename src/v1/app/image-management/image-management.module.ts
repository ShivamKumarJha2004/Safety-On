import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ImageManagementController } from './image-management.controller';
import { ImageManagementService } from './image-management.service';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';
import { PaginationService } from 'src/common/services/pagination.service';

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 10, // Maximum 10 files
      },
    }),
    CloudinaryModule,
    WinstonLoggerModule,
  ],
  controllers: [ImageManagementController],
  providers: [ImageManagementService, PaginationService],
  exports: [ImageManagementService],
})
export class ImageManagementModule {}
