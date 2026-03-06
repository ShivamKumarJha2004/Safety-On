import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DeviceLocationDocument = DeviceLocation & Document;

@Schema({ timestamps: true })
export class DeviceLocation {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Device' })
  deviceId: Types.ObjectId;

  @Prop({ required: true, type: Number })
  latitude: number;

  @Prop({ required: true, type: Number })
  longitude: number;

  @Prop({ default: Date.now })
  locationTimestamp: Date;

  @Prop({ type: Number, min: 0 })
  accuracy?: number;
}

export const DeviceLocationSchema = SchemaFactory.createForClass(DeviceLocation);
