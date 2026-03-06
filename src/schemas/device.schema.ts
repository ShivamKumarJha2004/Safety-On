import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { DeviceTypeEnum } from 'src/common/enums';

export type DeviceDocument = Device & Document;

@Schema({ timestamps: true })
export class Device {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  deviceId: string;

  @Prop({ 
    required: true, 
    type: String,
    enum: DeviceTypeEnum,
    default: DeviceTypeEnum.ANDROID
  })
  deviceType: DeviceTypeEnum;

  @Prop({ required: true })
  deviceName: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: Date.now })
  lastSeen: Date;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
