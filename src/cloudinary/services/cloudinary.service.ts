import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { UploadApiResponse } from 'cloudinary';
import { Readable } from 'stream';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import * as fs from 'fs';

@Injectable()
export class CloudinaryService {
    constructor(
        private readonly logger: WinstonLoggerService,
    ) {}

    async uploadImage(file: Express.Multer.File, folder: string = 'profile-images'): Promise<{ url: string; publicId: string }> {
        try {
            this.logger.log(`Starting Cloudinary upload for file: ${file.originalname}`, 'CloudinaryService.uploadImage');

            const result = await new Promise<UploadApiResponse>((resolve, reject) => {
                const upload = cloudinary.uploader.upload_stream(
                    { 
                        folder,
                        resource_type: 'auto',
                        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
                        max_file_size: 5 * 1024 * 1024, // 5MB
                        type: 'upload',
                        access_mode: 'public',
                        secure: true,
                        use_filename: true,
                        unique_filename: false,
                        overwrite: false,
                        public_id: file.originalname.split('.')[0], 
                    },
                    (error, result) => {
                        if (error) {
                            this.logger.error(`Cloudinary upload error: ${error.message}`, 'CloudinaryService.uploadImage');
                            return reject(error);
                        }
                        if (!result) return reject(new Error('Cloudinary upload returned no result.'));
                        resolve(result);
                    },
                );

                // Handle both buffer and file path scenarios
                if (file.buffer) {
                    // File is in memory (buffer)
                    const readableStream = new Readable();
                    readableStream.push(file.buffer);
                    readableStream.push(null);
                    readableStream.pipe(upload);
                } else if (file.path) {
                    // File is on disk (path)
                    const fileStream = fs.createReadStream(file.path);
                    fileStream.pipe(upload);
                } else {
                    reject(new Error('No file buffer or path available'));
                }
            });

            this.logger.log(`Image uploaded successfully: ${result.secure_url}`, 'CloudinaryService.uploadImage');
            
            return {
                url: result.secure_url,
                publicId: result.public_id,
            };
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> uploadImage -> error');
            throw error;
        }
    }

    async deleteImage(publicId: string): Promise<boolean> {
        try {
            const result = await cloudinary.uploader.destroy(publicId);
            return result.result === 'ok';
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> deleteImage -> error');
            return false;
        }
    }

    async uploadVideo(file: Express.Multer.File, folder: string = 'videos'): Promise<{ url: string; publicId: string }> {
        try {
            this.logger.log(`Starting Cloudinary video upload for file: ${file.originalname}`, 'CloudinaryService.uploadVideo');

            const result = await new Promise<UploadApiResponse>((resolve, reject) => {
                const upload = cloudinary.uploader.upload_stream(
                    { 
                        folder,
                        resource_type: 'video',
                        allowed_formats: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'],
                        max_file_size: 50 * 1024 * 1024, // 50MB
                        type: 'upload',
                        access_mode: 'public',
                        secure: true,
                        use_filename: true,
                        unique_filename: false,
                        overwrite: false,
                        public_id: file.originalname.split('.')[0], 
                    },
                    (error, result) => {
                        if (error) {
                            this.logger.error(`Cloudinary video upload error: ${error.message}`, 'CloudinaryService.uploadVideo');
                            return reject(error);
                        }
                        if (!result) return reject(new Error('Cloudinary video upload returned no result.'));
                        resolve(result);
                    },
                );

                // Handle both buffer and file path scenarios
                if (file.buffer) {
                    // File is in memory (buffer)
                    const readableStream = new Readable();
                    readableStream.push(file.buffer);
                    readableStream.push(null);
                    readableStream.pipe(upload);
                } else if (file.path) {
                    // File is on disk (path)
                    const fileStream = fs.createReadStream(file.path);
                    fileStream.pipe(upload);
                } else {
                    reject(new Error('No file buffer or path available'));
                }
            });

            this.logger.log(`Video uploaded successfully: ${result.secure_url}`, 'CloudinaryService.uploadVideo');
            
            return {
                url: result.secure_url,
                publicId: result.public_id,
            };
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> uploadVideo -> error');
            throw error;
        }
    }

    async deleteVideo(publicId: string): Promise<boolean> {
        try {
            const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'video' });
            return result.result === 'ok';
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> deleteVideo -> error');
            return false;
        }
    }

    async uploadPdf(file: Express.Multer.File, folder: string = 'pdfs'): Promise<{ url: string; publicId: string }> {
        try {
            this.logger.log(`Starting Cloudinary PDF upload for file: ${file.originalname}`, 'CloudinaryService.uploadPdf');

            const result = await new Promise<UploadApiResponse>((resolve, reject) => {
                const upload = cloudinary.uploader.upload_stream(
                    { 
                        folder,
                        resource_type: 'raw', // Use raw for PDFs
                        allowed_formats: ['pdf'],
                        max_file_size: 10 * 1024 * 1024, // 10MB
                        type: 'upload',
                        access_mode: 'public',
                        secure: true,
                        use_filename: true,
                        unique_filename: false, 
                        overwrite: false,
                        public_id: file.originalname.split('.')[0], 
                    },
                    (error, result) => {
                        if (error) {
                            this.logger.error(`Cloudinary PDF upload error: ${error.message}`, 'CloudinaryService.uploadPdf');
                            return reject(error);
                        }
                        if (!result) return reject(new Error('Cloudinary PDF upload returned no result.'));
                        resolve(result);
                    },
                );

                // Handle both buffer and file path scenarios
                if (file.buffer) {
                    // File is in memory (buffer)
                    const readableStream = new Readable();
                    readableStream.push(file.buffer);
                    readableStream.push(null);
                    readableStream.pipe(upload);
                } else if (file.path) {
                    // File is on disk (path)
                    const fileStream = fs.createReadStream(file.path);
                    fileStream.pipe(upload);
                } else {
                    reject(new Error('No file buffer or path available'));
                }
            });

            this.logger.log(`PDF uploaded successfully: ${result.secure_url}`, 'CloudinaryService.uploadPdf');
            
            return {
                url: result.secure_url,
                publicId: result.public_id,
            };
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> uploadPdf -> error');
            throw error;
        }
    }

    async deletePdf(publicId: string): Promise<boolean> {
        try {
            const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
            return result.result === 'ok';
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> deletePdf -> error');
            return false;
        }
    }

    async updateImage(oldPublicId: string | null, newFile: Express.Multer.File, folder: string = 'profile-images'): Promise<{ url: string; publicId: string }> {
        try {
            this.logger.log(`Starting image update. Old publicId: ${oldPublicId}, File: ${newFile.originalname}`, 'CloudinaryService.updateImage');
            
            // Delete old image if exists
            if (oldPublicId) {
                await this.deleteImage(oldPublicId);
            }

            // Upload new image
            const result = await this.uploadImage(newFile, folder);
            this.logger.log(`Image update completed. URL: ${result.url}, PublicId: ${result.publicId}`, 'CloudinaryService.updateImage');
            
            return result;
        } catch (error) {
            this.logger.error(error, 'CloudinaryService -> updateImage -> error');
            throw error;
        }
    }
}
