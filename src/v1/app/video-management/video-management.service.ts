import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { CloudinaryService } from 'src/cloudinary/services/cloudinary.service';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import * as StatusCode from 'src/helpers/response.statuscode.json';

export interface UploadedVideo {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url?: string;
  uploadedAt: Date;
  type: 'cloud';
}

export interface SimplifiedVideo {
  id: string;
  url: string;
}

export interface VideoListResponse {
  videos: SimplifiedVideo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class VideoManagementService implements OnModuleInit {
  private readonly logger = new Logger(VideoManagementService.name);
  private readonly dataFile = './uploads/videos-metadata.json';
  
  // In-memory storage for demo (in production, use database)
  private uploadedVideos: Map<string, UploadedVideo> = new Map();

  constructor(
    private readonly cloudinaryService: CloudinaryService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  onModuleInit() {
    this.loadVideoData();
  }

  private loadVideoData() {
    try {
      if (existsSync(this.dataFile)) {
        const data = readFileSync(this.dataFile, 'utf8');
        const parsed = JSON.parse(data);
        
        // Convert uploadedAt strings back to Date objects and maintain proper typing
        const entries: [string, UploadedVideo][] = Object.entries(parsed).map(([key, value]: [string, any]) => [
          key,
          {
            ...value,
            uploadedAt: new Date(value.uploadedAt),
          }
        ]);
        
        this.uploadedVideos = new Map(entries);
        this.logger.log(`Loaded ${this.uploadedVideos.size} videos from storage`);
      }
    } catch (error) {
      this.logger.warn('Failed to load video data, starting fresh', error);
    }
  }

  private saveVideoData() {
    try {
      const data = Object.fromEntries(this.uploadedVideos);
      writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
      this.logger.error('Failed to save video data', error);
    }
  }

  async uploadVideos(files: Express.Multer.File[]): Promise<{ videos: { id: string; url: string }[] }> {
    const uploadedVideos: { id: string; url: string }[] = [];

    for (const file of files) {
      try {
        // Upload to Cloudinary with video resource type
        const cloudinaryResult = await this.cloudinaryService.uploadVideo(file, 'video-management');
        
        const videoId = uuidv4();
        const uploadedVideo: UploadedVideo = {
          id: videoId,
          filename: cloudinaryResult.publicId,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          url: cloudinaryResult.url,
          uploadedAt: new Date(),
          type: 'cloud',
        };

        // Store in memory (in production, save to database)
        this.uploadedVideos.set(videoId, uploadedVideo);

        // Add to response with ID and URL only
        uploadedVideos.push({
          id: videoId,
          url: cloudinaryResult.url,
        });

        this.logger.log(`Uploaded video to Cloudinary: ${file.originalname} with URL: ${cloudinaryResult.url}`);
      } catch (error) {
        this.logger.error(`Failed to upload video: ${file.originalname}`, error);
        throw error;
      }
    }

    // Persist data to file
    this.saveVideoData();

    return { videos: uploadedVideos };
  }

  async downloadVideo(videoId: string): Promise<UploadedVideo | null> {
    const video = this.uploadedVideos.get(videoId);
    
    if (!video) {
      this.logger.warn(`Video not found: ${videoId}`);
      return null;
    }

    this.logger.log(`Found video: ${videoId}`);
    return video;
  }

  async listVideos(page: number = 1, limit: number = 10): Promise<VideoListResponse> {
    const allVideos = Array.from(this.uploadedVideos.values());
    
    // Sort by uploaded date (newest first)
    allVideos.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    
    // Pagination
    const total = allVideos.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const videos = allVideos.slice(startIndex, endIndex);

    // Return simplified response with only id and url
    const simplifiedVideos = videos.map(video => ({
      id: video.id,
      url: video.url,
    }));

    this.logger.log(`Listed ${simplifiedVideos.length} videos (page ${page}/${totalPages})`);

    return {
      videos: simplifiedVideos,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async deleteVideo(videoId: string): Promise<boolean> {
    const video = this.uploadedVideos.get(videoId);
    
    if (!video) {
      this.logger.warn(`Video not found for deletion: ${videoId}`);
      return false;
    }

    try {
      // Delete from Cloudinary
      await this.cloudinaryService.deleteVideo(video.filename);
      this.logger.log(`Deleted cloud video: ${video.filename}`);

      // Remove from storage
      this.uploadedVideos.delete(videoId);
      
      // Persist the deletion
      this.saveVideoData();
      
      this.logger.log(`Successfully deleted video: ${videoId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete video: ${videoId}`, error);
      throw error;
    }
  }

  // Utility method to get video info
  async getVideoInfo(videoId: string): Promise<UploadedVideo | null> {
    const video = this.uploadedVideos.get(videoId);
    return video || null;
  }

  // Utility method to get storage stats
  async getStorageStats(): Promise<{ totalVideos: number; totalSize: number }> {
    const allVideos = Array.from(this.uploadedVideos.values());
    const totalSize = allVideos.reduce((sum, video) => sum + video.size, 0);

    return {
      totalVideos: allVideos.length,
      totalSize,
    };
  }
}
