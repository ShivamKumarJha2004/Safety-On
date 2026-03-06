import {
  IsEmail,
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { GENDER } from 'src/helpers/constants';

export class CreateProfileRequest {
  @ApiProperty({ description: 'User first name' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ description: 'User last name' })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'User profile image', type: 'string', format: 'binary' })
  @IsOptional()
  profileImage?: any;

  @ApiProperty({ description: 'User gender', enum: ['male', 'female', 'other'] })
  @IsEnum(['male', 'female', 'other'])
  @IsOptional()
  gender?: string;

  @ApiProperty({ description: 'User description' })
  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateProfileRequest {
  @ApiProperty({ description: 'User full name' })
  @IsString()
  @IsOptional()
  fullname?: string;

  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ 
    description: 'Gender (0=MALE, 1=FEMALE, 2=OTHER)',
    enum: [0, 1, 2],
    example: 0,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Gender must be a number' })
  @IsEnum(Object.values(GENDER), {
    message: 'Please provide a valid gender (0=MALE, 1=FEMALE, 2=OTHER)',
  })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const n = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(n) ? GENDER.OTHER : n;
  })
  gender?: number;

  @ApiProperty({ description: 'User mobile number' })
  @IsString()
  @IsOptional()
  mobileNumber?: string;

  @ApiProperty({ description: 'User alternate mobile number' })
  @IsString()
  @IsOptional()
  altMobileNumber?: string;

  @ApiProperty({ description: 'User state' })
  @IsString()
  @IsOptional()
  state?: string;
}

export class DeleteProfileRequest {
  @ApiProperty({ description: 'User ID' })
  @IsString()
  userId: string;
}

export class DeleteProfileImageRequest {
  @ApiProperty({ description: 'User ID' })
  @IsString()
  userId: string;
}

export class UpdateProfileImageRequest {
  @ApiProperty({ description: 'Profile image', type: 'string', format: 'binary' })
  profileImage: any;
}

export class UpdateLocationRequest {
  @ApiProperty({
    description: 'Latitude coordinate (device location)',
    example: 40.7128,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate (device location)',
    example: -74.006,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;
}

export class UpdateLookingForTeamRequest {
  @ApiProperty({ description: 'Whether user is looking for team/doubles partner' })
  @IsBoolean()
  lookingForTeam: boolean;
}

/**
 * Response DTO for profile data (matching register API response)
 * Types should exactly match the register API user object
 */
export interface ProfileResponseDto {
  id: string;
  fullname: string;
  email: string;
  gender: string;
  mobileNumber: string;
  altMobileNumber: string;
  state: string;
}

/**
 * Response DTO for profile data with profileImage
 * Used for GET profile API - includes profileImage
 */
export interface ProfileResponseDtoWithImage {
  id: string;
  fullname: string;
  email: string;
  gender: string;
  mobileNumber: string;
  altMobileNumber: string;
  state: string;
  profileImage: string;
}
