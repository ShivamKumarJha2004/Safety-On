import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from 'src/schemas/user.schema';
import { CloudinaryService } from 'src/cloudinary/services/cloudinary.service';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { createResponse } from 'src/helpers/response';
import * as StatusCode from 'src/helpers/response.statuscode.json';

@Injectable()
export class ProfileImageService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly logger: WinstonLoggerService,
  ) {}

  async uploadProfileImage(userId: string, file: Express.Multer.File) {
    try {
      // Find user
      const user = await this.userModel.findById(userId);
      if (!user) {
        return createResponse(
          false,
          'User not found',
          StatusCode.NOT_FOUND,
          null,
        );
      }

      // Delete existing profile image if it exists
      if (user.profileImagePublicId) {
        await this.cloudinaryService.deleteImage(user.profileImagePublicId);
      }

      // Upload new image
      const uploadResult = await this.cloudinaryService.uploadImage(file);

      // Update user with new image
      user.profileImage = uploadResult.url;
      user.profileImagePublicId = uploadResult.publicId;
      await user.save();

      return createResponse(
        true,
        'Profile image uploaded successfully',
        StatusCode.OK,
        {
          profileImage: user.profileImage,
        },
      );
    } catch (error) {
      this.logger.error('Error uploading profile image', error);
      return createResponse(
        false,
        'Failed to upload profile image',
        StatusCode.INTERNAL_SERVER_ERROR,
        null,
      );
    }
  }

  async deleteProfileImage(userId: string) {
    try {
      // Find user
      const user = await this.userModel.findById(userId);
      if (!user) {
        return createResponse(
          false,
          'User not found',
          StatusCode.NOT_FOUND,
          null,
        );
      }

      // Delete image from Cloudinary if it exists
      if (user.profileImagePublicId) {
        await this.cloudinaryService.deleteImage(user.profileImagePublicId);
      }

      // Remove image references from user
      user.profileImage = undefined;
      user.profileImagePublicId = undefined;
      await user.save();

      return createResponse(
        true,
        'Profile image deleted successfully',
        StatusCode.OK,
        null,
      );
    } catch (error) {
      this.logger.error('Error deleting profile image', error);
      return createResponse(
        false,
        'Failed to delete profile image',
        StatusCode.INTERNAL_SERVER_ERROR,
        null,
      );
    }
  }

  async getProfileImage(userId: string) {
    try {
      // Find user
      const user = await this.userModel.findById(userId);
      if (!user) {
        return createResponse(
          false,
          'User not found',
          StatusCode.NOT_FOUND,
          null,
        );
      }

      return createResponse(
        true,
        'Profile image retrieved successfully',
        StatusCode.OK,
        {
          profileImage: user.profileImage,
          hasProfileImage: !!user.profileImage,
        },
      );
    } catch (error) {
      this.logger.error('Error retrieving profile image', error);
      return createResponse(
        false,
        'Failed to retrieve profile image',
        StatusCode.INTERNAL_SERVER_ERROR,
        null,
      );
    }
  }
}
