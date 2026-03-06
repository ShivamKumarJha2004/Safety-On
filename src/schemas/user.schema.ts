import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { GENDER } from 'src/helpers/constants';
import { UserRole } from 'src/common/enums/user-role.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  _id: string;

  @Prop({ required: true })
  fullname: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ 
    type: Number,
    enum: Object.values(GENDER),
    default: GENDER.MALE
  })
  gender: number;

  @Prop({
    type: Number,
    enum: UserRole,
    default: UserRole.USER,
    required: true,
  })
  userType: UserRole;

  @Prop({ required: true })
  mobileNumber: string;

  @Prop()
  altMobileNumber: string;

  @Prop()
  state: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  profileImage: string;

  @Prop()
  profileImagePublicId: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ email: 1 }, { unique: true });

UserSchema.pre('save', async function (next) {
  const user = this as User;
  if (!this.isModified('password')) {
    return next();
  }
  user.password = await bcrypt.hash(user.password, bcrypt.genSaltSync(10));
  next();
});

UserSchema.set('toJSON', {
  transform: function (doc, ret) {
    delete ret.password;
    delete ret.__v;
    delete ret.profileImagePublicId;
    return ret;
  },
});
