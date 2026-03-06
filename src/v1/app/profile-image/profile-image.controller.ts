import {
  Controller,
  Put,
  Get,
  UseInterceptors,
  UseGuards,
  UploadedFile,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { ProfileImageService } from './profile-image.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';

@ApiTags('Profile Image')
@Controller('v1/profile-image')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProfileImageController {
  constructor(private readonly profileImageService: ProfileImageService) {}

  @Put()
  @ApiOperation({ summary: 'Upload/update profile image' })
  @ApiResponse({ status: 200, description: 'Profile image uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - No file provided' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async uploadProfileImage(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      return {
        success: false,
        message: 'No image file provided',
        data: null,
      };
    }

    const result = await this.profileImageService.uploadProfileImage(req.user._id, file);
    return {
      success: result.status,
      message: result.message,
      data: result.data,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get profile image' })
  @ApiResponse({ status: 200, description: 'Profile image retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getProfileImage(@Request() req) {
    const result = await this.profileImageService.getProfileImage(req.user._id);
    return {
      success: result.status,
      message: result.message,
      data: result.data,
    };
  }
}
