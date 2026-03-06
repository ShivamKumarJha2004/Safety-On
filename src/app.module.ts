// dependencies
import * as path from 'path';
import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './config/config';
import { MongooseModule } from '@nestjs/mongoose';
import { WinstonModule } from 'nest-winston';
import { AuthModule } from './v1/app/auth/auth.module';
import { ProfileModule } from './v1/app/profile/profile.module';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
// middlewares
import { EncryptionService } from './encryption/encryption.service';
import { WinstonLoggerModule } from './logger/winston-logger.module';
import { MongoSanitizeMiddleware } from './middlewares/mongo-sanitize.middleware';
import { ImageManagementModule } from './v1/app/image-management/image-management.module';
import { VideoManagementModule } from './v1/app/video-management/video-management.module';
import { PdfManagementModule } from './v1/app/pdf-management/pdf-management.module';
import { DevicesModule } from './v1/app/devices/devices.module';
import { ComplaintsModule } from './v1/app/complaints/complaints.module';
import { EmergencyContactsModule } from './v1/app/emergency-contacts/emergency-contacts.module';
import { ProfileImageModule } from './v1/app/profile-image/profile-image.module';
import { AdminModule } from './v1/app/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
    }),
    ConfigModule.forRoot({ envFilePath: '.env', isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    HttpModule,
    ScheduleModule.forRoot(),
    WinstonLoggerModule,
    AuthModule,
    ProfileModule,
    ImageManagementModule,
    VideoManagementModule,
    PdfManagementModule,
    DevicesModule,
    ComplaintsModule,
    EmergencyContactsModule,
    ProfileImageModule,
    AdminModule,
  ],
  providers: [EncryptionService],
  exports: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // ApiKeyMiddleware disabled for simplified auth-only application
    consumer.apply(MongoSanitizeMiddleware).forRoutes('*');
    // DecryptRequestMiddleware disabled for simplified auth-only application
  }
}
