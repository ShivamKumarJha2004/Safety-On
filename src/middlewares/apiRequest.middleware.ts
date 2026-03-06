import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  constructor(
    private readonly configService: ConfigService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  use(req: Request, res: Response, next: NextFunction) {
    const apiKey = req.headers['x-api-key'];
    const appVersion = req.headers['x-app-version'];
    const AcceptLanguages = req.headers['Accept-Language'];
    if (!req.originalUrl.includes('webhook/payment-status')) {
      if (!apiKey) {
        return res.status(403).json({ status: false, message: 'x-api-key is required in header' });
      } else if (apiKey !== this.configService.get('API_KEY')) {
        return res.status(403).json({ status: false, message: 'Invalid x-api-key' });
      }

      if (!appVersion) {
        return res.status(403).json({
          status: false,
          message: 'x-app-version is required in header',
        });
      }

      this.loggers.log('', 'info');
      this.loggers.log(
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        'info',
      );
      this.loggers.log('', 'info');
      this.loggers.log(JSON.stringify(req.headers), 'info');
      this.loggers.log(JSON.stringify(req.body), 'info');

      if (AcceptLanguages) {
        const langStr = String(AcceptLanguages).toLowerCase();
        req['language'] = langStr === 'de' ? 'de' : 'en';
      } else {
        req['language'] = 'en';
      }
    }
    next();
  }
}

export class AuthTokenMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.header('Authorization')) {
      return res.status(401).json({ status: false, message: 'Unauthorized' });
    }
    next();
  }
}

@Injectable()
export class ApiRequestMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const AcceptLanguages = req.headers['accept-language'];
    const langStr = String(AcceptLanguages ?? '').toLowerCase();
    req['language'] = langStr === 'de' ? 'de' : 'en';
    next();
  }
}
