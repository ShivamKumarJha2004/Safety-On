import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { EncryptionService } from '../encryption/encryption.service';

@Injectable()
export class DecryptRequestMiddleware implements NestMiddleware {
  constructor(private readonly encryptionService: EncryptionService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    this.encryptionService.decryptRequest(req, res, next);
  }
}
