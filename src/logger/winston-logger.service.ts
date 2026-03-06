import { Injectable, LoggerService } from '@nestjs/common';
import logger from './winston.logger';
import { createLogger, transports, format, Logger } from 'winston';

@Injectable()
export class WinstonLoggerService implements LoggerService {
  static log() {
    throw new Error('Method not implemented.');
  }
  private readonly logger: Logger;

  constructor() {
    this.logger = createLogger({
      level: 'info',
      format: format.combine(format.timestamp(), format.json()),
      transports: [new transports.Console()],
    });
  }

  info(message: string) {
    logger.info(message);
  }

  log(message: any, context?: string) {
    logger.info(message, { context });
  }

  error(message: any, trace?: string) {
    logger.error(message, trace);
  }

  warn(message: any, context?: string) {
    logger.warn(message, { context });
  }

  debug(message: any, context?: string) {
    logger.debug(message, { context });
  }

  verbose(message: any, context?: string) {
    logger.verbose(message, { context });
  }

  logDatabaseConnected(host: string, port: number, database: string) {
    const logMessage = `Connected to database ${database} at ${host}:${port}`;
    logger.info(logMessage);
  }
}
