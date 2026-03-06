import { Injectable } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';

@Injectable()
export class RateLimiterService {
  private readonly rateLimiter = new RateLimiterMemory({
    // Number of points
    points: 1800,
    // Duration in seconds (15 minutes)
    duration: 15 * 60 * 1000,
  });

  async rateLimit(req: Request, res: Response, next: NextFunction) {
    try {
      // Ensure req.ip is available; type-cast if necessary
      await this.rateLimiter.consume(req.ip);
      next();
    } catch (error) {
      console.log(error);
      res.status(429).json({ message: 'Too Many Requests, Please try after 15 minutes' });
    }
  }
}
