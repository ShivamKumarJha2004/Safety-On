import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import mongoose from 'mongoose';
import { WinstonLoggerService } from '../logger/winston-logger.service';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  async onModuleInit() {
    const mongoUri = this.configService.get<string>('MONGO_URI');

    // Attach error event listener before attempting to connect
    mongoose.connection.on('error', error => {
      this.loggers.error(error.message, 'MongoDB connection error');
    });

    mongoose.connection.on('disconnected', error => {
      this.loggers.error(error.message, 'MongoDB disconnected');
    });

    mongoose.connection.on('connected', () => {
      this.loggers.log('MongoDB is connected');
    });

    try {
      await mongoose.connect(mongoUri);
    } catch (error) {
      // Catch connection error and log it
      this.loggers.error(error.message, 'Failed to connect to MongoDB');
    }
  }
}
