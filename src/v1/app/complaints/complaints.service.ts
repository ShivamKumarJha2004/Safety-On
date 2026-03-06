import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Complaint } from 'src/schemas/complaint.schema';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { GetComplaintsDto } from './dto/get-complaints.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { PaginatedResponse } from 'src/common/dto/pagination.dto';

@Injectable()
export class ComplaintsService {
  constructor(
    @InjectModel(Complaint.name)
    private readonly complaintModel: Model<Complaint>,
    private readonly paginationService: PaginationService,
  ) {}

  async create(createComplaintDto: CreateComplaintDto): Promise<Complaint> {
    const complaint = new this.complaintModel(createComplaintDto);
    return complaint.save();
  }

  async findAll(getComplaintsDto: GetComplaintsDto): Promise<PaginatedResponse<Complaint>> {
    const { startDate, endDate, page = 1, limit = 25, paginate = true } = getComplaintsDto;
    
    const matchStage: any = {};
    
    if (startDate || endDate) {
      matchStage.createdAt = {};
      
      if (startDate) {
        matchStage.createdAt.$gte = new Date(startDate);
      }
      
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        matchStage.createdAt.$lte = endDateTime;
      }
    }

    if (paginate) {
      // Get total count for pagination
      const countPipeline = [
        { $match: matchStage },
        { $count: 'total' }
      ];
      const countResult = await this.complaintModel.aggregate(countPipeline).exec();
      const total = countResult.length > 0 ? countResult[0].total : 0;

      // Apply pagination
      const { skip } = this.paginationService.sanitizePagination({ page, limit });
      
      const dataPipeline = [
        { $match: matchStage },
        { $sort: { createdAt: -1 } as const },
        { $skip: skip },
        { $limit: limit },
        { $project: { __v: 0 } }
      ];
      
      const complaints = await this.complaintModel.aggregate(dataPipeline).exec();
      
      return this.paginationService.createPaginatedResponse(complaints, total, { page, limit });
    } else {
      // Return all results without pagination
      const complaints = await this.complaintModel
        .aggregate([
          { $match: matchStage },
          { $sort: { createdAt: -1 } as const },
          { $project: { __v: 0 } }
        ])
        .exec();
      
      return this.paginationService.createPaginatedResponse(complaints, complaints.length, { page: 1, limit: complaints.length });
    }
  }

  async findOne(id: string): Promise<Complaint> {
    return this.complaintModel.findById(id).exec();
  }

  // Debug method to get all complaints regardless of user
  async findAllDebug(): Promise<Complaint[]> {
    const allComplaints = await this.complaintModel
      .find()
      .sort({ createdAt: -1 })
      .exec();
    return allComplaints;
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.complaintModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }
}
