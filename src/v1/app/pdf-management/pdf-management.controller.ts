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
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { PdfManagementService } from './pdf-management.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { respond, handleServerError } from 'src/helpers/response';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { MediaSearchDto } from 'src/common/dto/media-search.dto';

@ApiTags('PDF Management')
@Controller('v1/pdf-management')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PdfManagementController {
  private readonly logger = new Logger(PdfManagementController.name);

  constructor(
    private readonly pdfManagementService: PdfManagementService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  // File filter for validation
  private fileFilter(req: any, file: Express.Multer.File, callback: any) {
    const allowedTypes = ['application/pdf'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error('Invalid file type. Only PDF files are allowed.'), false);
    }

    callback(null, true);
  }

  @Post('upload')
  @UseInterceptors(
    FilesInterceptor('files', 5, {
      storage: memoryStorage(), // Use memory storage for Cloudinary uploads
      fileFilter: (req, file, callback) => {
        const allowedTypes = ['application/pdf'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(new Error('Invalid file type. Only PDF files are allowed.'), false);
        }

        callback(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB per file
        files: 5, // Maximum 5 files
      },
    }),
  )
  @ApiOperation({ summary: 'Upload multiple PDFs' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'PDFs uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  async uploadPdfs(
    @UploadedFiles() files: Express.Multer.File[],
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Uploading ${files?.length || 0} PDFs`, 'uploadPdfs');

      if (!files || files.length === 0) {
        return respond(res, {
          status: false,
          message: 'No files provided',
          statusCode: HttpStatus.BAD_REQUEST,
          data: null,
        });
      }

      const result = await this.pdfManagementService.uploadPdfs(files);

      this.loggers.info(`Successfully uploaded ${files.length} PDFs`);

      return respond(res, {
        status: true,
        message: 'PDFs uploaded successfully',
        statusCode: HttpStatus.OK,
        data: result.pdfs,
      });
    } catch (error) {
      this.logger.error(error, 'uploadPdfs');
      this.loggers.error(error, 'app -> controller -> pdf-management -> uploadPdfs -> error');
      return handleServerError(res, null);
    }
  }

  @Get('download/:pdfId')
  @ApiOperation({ summary: 'Download PDF by ID' })
  @ApiResponse({ status: 200, description: 'PDF downloaded successfully' })
  @ApiResponse({ status: 404, description: 'PDF not found' })
  async downloadPdf(
    @Param('pdfId') pdfId: string,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Downloading PDF: ${pdfId}`, 'downloadPdf');

      const result = await this.pdfManagementService.downloadPdf(pdfId);

      if (!result) {
        return respond(res, {
          status: false,
          message: 'PDF not found',
          statusCode: HttpStatus.NOT_FOUND,
          data: null,
        });
      }

      // For cloud PDFs, redirect to the URL
      return res.redirect(result.url);
    } catch (error) {
      this.logger.error(error, 'downloadPdf');
      this.loggers.error(error, 'app -> controller -> pdf-management -> downloadPdf -> error');
      return handleServerError(res, null);
    }
  }

  @Get('list')
  @ApiOperation({ summary: 'List all uploaded PDFs' })
  @ApiResponse({ status: 200, description: 'PDFs listed successfully' })
  @ApiQuery({ name: 'type', required: false, enum: ['image', 'video', 'pdf', 'all'], description: 'Filter by media type' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['newest', 'oldest'], description: 'Sort order' })
  async listPdfs(
    @Query() query: MediaSearchDto,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Listing PDFs with query: ${JSON.stringify(query)}`, 'listPdfs');

      const result = await this.pdfManagementService.listPdfs(query);

      return respond(res, {
        status: true,
        message: 'PDFs listed successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'listPdfs');
      this.loggers.error(error, 'app -> controller -> pdf-management -> listPdfs -> error');
      return handleServerError(res, null);
    }
  }

  @Delete(':pdfId')
  @ApiOperation({ summary: 'Delete PDF by ID' })
  @ApiResponse({ status: 200, description: 'PDF deleted successfully' })
  @ApiResponse({ status: 404, description: 'PDF not found' })
  async deletePdf(
    @Param('pdfId') pdfId: string,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Deleting PDF: ${pdfId}`, 'deletePdf');

      const result = await this.pdfManagementService.deletePdf(pdfId);

      if (!result) {
        return respond(res, {
          status: false,
          message: 'PDF not found',
          statusCode: HttpStatus.NOT_FOUND,
          data: null,
        });
      }

      this.loggers.info(`Successfully deleted PDF: ${pdfId}`);

      return respond(res, {
        status: true,
        message: 'PDF deleted successfully',
        statusCode: HttpStatus.OK,
        data: null,
      });
    } catch (error) {
      this.logger.error(error, 'deletePdf');
      this.loggers.error(error, 'app -> controller -> pdf-management -> deletePdf -> error');
      return handleServerError(res, null);
    }
  }
}
