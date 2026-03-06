/* eslint-disable prettier/prettier */
// dependency
import {
  Controller,
  Req,
  Put,
  UseGuards,
  Get,
  Body,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

//Helper
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';

//service
import { ProfileService } from './profile.service';
import { UpdateProfileRequest, UpdateLocationRequest, UpdateLookingForTeamRequest } from './dto/profile.dto';

@ApiTags('Profile')
@Controller('v1/profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  async getProfile(@Req() req) {
    const response = await this.profileService.getProfile(req.user._id);
    return {
      success: response.status,
      message: response.message,
      data: response.data,
    };
  }

  @Put('update')
  @ApiOperation({ 
    summary: 'Update user profile',
    description: 'Update user profile. userName is required for first-time profile completion (when isProfileComplete is false), but optional for subsequent updates.'
  })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 400, description: 'Username is required for first-time profile completion' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateProfile(
    @Req() req,
    @Body() updateProfileRequest: UpdateProfileRequest,
  ) {
    const response = await this.profileService.updateProfile(
      req.user._id,
      updateProfileRequest,
      null, // No image file - handled separately
      null,
    );
    return {
      success: response.status,
      message: response.message,
      data: response.data,
    };
  }

  @Put('update-location')
  @ApiOperation({ summary: 'Update user location coordinates' })
  @ApiResponse({ status: 200, description: 'Location updated successfully' })
  async updateLocation(
    @Req() req,
    @Body() updateLocationRequest: UpdateLocationRequest,
  ) {
    const response = await this.profileService.updateLocation(
      req.user._id,
      updateLocationRequest,
      null,
    );
    return {
      success: response.status,
      message: response.message,
      data: response.data,
    };
  }

  @Put('update-looking-for-team')
  @ApiOperation({ summary: 'Update user looking for team status' })
  @ApiResponse({ status: 200, description: 'Looking for team status updated successfully' })
  async updateLookingForTeam(
    @Req() req,
    @Body() updateLookingForTeamRequest: UpdateLookingForTeamRequest,
  ) {
    const response = await this.profileService.updateLookingForTeam(
      req.user._id,
      updateLookingForTeamRequest.lookingForTeam,
      null,
    );
    return {
      success: response.status,
      message: response.message,
      data: response.data,
    };
  }
}
