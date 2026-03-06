import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { PdfManagementController } from 'src/v1/app/pdf-management/pdf-management.controller';
import { PdfManagementService } from 'src/v1/app/pdf-management/pdf-management.service';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';
import { PaginationService } from 'src/common/services/pagination.service';

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
        files: 5, // Maximum 5 files
      },
    }),
    CloudinaryModule,
    WinstonLoggerModule,
  ],
  controllers: [PdfManagementController],
  providers: [PdfManagementService, PaginationService],
  exports: [PdfManagementService],
})
export class PdfManagementModule {}
