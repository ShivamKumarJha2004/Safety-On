import { IsString, IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { ComplaintType } from 'src/schemas/complaint.schema';

export class CreateComplaintDto {
  @IsEnum(ComplaintType)
  @IsNotEmpty()
  complaintType: ComplaintType;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  mobileNumber: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  remark: string;
}
