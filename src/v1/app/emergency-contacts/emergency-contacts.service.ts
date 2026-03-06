import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EmergencyContact } from 'src/schemas/emergency-contact.schema';
import { CreateEmergencyContactDto } from './dto/create-emergency-contact.dto';

@Injectable()
export class EmergencyContactsService {
  private readonly logger = new Logger(EmergencyContactsService.name);

  constructor(
    @InjectModel(EmergencyContact.name)
    private readonly emergencyContactModel: Model<EmergencyContact>,
  ) {}

  async create(createEmergencyContactDto: CreateEmergencyContactDto, userId: string): Promise<EmergencyContact> {
    this.logger.log(`Creating emergency contact for userId: ${userId}`);
    const emergencyContact = new this.emergencyContactModel({
      ...createEmergencyContactDto,
      userId: new Types.ObjectId(userId),
    });
    const result = await emergencyContact.save();
    this.logger.log(`Emergency contact created with ID: ${result._id}`);
    return result;
  }

  async findByUserId(userId: string): Promise<EmergencyContact[]> {
    this.logger.log(`Finding emergency contacts for userId: ${userId}`);
    const contacts = await this.emergencyContactModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();
    this.logger.log(`Found ${contacts.length} contacts for userId: ${userId}`);
    return contacts;
  }

  async findOne(id: string, userId: string): Promise<EmergencyContact> {
    return this.emergencyContactModel
      .findOne({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();
  }

  async remove(id: string, userId: string): Promise<boolean> {
    const result = await this.emergencyContactModel
      .deleteOne({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();
    return result.deletedCount > 0;
  }
}
