import { IsEmail, IsString, IsNotEmpty, IsOptional, MinLength, IsEnum, IsNumber, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Gender, DeviceTypeEnum } from 'src/common/enums';
import { UserRole } from 'src/common/enums/user-role.enum';

export class RegisterRequest {
  @ApiProperty({ description: 'Full name of the user' })
  @IsString()
  @IsNotEmpty()
  fullname: string;

  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ 
    description: 'User gender',
    enum: Gender,
    example: Gender.MALE
  })
  @IsEnum(Gender)
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const n = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(n) ? value : n;
  })
  gender?: Gender;

  @ApiProperty({ description: 'User mobile number' })
  @IsString()
  @IsNotEmpty()
  mobileNumber: string;

  @ApiProperty({ description: 'Alternate mobile number' })
  @IsString()
  @IsOptional()
  altMobileNumber?: string;

  @ApiProperty({ description: 'State' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({ description: 'User password' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ description: 'Confirm password' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  confirmPassword: string;

  @ApiProperty({
    description: 'User type (1=USER, 2=ADMIN, 3=SUPER_ADMIN)',
    required: false,
    enum: UserRole,
    default: UserRole.USER,
    example: UserRole.USER,
  })
  @IsNumber()
  @IsIn([UserRole.USER, UserRole.ADMIN, UserRole.SUPER_ADMIN])
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const n = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(n) ? value : n;
  })
  userType?: UserRole;

  // Device Information Fields
  @ApiProperty({ description: 'Unique device identifier', required: false })
  @IsString()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ 
    description: 'Device type', 
    enum: DeviceTypeEnum,
    example: DeviceTypeEnum.ANDROID,
    required: false 
  })
  @IsEnum(DeviceTypeEnum)
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  deviceType?: DeviceTypeEnum;

  @ApiProperty({ description: 'Device name', required: false })
  @IsString()
  @IsOptional()
  deviceName?: string;
}

export class LoginRequest {
  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'User password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
