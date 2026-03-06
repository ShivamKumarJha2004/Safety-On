import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { extname, join } from 'path';
import { existsSync, unlinkSync, statSync, readFileSync, writeFileSync } from 'fs';
import { CloudinaryService } from 'src/cloudinary/services/cloudinary.service';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import * as StatusCode from 'src/helpers/response.statuscode.json';
import { MediaSearchDto, SortOrder, MediaType } from 'src/common/dto/media-search.dto';
import { PaginationService } from 'src/common/services/pagination.service';
import { PaginatedResponse } from 'src/common/dto/pagination.dto';

export interface UploadedImage {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path?: string;
  url?: string;
  uploadedAt: Date;
  type: 'local' | 'cloud';
}

export interface SimplifiedImage {
  id: string;
  url: string;
}

export interface ImageListResponse {
  images: SimplifiedImage[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class ImageManagementService implements OnModuleInit {
  private readonly logger = new Logger(ImageManagementService.name);
  private readonly localUploadPath = './uploads/images';
  private readonly dataFile = './uploads/images-metadata.json';
  
  // In-memory storage for demo (in production, use database)
  private uploadedImages: Map<string, UploadedImage> = new Map();

  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly loggers: WinstonLoggerService,
    private readonly paginationService: PaginationService,
  ) {}

  onModuleInit() {
    this.loadImageData();
  }

  private loadImageData() {
    try {
      if (existsSync(this.dataFile)) {
        const data = readFileSync(this.dataFile, 'utf8');
        const parsed = JSON.parse(data);
        
        // Convert uploadedAt strings back to Date objects and maintain proper typing
        const entries: [string, UploadedImage][] = Object.entries(parsed).map(([key, value]: [string, any]) => [
          key,
          {
            ...value,
            uploadedAt: new Date(value.uploadedAt),
          }
        ]);
        
        this.uploadedImages = new Map(entries);
        this.logger.log(`Loaded ${this.uploadedImages.size} images from storage`);
      }
    } catch (error) {
      this.logger.warn('Failed to load image data, starting fresh', error);
    }
  }

  private saveImageData() {
    try {
      const data = Object.fromEntries(this.uploadedImages);
      writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
      this.logger.error('Failed to save image data', error);
    }
  }

  async uploadImages(files: Express.Multer.File[]): Promise<{ urls: string[] }> {
    const uploadedUrls: string[] = [];

    for (const file of files) {
      try {
        // Upload directly to Cloudinary (like profile module)
        const cloudinaryResult = await this.cloudinaryService.uploadImage(file, 'image-management');
        
        const imageId = uuidv4();
        const uploadedImage: UploadedImage = {
          id: imageId,
          filename: cloudinaryResult.publicId,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: cloudinaryResult.url,
          uploadedAt: new Date(),
          type: 'cloud',
        };

        // Store in memory (in production, save to database)
        this.uploadedImages.set(imageId, uploadedImage);

        // Add Cloudinary URL to response
        uploadedUrls.push(cloudinaryResult.url);

        this.logger.log(`Uploaded image to Cloudinary: ${file.originalname} with URL: ${cloudinaryResult.url}`);
      } catch (error) {
        this.logger.error(`Failed to upload image: ${file.originalname}`, error);
        throw error;
      }
    }

    // Persist data to file
    this.saveImageData();

    return { urls: uploadedUrls };
  }

  async uploadImagesToCloud(files: Express.Multer.File[]): Promise<{ urls: string[] }> {
    const uploadedUrls: string[] = [];

    for (const file of files) {
      try {
        // Upload to Cloudinary
        const cloudinaryResult = await this.cloudinaryService.uploadImage(file);
        
        const imageId = uuidv4();
        const uploadedImage: UploadedImage = {
          id: imageId,
          filename: cloudinaryResult.publicId,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: cloudinaryResult.url,
          uploadedAt: new Date(),
          type: 'cloud',
        };

        // Store in memory (in production, save to database)
        this.uploadedImages.set(imageId, uploadedImage);

        // Add URL to response
        uploadedUrls.push(cloudinaryResult.url);

        this.logger.log(`Uploaded cloud image: ${file.originalname} with ID: ${imageId}`);
      } catch (error) {
        this.logger.error(`Failed to upload image to cloud: ${file.originalname}`, error);
        throw error;
      }
    }

    // Persist data to file
    this.saveImageData();

    return { urls: uploadedUrls };
  }

  async downloadImage(imageId: string, type: string = 'local'): Promise<UploadedImage | null> {
    const image = this.uploadedImages.get(imageId);
    
    if (!image) {
      this.logger.warn(`Image not found: ${imageId}`);
      return null;
    }

    if (image.type !== type) {
      this.logger.warn(`Image type mismatch. Expected: ${type}, Found: ${image.type}`);
      return null;
    }

    // For local images, check if file exists
    if (type === 'local' && image.path) {
      if (!existsSync(image.path)) {
        this.logger.warn(`Local file not found: ${image.path}`);
        return null;
      }
    }

    this.logger.log(`Found image: ${imageId}`);
    return image;
  }

  async listImages(query: MediaSearchDto): Promise<PaginatedResponse<SimplifiedImage>> {
    const { page = 1, limit = 25, type = MediaType.ALL, sortBy = SortOrder.NEWEST } = query;
    
    // Get all images and filter by type (always 'cloud' for now)
    let allImages = Array.from(this.uploadedImages.values()).filter(img => img.type === 'cloud');
    
    // Apply sorting
    switch (sortBy) {
      case SortOrder.NEWEST:
        allImages.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
        break;
      case SortOrder.OLDEST:
        allImages.sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime());
        break;
    }
    
    // Get total count before pagination
    const total = allImages.length;
    
    // Apply pagination
    const { skip } = this.paginationService.sanitizePagination({ page, limit });
    const paginatedImages = allImages.slice(skip, skip + limit);
    
    // Convert to simplified response
    const simplifiedImages = paginatedImages.map(image => ({
      id: image.id,
      url: image.url,
    }));

    this.logger.log(`Listed ${simplifiedImages.length} images (page ${page}/${Math.ceil(total/limit)}, total ${total})`);

    return this.paginationService.createPaginatedResponse(simplifiedImages, total, { page, limit });
  }

