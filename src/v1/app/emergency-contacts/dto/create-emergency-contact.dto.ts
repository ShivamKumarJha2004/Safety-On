import { IsString, IsBoolean, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateEmergencyContactDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsBoolean()
  @IsOptional()
  allowSms?: boolean = true;

  @IsBoolean()
  @IsOptional()
  allowCall?: boolean = true;
}
