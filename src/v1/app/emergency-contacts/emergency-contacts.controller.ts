import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { EmergencyContactsService } from './emergency-contacts.service';
import { CreateEmergencyContactDto } from './dto/create-emergency-contact.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { ApiKeyGuard } from 'src/common/guards/api-key.guard';

@Controller('v1/emergency-contacts')
@UseGuards(JwtAuthGuard)
export class EmergencyContactsController {
  constructor(private readonly emergencyContactsService: EmergencyContactsService) {}

  @Post()
  @UsePipes(new ValidationPipe())
  async create(@Body() createEmergencyContactDto: CreateEmergencyContactDto, @Request() req) {
    const emergencyContact = await this.emergencyContactsService.create(
      createEmergencyContactDto,
      req.user._id,
    );
    return {
      success: true,
      message: 'Emergency contact added successfully',
      data: emergencyContact,
    };
  }

  @Get()
  async findAll(@Request() req) {
    const emergencyContacts = await this.emergencyContactsService.findByUserId(req.user._id);
    return {
      success: true,
      message: emergencyContacts.length > 0 ? 'Emergency contacts retrieved successfully' : 'No emergency contacts found',
      data: emergencyContacts,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const emergencyContact = await this.emergencyContactsService.findOne(id, req.user._id);
    return {
      success: true,
      message: 'Emergency contact retrieved successfully',
      data: emergencyContact,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const deleted = await this.emergencyContactsService.remove(id, req.user._id);
    return {
      success: deleted,
      message: deleted ? 'Emergency contact deleted successfully' : 'Emergency contact not found',
    };
  }
}
