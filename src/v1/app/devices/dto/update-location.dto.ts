import { IsString, IsNumber, IsNotEmpty, Min, Max, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLocationDto {
  @ApiProperty({ 
    description: 'Unique device identifier',
    example: 'android-xyz-123'
  })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @ApiProperty({ 
    description: 'Latitude coordinate',
    example: 28.6139,
    minimum: -90,
    maximum: 90
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({ 
    description: 'Longitude coordinate',
    example: 77.2090,
    minimum: -180,
    maximum: 180
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @ApiProperty({ 
    description: 'Location accuracy in meters (optional)',
    example: 10.5,
    required: false
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  accuracy?: number;
}
