import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { CloudinaryService } from 'src/cloudinary/services/cloudinary.service';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import * as StatusCode from 'src/helpers/response.statuscode.json';
import { MediaSearchDto, SortOrder, MediaType } from 'src/common/dto/media-search.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { PaginatedResponse } from 'src/common/dto/pagination.dto';

export interface UploadedPdf {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url?: string;
  uploadedAt: Date;
  type: 'cloud';
}

export interface SimplifiedPdf {
  id: string;
  url: string;
}

@Injectable()
export class PdfManagementService implements OnModuleInit {
  private readonly logger = new Logger(PdfManagementService.name);
  private readonly dataFile = './uploads/pdfs-metadata.json';
  
  // In-memory storage for demo (in production, use database)
  private uploadedPdfs: Map<string, UploadedPdf> = new Map();

  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly loggers: WinstonLoggerService,
    private readonly paginationService: PaginationService,
  ) {}

  onModuleInit() {
    this.loadPdfData();
  }

  private loadPdfData() {
    try {
      if (existsSync(this.dataFile)) {
        const data = readFileSync(this.dataFile, 'utf8');
        const parsed = JSON.parse(data);
        
        // Convert uploadedAt strings back to Date objects and maintain proper typing
        const entries: [string, UploadedPdf][] = Object.entries(parsed).map(([key, value]: [string, any]) => [
          key,
          {
            ...value,
            uploadedAt: new Date(value.uploadedAt),
          }
        ]);
        
        this.uploadedPdfs = new Map(entries);
        this.logger.log(`Loaded ${this.uploadedPdfs.size} PDFs from storage`);
      }
    } catch (error) {
      this.logger.warn('Failed to load PDF data, starting fresh', error);
    }
  }

  private savePdfData() {
    try {
      const data = Object.fromEntries(this.uploadedPdfs);
      writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
      this.logger.error('Failed to save PDF data', error);
    }
  }

  async uploadPdfs(files: Express.Multer.File[]): Promise<{ pdfs: { id: string; url: string }[] }> {
    const uploadedPdfs: { id: string; url: string }[] = [];

    for (const file of files) {
      try {
        // Upload to Cloudinary with raw resource type for PDFs
        const cloudinaryResult = await this.cloudinaryService.uploadPdf(file, 'pdf-management');
        
        const pdfId = uuidv4();
        const uploadedPdf: UploadedPdf = {
          id: pdfId,
          filename: cloudinaryResult.publicId,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: cloudinaryResult.url,
          uploadedAt: new Date(),
          type: 'cloud',
        };

        // Store in memory (in production, save to database)
        this.uploadedPdfs.set(pdfId, uploadedPdf);

        // Add to response with ID and URL only
        uploadedPdfs.push({
          id: pdfId,
          url: cloudinaryResult.url,
        });

        this.logger.log(`Uploaded PDF to Cloudinary: ${file.originalname} with URL: ${cloudinaryResult.url}`);
      } catch (error) {
        this.logger.error(`Failed to upload PDF: ${file.originalname}`, error);
        throw error;
      }
    }

    // Persist data to file
    this.savePdfData();

    return { pdfs: uploadedPdfs };
  }

  async downloadPdf(pdfId: string): Promise<UploadedPdf | null> {
    const pdf = this.uploadedPdfs.get(pdfId);
    
    if (!pdf) {
      this.logger.warn(`PDF not found: ${pdfId}`);
      return null;
    }

    this.logger.log(`Found PDF: ${pdfId}`);
    return pdf;
  }

  async listPdfs(query: MediaSearchDto): Promise<PaginatedResponse<SimplifiedPdf>> {
    const { page = 1, limit = 25, type = MediaType.ALL, sortBy = SortOrder.NEWEST } = query;
    
    // Get all PDFs (always 'cloud' for now)
    let allPdfs = Array.from(this.uploadedPdfs.values()).filter(pdf => pdf.type === 'cloud');
    
    // Apply sorting
    switch (sortBy) {
      case SortOrder.NEWEST:
        allPdfs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
        break;
      case SortOrder.OLDEST:
        allPdfs.sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime());
        break;
    }
    
    // Get total count before pagination
    const total = allPdfs.length;
    
    // Apply pagination
    const { skip } = this.paginationService.sanitizePagination({ page, limit });
    const paginatedPdfs = allPdfs.slice(skip, skip + limit);
    
    // Convert to simplified response
    const simplifiedPdfs = paginatedPdfs.map(pdf => ({
      id: pdf.id,
      url: pdf.url,
    }));

    this.logger.log(`Listed ${simplifiedPdfs.length} PDFs (page ${page}/${Math.ceil(total/limit)}, total ${total})`);

    return this.paginationService.createPaginatedResponse(simplifiedPdfs, total, { page, limit });
  }

  async deletePdf(pdfId: string): Promise<boolean> {
    const pdf = this.uploadedPdfs.get(pdfId);
    
    if (!pdf) {
      this.logger.warn(`PDF not found for deletion: ${pdfId}`);
      return false;
    }

    try {
      // Delete from Cloudinary
      await this.cloudinaryService.deletePdf(pdf.filename);
      this.logger.log(`Deleted cloud PDF: ${pdf.filename}`);

      // Remove from storage
      this.uploadedPdfs.delete(pdfId);
      
      // Persist the deletion
      this.savePdfData();
      
      this.logger.log(`Successfully deleted PDF: ${pdfId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete PDF: ${pdfId}`, error);
      throw error;
    }
  }

  // Utility method to get PDF info
  async getPdfInfo(pdfId: string): Promise<UploadedPdf | null> {
    const pdf = this.uploadedPdfs.get(pdfId);
    return pdf || null;
  }

  // Utility method to get storage stats
  async getStorageStats(): Promise<{ totalPdfs: number; totalSize: number }> {
    const allPdfs = Array.from(this.uploadedPdfs.values());
    const totalSize = allPdfs.reduce((sum, pdf) => sum + pdf.size, 0);

    return {
      totalPdfs: allPdfs.length,
      totalSize,
    };
  }
}
