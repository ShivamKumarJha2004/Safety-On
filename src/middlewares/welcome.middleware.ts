import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class WelcomeMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`Method: ${req.method}, Path: ${req.path}`);
    if (req.method === 'GET' && req.path === '/') {
      return res.status(200).send({
        status: true,
        message: 'Welcome to Holistic Cloud',
      });
    }
    next();
  }
}