  async deleteImage(imageId: string, type: string = 'local'): Promise<boolean> {
    const image = this.uploadedImages.get(imageId);
    
    if (!image) {
      this.logger.warn(`Image not found for deletion: ${imageId}`);
      return false;
    }

    if (image.type !== type) {
      this.logger.warn(`Image type mismatch for deletion. Expected: ${type}, Found: ${image.type}`);
      return false;
    }

    try {
      if (type === 'local' && image.path) {
        // Delete local file
        if (existsSync(image.path)) {
          unlinkSync(image.path);
          this.logger.log(`Deleted local file: ${image.path}`);
        }
      } else if (type === 'cloud') {
        // Delete from Cloudinary
        await this.cloudinaryService.deleteImage(image.filename);
        this.logger.log(`Deleted cloud image: ${image.filename}`);
      }

      // Remove from storage
      this.uploadedImages.delete(imageId);
      
      // Persist the deletion
      this.saveImageData();
      
      this.logger.log(`Successfully deleted image: ${imageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete image: ${imageId}`, error);
      throw error;
    }
  }

  // Utility method to get image info
  async getImageInfo(imageId: string): Promise<UploadedImage | null> {
    const image = this.uploadedImages.get(imageId);
    return image || null;
  }

  // Utility method to get storage stats
  async getStorageStats(): Promise<{ local: number; cloud: number; totalImages: number; totalSize: number }> {
    const allImages = Array.from(this.uploadedImages.values());
    const localImages = allImages.filter(img => img.type === 'local');
    const cloudImages = allImages.filter(img => img.type === 'cloud');
    const totalSize = allImages.reduce((sum, img) => sum + img.size, 0);

    return {
      local: localImages.length,
      cloud: cloudImages.length,
      totalImages: allImages.length,
      totalSize,
    };
  }
}
