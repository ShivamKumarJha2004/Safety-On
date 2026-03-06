import { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { createResponse } from 'src/helpers/response';
import * as StatusCode from 'src/helpers/response.statuscode.json';
import { uploadCode, deleteCode } from 'src/helpers/upload-delete.files';

@Injectable()
export class BaseService {
  constructor(protected readonly loggers: WinstonLoggerService) {}

  /**
   * Helper method to handle image upload to S3
   *
   * @param file File to upload
   * @param existingImagePath Existing image path to delete (if any)
   * @param folderPath S3 folder path to upload to
   * @returns Uploaded file path
   */
  protected async handleImageUpload(
    file: Express.Multer.File,
    existingImagePath: string | null,
    folderPath: string,
  ): Promise<string | null> {
    try {
      // Delete existing image if present
      if (existingImagePath) {
        await this.handleImageDelete(existingImagePath);
      }

      // Upload new image to S3
      if (file) {
        return await uploadCode(file, folderPath);
      }

      return null;
    } catch (error) {
      this.loggers.error(error, `base.service -> handleImageUpload -> ${folderPath}`);
      return null;
    }
  }

  /**
   * Helper method to handle image deletion from S3
   *
   * @param imagePath Path of image to delete
   * @returns Success status
   */
  protected async handleImageDelete(imagePath: string): Promise<boolean> {
    try {
      if (imagePath) {
        return await deleteCode(imagePath);
      }
      return true;
    } catch (error) {
      this.loggers.error(error, 'base.service -> handleImageDelete');
      return false;
    }
  }

  /**
   * Helper method to find a document by ID
   *
   * @param model Mongoose model
   * @param id Document ID
   * @param errorMessage Error message for not found
   * @param i18n I18n context
   * @returns Object with document or error
   */
  protected async findById<T>(
    model: Model<T>,
    id: string,
    errorMessage: string,
    i18n: any,
  ) {
    try {
      const document = await model.findById(id);
      if (!document) {
        return {
          error: createResponse(false, errorMessage, StatusCode.NOT_FOUND, null),
        };
      }
      return { document };
    } catch (error) {
      this.loggers.error(error, 'base.service -> findById');
      return {
        error: createResponse(
          false,
          'Internal server error',
          StatusCode.INTERNAL_SERVER_ERROR,
          null,
        ),
      };
    }
  }

  /**
   * Helper method to create standardized error responses
   *
   * @param success Status flag
   * @param message Message key
   * @param statusCode HTTP status code
   * @param i18n I18n context
   * @param data Optional data
   * @returns Standard response object
   */
  protected createStandardResponse(
    success: boolean,
    message: string,
    statusCode: number,
    i18n: any,
    data: any = null,
  ) {
    return createResponse(success, message, statusCode, data);
  }

  /**
   * Log error message
   * @param error Error object
   * @param methodName Method name where error occurred
   */
  protected logError(error: any, methodName: string): void {
    this.loggers.error(error, `app -> service -> ${methodName} -> error`);
  }

  /**
   * Log info message
   * @param message Message to log
   * @param methodName Method name where log occurred
   */
  protected logInfo(message: string, methodName: string): void {
    this.loggers.log(message, `app -> service -> ${methodName}`);
  }

  /**
   * Generate a standard test OTP (1234)
   * In production this would generate a random OTP
   * @returns OTP string and expiry date
   */
  protected generateOtp(): { otp: string; expiresAt: Date } {
    // For testing purposes use static OTP
    const otp = '1234';
    // Set expiry to 15 minutes from now
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    return { otp, expiresAt };
  }
}
