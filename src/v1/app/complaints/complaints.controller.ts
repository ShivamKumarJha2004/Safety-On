import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  Param,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { GetComplaintsDto } from './dto/get-complaints.dto';

@Controller('v1/complaints')
export class ComplaintsController {
  constructor(private readonly complaintsService: ComplaintsService) {}

  @Post()
  @UsePipes(new ValidationPipe())
  async create(@Body() createComplaintDto: CreateComplaintDto) {
    const complaint = await this.complaintsService.create(createComplaintDto);
    return {
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint,
    };
  }

  @Get()
  @UsePipes(new ValidationPipe({ transform: true }))
  async findAll(@Query() getComplaintsDto: GetComplaintsDto) {
    const result = await this.complaintsService.findAll(getComplaintsDto);
    return {
      success: true,
      message: result.data.length > 0 ? 'Complaints retrieved successfully' : 'No records found',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('debug/all')
  async findAllDebug() {
    const complaints = await this.complaintsService.findAllDebug();
    return {
      success: true,
      message: 'All complaints (debug)',
      data: complaints,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const complaint = await this.complaintsService.findOne(id);
    return {
      success: true,
      message: 'Complaint retrieved successfully',
      data: complaint,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const deleted = await this.complaintsService.remove(id);
    return {
      success: deleted,
      message: deleted ? 'Complaint deleted successfully' : 'Complaint not found',
    };
  }
}
