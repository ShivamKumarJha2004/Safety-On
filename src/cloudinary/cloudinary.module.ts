import { Module } from '@nestjs/common';
import { CloudinaryProvider } from './cloudinary.provider';
import { CloudinaryService } from './services/cloudinary.service';
import { ConfigModule } from '@nestjs/config';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';

@Module({
    imports: [ConfigModule, WinstonLoggerModule],
    providers: [CloudinaryProvider, CloudinaryService],
    exports: [CloudinaryService],
})
export class CloudinaryModule { }
