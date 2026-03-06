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
  UseGuards
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { VideoManagementService } from './video-management.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { respond, handleServerError } from 'src/helpers/response';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';

@ApiTags('Video Management')
@Controller('v1/video-management')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VideoManagementController {
  private readonly logger = new Logger(VideoManagementController.name);

  constructor(
    private readonly videoManagementService: VideoManagementService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  // File filter for validation
  private fileFilter(req: any, file: Express.Multer.File, callback: any) {
    const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm'];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error('Invalid file type. Only MP4, AVI, MOV, WMV, FLV, and WEBM are allowed.'), false);
    }

    if (file.size > maxSize) {
      return callback(new Error('File size too large. Maximum size is 50MB.'), false);
    }

    callback(null, true);
  }

  @Post('upload')
  @UseInterceptors(
    FilesInterceptor('videos', 5, {
      storage: memoryStorage(), // Use memory storage for Cloudinary uploads
      fileFilter: (req, file, callback) => {
        const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm'];
        const maxSize = 50 * 1024 * 1024; // 50MB

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(new Error('Invalid file type. Only MP4, AVI, MOV, WMV, FLV, and WEBM are allowed.'), false);
        }

        callback(null, true);
      },
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB per file
        files: 5, // Maximum 5 files
      },
    }),
  )
  @ApiOperation({ summary: 'Upload multiple videos' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Videos uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  async uploadVideos(
    @UploadedFiles() files: Express.Multer.File[],
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Uploading ${files?.length || 0} videos`, 'uploadVideos');

      if (!files || files.length === 0) {
        return respond(res, {
          status: false,
          message: 'No files provided',
          statusCode: HttpStatus.BAD_REQUEST,
          data: null,
        });
      }

      const result = await this.videoManagementService.uploadVideos(files);

      this.loggers.info(`Successfully uploaded ${files.length} videos`);

      return respond(res, {
        status: true,
        message: 'Videos uploaded successfully',
        statusCode: HttpStatus.OK,
        data: result.videos,
      });
    } catch (error) {
      this.logger.error(error, 'uploadVideos');
      this.loggers.error(error, 'app -> controller -> video-management -> uploadVideos -> error');
      return handleServerError(res, null);
    }
  }

  @Get('download/:videoId')
  @ApiOperation({ summary: 'Download video by ID' })
  @ApiResponse({ status: 200, description: 'Video downloaded successfully' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async downloadVideo(
    @Param('videoId') videoId: string,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Downloading video: ${videoId}`, 'downloadVideo');

      const result = await this.videoManagementService.downloadVideo(videoId);

      if (!result) {
        return respond(res, {
          status: false,
          message: 'Video not found',
          statusCode: HttpStatus.NOT_FOUND,
          data: null,
        });
      }

      // For cloud videos, redirect to the URL
      return res.redirect(result.url);
    } catch (error) {
      this.logger.error(error, 'downloadVideo');
      this.loggers.error(error, 'app -> controller -> video-management -> downloadVideo -> error');
      return handleServerError(res, null);
    }
  }

  @Get('list')
  @ApiOperation({ summary: 'List all uploaded videos' })
  @ApiResponse({ status: 200, description: 'Videos listed successfully' })
  async listVideos(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 25,
    @Res() res: Response,
  ) {
    try {
      // Validate and cap limit for performance
      limit = Math.min(Math.max(1, limit), 100); // Min 1, Max 100
      page = Math.max(1, page); // Min page 1

      this.logger.log(`Listing videos - page: ${page}, limit: ${limit}`, 'listVideos');

      const result = await this.videoManagementService.listVideos(page, limit);

      return respond(res, {
        status: true,
        message: 'Videos listed successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'listVideos');
      this.loggers.error(error, 'app -> controller -> video-management -> listVideos -> error');
      return handleServerError(res, null);
    }
  }

  @Delete(':videoId')
  @ApiOperation({ summary: 'Delete video by ID' })
  @ApiResponse({ status: 200, description: 'Video deleted successfully' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async deleteVideo(
    @Param('videoId') videoId: string,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Deleting video: ${videoId}`, 'deleteVideo');

      const result = await this.videoManagementService.deleteVideo(videoId);

      if (!result) {
        return respond(res, {
          status: false,
          message: 'Video not found',
          statusCode: HttpStatus.NOT_FOUND,
          data: null,
        });
      }

      this.loggers.info(`Successfully deleted video: ${videoId}`);

      return respond(res, {
        status: true,
        message: 'Video deleted successfully',
        statusCode: HttpStatus.OK,
        data: null,
      });
    } catch (error) {
      this.logger.error(error, 'deleteVideo');
      this.loggers.error(error, 'app -> controller -> video-management -> deleteVideo -> error');
      return handleServerError(res, null);
    }
  }
}
