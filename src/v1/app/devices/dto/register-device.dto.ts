import { IsString, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DeviceTypeEnum } from 'src/common/enums';

export class RegisterDeviceDto {
  @ApiProperty({ 
    description: 'Unique device identifier',
    example: 'android-xyz-123'
  })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @ApiProperty({ 
    description: 'Device type',
    enum: DeviceTypeEnum,
    example: DeviceTypeEnum.ANDROID
  })
  @IsEnum(DeviceTypeEnum)
  deviceType: DeviceTypeEnum;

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
