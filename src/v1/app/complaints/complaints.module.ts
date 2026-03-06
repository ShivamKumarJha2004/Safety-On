import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ComplaintsController } from './complaints.controller';
import { ComplaintsService } from './complaints.service';
import { Complaint, ComplaintSchema } from 'src/schemas/complaint.schema';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';
import { PaginationService } from 'src/common/services/pagination.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Complaint.name, schema: ComplaintSchema },
    ]),
    WinstonLoggerModule,
  ],
  controllers: [ComplaintsController],
  providers: [ComplaintsService, PaginationService],
  exports: [ComplaintsService],
})
export class ComplaintsModule {}
