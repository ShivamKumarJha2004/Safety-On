import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LanguageMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const acceptLanguage = req.headers['accept-language'];
    if (typeof acceptLanguage === 'string') {
      // Extract the preferred language
      const language = acceptLanguage.split(',')[0].split('-')[0];
      req['language'] = language || 'en';
    } else {
      req['language'] = 'en';
    }
    next();
  }
}
