import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type OtpDocument = Otp & Document;

@Schema({ timestamps: true })
export class Otp {
    @Prop({ required: true })
    email: string;

    @Prop({ required: true })
    otpHash: string;

    @Prop()
    fullName?: string;

    @Prop()
    password?: string;

    @Prop({ default: Date.now, expires: 300 }) // 5 minutes expiry
    createdAt: Date;
}

export const OtpSchema = SchemaFactory.createForClass(Otp);
