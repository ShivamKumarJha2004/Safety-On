import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ComplaintType {
  COMPLAINT = 'complaint',
  FEEDBACK = 'feedback',
  SUGGESTION = 'suggestion',
}

@Schema({ timestamps: true })
export class Complaint extends Document {
  @Prop({ required: true, enum: ComplaintType })
  complaintType: ComplaintType;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  mobileNumber: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  remark: string;
}

export const ComplaintSchema = SchemaFactory.createForClass(Complaint);

ComplaintSchema.set('toJSON', {
  transform: function (doc, ret) {
    delete ret.__v;
    return ret;
  },
});
