import { Injectable, NestMiddleware } from '@nestjs/common';
import mongoSanitize from 'mongo-sanitize';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class MongoSanitizeMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (req.body) {
      req.body = mongoSanitize(req.body);
    }
    if (req.query) {
      req.query = mongoSanitize(req.query);
    }
    if (req.params) {
      req.params = mongoSanitize(req.params);
    }
    next();
  }
}
