/* eslint-disable prettier/prettier */
import { Writable } from 'stream';
import logger from './winston.logger';

export class WinstonStream extends Writable {
  _write(chunk: any, encoding: string, callback: () => void) {
    logger.info(chunk.toString().trim());
    callback();
  }
}
