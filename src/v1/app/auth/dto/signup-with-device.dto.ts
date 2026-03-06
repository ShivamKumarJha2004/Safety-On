import { IsString, IsEmail, IsNotEmpty, IsEnum, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class SignupWithDeviceDto {
  @ApiProperty({ 
    description: 'User email address',
    example: 'test@gmail.com'
  })
  @IsEmail()
  @IsNotEmpty()
  @Transform(({ value }) => value?.toLowerCase()?.trim())
  email: string;

  @ApiProperty({ 
    description: 'User password',
    example: '123456',
    minLength: 6,
    maxLength: 20
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(20)
  password: string;

  @ApiProperty({ 
    description: 'Unique device identifier',
    example: 'android-xyz-123'
  })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @ApiProperty({ 
    description: 'Device type',
    enum: ['ANDROID', 'IOS'],
    example: 'ANDROID'
  })
  @IsEnum(['ANDROID', 'IOS'])
  deviceType: 'ANDROID' | 'IOS';

  @ApiProperty({ 
    description: 'Device name',
    example: 'Harsh Realme 11'
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({ 
    description: 'Device model (optional)',
    example: 'Realme 11 Pro',
    required: false
  })
  @IsString()
  @IsOptional()
  deviceModel?: string;
}
