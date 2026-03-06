// Dependencies
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

// Models
import { User, UserDocument } from 'src/schemas';

// Helpers
import { createResponse } from 'src/helpers/response';
import * as StatusCode from 'src/helpers/response.statuscode.json';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { uploadCode, deleteCode } from 'src/helpers/upload-delete.files';

// Services
import { CloudinaryService } from 'src/cloudinary/services/cloudinary.service';
import { BaseService } from 'src/v1/services/base.service';

// DTOs
import { ProfileResponseDto, ProfileResponseDtoWithImage, UpdateLocationRequest } from './dto/profile.dto';
import { GENDER } from 'src/helpers/constants';

@Injectable()
export class ProfileService extends BaseService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly cloudinaryService: CloudinaryService,
    loggers: WinstonLoggerService,
  ) {
    super(loggers);
  }

  /**
   * Transform user document to profile response DTO (matching register API response)
   * Used for profile update - no profileImage
   */
  private transformUserToProfileResponse(user: UserDocument): ProfileResponseDto {
    const genderMap: { [key: number]: string } = {
      [GENDER.MALE]: 'male',
      [GENDER.FEMALE]: 'female',
      [GENDER.OTHER]: 'other',
    };

    return {
      id: user._id.toString(),
      fullname: user.fullname,
      email: user.email,
      gender: genderMap[user.gender] || 'other',
      mobileNumber: user.mobileNumber,
      altMobileNumber: user.altMobileNumber ?? '',
      state: user.state ?? '',
    };
  }

  /**
   * Transform user document to profile response DTO with profileImage
   * Used for get profile - includes profileImage
   */
  private transformUserToProfileResponseWithImage(user: UserDocument): ProfileResponseDtoWithImage {
    const genderMap: { [key: number]: string } = {
      [GENDER.MALE]: 'male',
      [GENDER.FEMALE]: 'female',
      [GENDER.OTHER]: 'other',
    };

    return {
      id: user._id.toString(),
      fullname: user.fullname,
      email: user.email,
      gender: genderMap[user.gender] || 'other',
      mobileNumber: user.mobileNumber,
      altMobileNumber: user.altMobileNumber ?? '',
      state: user.state ?? '',
      profileImage: user.profileImage ?? '',
    };
  }

  /**
   * Find user by ID or return not found response
   */
  private async findUserById(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      return {
        error: createResponse(false, 'User not found', StatusCode.NOT_FOUND, null),
      };
    }
    return { user };
  }

  async getProfile(userId: string) {
    try {
      const { user, error } = await this.findUserById(userId);
      if (error) return error;

      return createResponse(
        true,
        'Profile retrieved successfully',
        StatusCode.OK,
        this.transformUserToProfileResponseWithImage(user),
      );
    } catch (error) {
      this.loggers.error(error, 'app -> service -> getProfile -> error');
      return error;
    }
  }

  async updateProfile(
    userId: string,
    updateData: any,
    profileImage: Express.Multer.File,
    i18n: any,
  ) {
    try {
      this.loggers.log(`Received update data: ${JSON.stringify(updateData)}`, 'ProfileService.updateProfile');
      
      const { user, error } = await this.findUserById(userId);
      if (error) return error;

      this.loggers.log(`Current user data: ${JSON.stringify({
        fullname: user.fullname,
        email: user.email,
        gender: user.gender,
        mobileNumber: user.mobileNumber,
        altMobileNumber: user.altMobileNumber,
        state: user.state
      })}`, 'ProfileService.updateProfile');

      // Partial update - only update fields that are provided in request
      if (updateData.fullname !== undefined && updateData.fullname !== null && updateData.fullname !== '') {
        user.fullname = updateData.fullname;
        this.loggers.log(`Updated fullname to: ${updateData.fullname}`, 'ProfileService.updateProfile');
      }
      
      if (updateData.email !== undefined && updateData.email !== null && updateData.email !== '') {
        // Only update email if it's different from current
        if (updateData.email.toLowerCase() !== user.email.toLowerCase()) {
          // Check for duplicate email
          const existingUser = await this.userModel.findOne({ 
            email: updateData.email.toLowerCase(), 
            _id: { $ne: userId } 
          });
          
          if (existingUser) {
            this.loggers.error('Email already exists', 'updateProfile');
            return createResponse(false, 'Email already exists', StatusCode.BAD_REQUEST, null);
          }
          user.email = updateData.email.toLowerCase();
          this.loggers.log(`Updated email to: ${updateData.email}`, 'ProfileService.updateProfile');
        }
      }
      
      if (updateData.gender !== undefined && updateData.gender !== null && updateData.gender !== '') {
        user.gender = updateData.gender;
        this.loggers.log(`Updated gender to: ${updateData.gender}`, 'ProfileService.updateProfile');
      }
      
      if (updateData.mobileNumber !== undefined && updateData.mobileNumber !== null && updateData.mobileNumber !== '') {
        user.mobileNumber = updateData.mobileNumber;
        this.loggers.log(`Updated mobileNumber to: ${updateData.mobileNumber}`, 'ProfileService.updateProfile');
      }
      
      if (updateData.altMobileNumber !== undefined && updateData.altMobileNumber !== null && updateData.altMobileNumber !== '') {
        user.altMobileNumber = updateData.altMobileNumber;
        this.loggers.log(`Updated altMobileNumber to: ${updateData.altMobileNumber}`, 'ProfileService.updateProfile');
      }
      
      if (updateData.state !== undefined && updateData.state !== null && updateData.state !== '') {
        user.state = updateData.state;
        this.loggers.log(`Updated state to: ${updateData.state}`, 'ProfileService.updateProfile');
      }

      // Handle profile image upload
      if (profileImage) {
        const oldPublicId = user.profileImagePublicId;
        const uploadResult = await this.cloudinaryService.updateImage(oldPublicId, profileImage);
        user.profileImage = uploadResult.url;
        user.profileImagePublicId = uploadResult.publicId;
        this.loggers.log(`Image uploaded: ${uploadResult.url}`, 'ProfileService.updateProfile');
      }

      await user.save();
      this.loggers.log(`User saved successfully`, 'ProfileService.updateProfile');
      
      const responseUser = this.transformUserToProfileResponse(user);
      this.loggers.log(`Profile response: ${JSON.stringify(responseUser)}`, 'ProfileService.updateProfile');

      return createResponse(
        true,
        'Profile updated successfully',
        StatusCode.OK,
        responseUser,
      );
    } catch (error) {
      this.loggers.error(error, 'app -> service -> updateProfile -> error');
      
      // Handle duplicate key error
      if (error.code === 11000 && error.keyPattern?.email) {
        return createResponse(
          false,
          'Email already exists',
          StatusCode.BAD_REQUEST,
          null,
        );
      }
      
      return createResponse(
        false,
        'Internal server error',
        StatusCode.INTERNAL_SERVER_ERROR,
        null,
      );
    }
  }

  async uploadProfileImage(userId: string, profileImage: Express.Multer.File, i18n: any) {
    try {
      const { user, error } = await this.findUserById(userId);
      if (error) return error;

      const oldPublicId = user.profileImagePublicId;
      const uploadResult = await this.cloudinaryService.updateImage(oldPublicId, profileImage);
      
      user.profileImage = uploadResult.url;
      user.profileImagePublicId = uploadResult.publicId;
      await user.save();

      return createResponse(
        true,
        'Profile image uploaded successfully',
        StatusCode.OK,
        {
          profileImage: user.profileImage,
          profileImagePublicId: user.profileImagePublicId,
        },
      );
    } catch (error) {
      this.loggers.error(error, 'app -> service -> uploadProfileImage -> error');
      return error;
    }
  }

  async deleteProfileImage(userId: string, i18n: any) {
    try {
      const { user, error } = await this.findUserById(userId);
      if (error) return error;

      if (user.profileImagePublicId) {
        await this.cloudinaryService.deleteImage(user.profileImagePublicId);
      }

      user.profileImage = '';
      user.profileImagePublicId = '';
      await user.save();

      return createResponse(true, 'Profile image deleted successfully', StatusCode.OK, null);
    } catch (error) {
      this.loggers.error(error, 'app -> service -> deleteProfileImage -> error');
      return error;
    }
  }

  async updateLocation(userId: string, dto: UpdateLocationRequest, i18n: any) {
    try {
      return createResponse(
        false,
        'Feature not available',
        StatusCode.BAD_REQUEST,
        null,
      );
    } catch (error) {
      this.loggers.error(error, 'app -> service -> updateLocation -> error');
      return error;
    }
  }

  /**
   * Get effective coordinates from user (not supported in simplified schema)
   */
  getEffectiveUserCoordinates(user: UserDocument): { latitude: number; longitude: number } | null {
    return null;
  }

  /**
   * Find users near a location (not supported in simplified schema)
   */
  async findUsersNearLocation(
    latitude: number,
    longitude: number,
    radiusInKm: number = 10,
    limit: number = 50,
  ): Promise<UserDocument[]> {
    return [];
  }

  async updateLookingForTeam(userId: string, lookingForTeam: boolean, i18n: any) {
    try {
      return createResponse(
        false,
        'Feature not available',
        StatusCode.BAD_REQUEST,
        null,
      );
    } catch (error) {
      this.loggers.error(error, 'app -> service -> updateLookingForTeam -> error');
      return error;
    }
  }
}
