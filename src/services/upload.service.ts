import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';

@Injectable()
export class UploadService {
  constructor(
    private readonly configService: ConfigService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  async uploadFile(file: Express.Multer.File, folder: string): Promise<string> {
    try {
      const uploadDir = path.join(process.cwd(), 'uploads', folder);

      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const fileExtension = path.extname(file.originalname);
      const fileName = `${uuidv4()}${fileExtension}`;
      const filePath = path.join(uploadDir, fileName);

      // Write file to disk
      fs.writeFileSync(filePath, file.buffer);

      // Return relative path from uploads directory
      return `uploads/${folder}/${fileName}`;
    } catch (error) {
      this.loggers.error(error, 'services -> upload -> uploadFile -> error');
      return null;
    }
  }

  async deleteFile(filePath: string): Promise<boolean> {
    try {
      const absolutePath = path.join(process.cwd(), filePath);

      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
      }
      return true;
    } catch (error) {
      this.loggers.error(error, 'services -> upload -> deleteFile -> error');
      return false;
    }
  }
}
