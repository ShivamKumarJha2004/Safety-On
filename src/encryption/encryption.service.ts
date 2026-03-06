// modules
import * as crypto from 'crypto';
import * as randomString from 'randomstring';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response, NextFunction } from 'express';
// helpers
import { createResponse } from 'src/helpers/response';
import * as StatusCode from '../helpers/response.statuscode.json';

@Injectable()
export class EncryptionService {
  private readonly key: string;
  private readonly encryptionType: string;

  constructor(private readonly configService: ConfigService) {
    this.key = this.configService.get<string>('ENCRYPTION_KEY');
    this.encryptionType = this.configService.get<string>('ENCRYPTION_TYPE');
  }

  generateIV(length: number): string {
    let result = '';
    for (let i = 0; i < length; i += 1) {
      const randomId = randomString.generate({
        length: 1,
        charset: 'alphabetic',
      });
      result += randomId;
    }
    return result;
  }

  encrypt(text: string): { iv: string; encryptedData: string } {
    const iv = this.generateIV(16); // Generate a 16-character IV
    const cipher = crypto.createCipheriv(
      this.encryptionType,
      Buffer.from(this.key, 'utf-8'),
      Buffer.from(iv, 'utf-8'),
    );

    let encrypted = cipher.update(text, 'utf-8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    return { iv, encryptedData: encrypted.toString('hex') };
  }

  decrypt(encrypted: { iv: string; encryptedData: string }): string {
    const iv = Buffer.from(encrypted.iv, 'utf-8');
    const encryptedText = Buffer.from(encrypted.encryptedData, 'hex');
    const decipher = crypto.createDecipheriv(
      this.encryptionType,
      Buffer.from(this.key, 'utf-8'),
      iv,
    );
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString('utf-8');
  }

  private decryptText(
    res: any,
    body: any,
    newBody: any,
    next: NextFunction,
    isMultiPart: boolean = false,
  ): any {
    if (newBody?.iv) {
      try {
        return JSON.parse(this.decrypt(newBody));
      } catch (err) {
        console.log(err);
        return next(createResponse(res, 'Decryption failed', StatusCode.FORBIDDEN));
      }
    }
    if (process.env.NODE_ENV !== 'test' && !isMultiPart) {
      return next(createResponse(res, 'Encryption is required for body', StatusCode.FORBIDDEN));
    }
    return body;
  }

  public decryptRequest(req: Request, res: Response, next: NextFunction): void {
    const { body, method, headers } = req;
    let temp = 'application/json';

    if (method !== 'GET' && method !== 'DELETE') {
      temp = headers['content-type']?.split(';')[0] ?? 'application/json';
    }

    if (process.env.NODE_ENV === 'test') {
      req.body = body;
      return next();
    }

    let newBody = {};

    if (body && method !== 'GET' && method !== 'DELETE') {
      if (body.data) {
        newBody = temp === 'application/json' ? JSON.parse(body.data) : body.data._parts[0][1];
      } else {
        newBody =
          temp === 'multipart/form-data' && typeof body === 'string' ? JSON.parse(body) : body;
      }
      req.body = this.decryptText(res, body, newBody, next, temp === 'multipart/form-data');
    }

    return next();
  }
}
