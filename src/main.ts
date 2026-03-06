// dependencies
import helmet from 'helmet';
import hpp from 'hpp';
import * as express from 'express';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { EventEmitter } from 'events';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { ValidationExceptionFilter } from './common/filters/validation-exception.filter';
import { WinstonStream } from './logger/winston-stream';
import morgan from 'morgan';

// Services
import { WinstonLoggerService } from './logger/winston-logger.service';

// Middlewares
import { MongoSanitizeMiddleware } from './middlewares/mongo-sanitize.middleware';

// Set the maximum number of listeners to avoid the warning
EventEmitter.defaultMaxListeners = 50;

async function bootstrap() {
  let logger: WinstonLoggerService;
  try {
    // Create the NestJS application
    const app = await NestFactory.create(AppModule, {
      logger: new WinstonLoggerService(),
      bodyParser: true,
      rawBody: true,
    });

    // Access the logger from the application context
    logger = app.get(WinstonLoggerService);

    const corsOptions: CorsOptions = {
      origin: true,
      exposedHeaders: 'Content-Type, Authorization, X-Auth-Token',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
      preflightContinue: false,
    };

    // Use raw body parser for Stripe webhook endpoint
    app.use('/stripe/webhook', express.raw({ type: 'application/json' }));

    // Apply Helmet for additional security
    app.use(helmet());

    // Apply HPP middleware
    app.use(hpp());

    // Enable CORS with default settings
    app.enableCors(corsOptions);

    // Setup global pipes and filters
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
    app.useGlobalFilters(new ValidationExceptionFilter());

    // Set global prefix
    app.setGlobalPrefix('api', {
      exclude: [{ path: 'stripe/webhook', method: RequestMethod.POST }],
    });

    // Use morgan for logging
    app.use(morgan('combined', { stream: new WinstonStream() }));

    // Apply MongoSanitizeMiddleware globally
    app.use(new MongoSanitizeMiddleware().use);

    // Serve static files from uploads directory
    app.use('/uploads', express.static('uploads'));

    // Start the application server
    await app.listen(process.env.PORT ?? 6000);
    logger.log(`Server listening on port ${process.env.PORT ?? 6000}`);
  } catch (error) {
    if (!logger) {
      // Create a logger instance if not created
      logger = new WinstonLoggerService();
    }
    logger.error('Error starting server', error);
  }
}

bootstrap();
