import { 
  Controller, 
  Post, 
  Get, 
  Delete, 
  Param, 
  UseInterceptors, 
  UploadedFiles, 
  Res, 
  Query,
  HttpStatus,
  Logger,
  UseGuards,
  ValidationPipe
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { ImageManagementService } from './image-management.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { respond, handleServerError } from 'src/helpers/response';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { MediaSearchDto } from 'src/common/dto/media-search.dto';

@ApiTags('Image Management')
@Controller('v1/image-management')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ImageManagementController {
  private readonly logger = new Logger(ImageManagementController.name);

  constructor(
    private readonly imageManagementService: ImageManagementService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  // File filter for validation
  private fileFilter(req: any, file: Express.Multer.File, callback: any) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error('Invalid file type. Only JPG, PNG, and GIF are allowed.'), false);
    }

    if (file.size > maxSize) {
      return callback(new Error('File size too large. Maximum size is 5MB.'), false);
    }

    callback(null, true);
  }

  @Post('upload')
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: memoryStorage(), // Use memory storage for Cloudinary uploads
      fileFilter: (req, file, callback) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(new Error('Invalid file type. Only JPG, PNG, and GIF are allowed.'), false);
        }

        callback(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB per file
        files: 10, // Maximum 10 files
      },
    }),
  )
  @ApiOperation({ summary: 'Upload multiple images' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Images uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  async uploadImages(
    @UploadedFiles() files: Express.Multer.File[],
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Uploading ${files?.length || 0} images`, 'uploadImages');

      if (!files || files.length === 0) {
        return respond(res, {
          status: false,
          message: 'No files provided',
          statusCode: HttpStatus.BAD_REQUEST,
          data: null,
        });
      }

      const result = await this.imageManagementService.uploadImages(files);

      this.loggers.info(`Successfully uploaded ${files.length} images`);

      return respond(res, {
        status: true,
        message: 'Images uploaded successfully',
        statusCode: HttpStatus.OK,
        data: result.urls,
      });
    } catch (error) {
      this.logger.error(error, 'uploadImages');
      this.loggers.error(error, 'app -> controller -> image-management -> uploadImages -> error');
      return handleServerError(res, null);
    }
  }

  @Post('upload-to-cloud')
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: memoryStorage(), // Use memory storage for cloud uploads
      fileFilter: (req, file, callback) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        if (!allowedTypes.includes(file.mimetype)) {
          return callback(new Error('Invalid file type. Only JPG, PNG, and GIF are allowed.'), false);
        }
        callback(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB per file
        files: 10, // Maximum 10 files
      },
    }),
  )
  @ApiOperation({ summary: 'Upload multiple images to cloud storage' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Images uploaded to cloud successfully' })
  async uploadImagesToCloud(
    @UploadedFiles() files: Express.Multer.File[],
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Uploading ${files?.length || 0} images to cloud`, 'uploadImagesToCloud');

      if (!files || files.length === 0) {
        return respond(res, {
          status: false,
          message: 'No files provided',
          statusCode: HttpStatus.BAD_REQUEST,
          data: null,
        });
      }

      const result = await this.imageManagementService.uploadImagesToCloud(files);

      this.loggers.info(`Successfully uploaded ${files.length} images to cloud`);

      return respond(res, {
        status: true,
        message: 'Images uploaded successfully',
        statusCode: HttpStatus.OK,
        data: result.urls,
      });
    } catch (error) {
      this.logger.error(error, 'uploadImagesToCloud');
      this.loggers.error(error, 'app -> controller -> image-management -> uploadImagesToCloud -> error');
      return handleServerError(res, null);
    }
  }

  @Get('download/:imageId')
  @ApiOperation({ summary: 'Download image by ID' })
  @ApiResponse({ status: 200, description: 'Image downloaded successfully' })
  @ApiResponse({ status: 404, description: 'Image not found' })
  async downloadImage(
    @Param('imageId') imageId: string,
    @Query('type') type: string = 'cloud',
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Downloading image: ${imageId}, type: ${type}`, 'downloadImage');

      const result = await this.imageManagementService.downloadImage(imageId, type);

      if (!result) {
        return respond(res, {
          status: false,
          message: 'Image not found',
          statusCode: HttpStatus.NOT_FOUND,
          data: null,
        });
      }

      if (type === 'cloud') {
        // For cloud images, redirect to the URL
        return res.redirect(result.url);
      } else {
        // For local images, stream the file
        res.setHeader('Content-Type', result.mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
        
        return res.sendFile(result.path);
      }
    } catch (error) {
      this.logger.error(error, 'downloadImage');
      this.loggers.error(error, 'app -> controller -> image-management -> downloadImage -> error');
      return handleServerError(res, null);
    }
  }

  @Get('list')
  @ApiOperation({ summary: 'List all uploaded images' })
  @ApiResponse({ status: 200, description: 'Images listed successfully' })
  @ApiQuery({ name: 'search', required: false, description: 'Search by filename' })
  @ApiQuery({ name: 'type', required: false, enum: ['image', 'video', 'all'], description: 'Filter by media type' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['newest', 'oldest', 'name_asc', 'name_desc'], description: 'Sort order' })
  async listImages(
    @Query() query: MediaSearchDto,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Listing images with query: ${JSON.stringify(query)}`, 'listImages');

      const result = await this.imageManagementService.listImages(query);

      return respond(res, {
        status: true,
        message: 'Images listed successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'listImages');
      this.loggers.error(error, 'app -> controller -> image-management -> listImages -> error');
      return handleServerError(res, null);
    }
  }

  @Delete(':imageId')
  @ApiOperation({ summary: 'Delete image by ID' })
  @ApiResponse({ status: 200, description: 'Image deleted successfully' })
  @ApiResponse({ status: 404, description: 'Image not found' })
  async deleteImage(
    @Param('imageId') imageId: string,
    @Query('type') type: string = 'cloud',
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Deleting image: ${imageId}, type: ${type}`, 'deleteImage');

      const result = await this.imageManagementService.deleteImage(imageId, type);

      if (!result) {
        return respond(res, {
          status: false,
          message: 'Image not found',
          statusCode: HttpStatus.NOT_FOUND,
          data: null,
        });
      }

      this.loggers.info(`Successfully deleted image: ${imageId}`);

      return respond(res, {
        status: true,
        message: 'Image deleted successfully',
        statusCode: HttpStatus.OK,
        data: null,
      });
    } catch (error) {
      this.logger.error(error, 'deleteImage');
      this.loggers.error(error, 'app -> controller -> image-management -> deleteImage -> error');
      return handleServerError(res, null);
    }
  }
}
