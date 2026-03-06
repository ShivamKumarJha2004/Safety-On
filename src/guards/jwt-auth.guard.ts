import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    // Handle authentication errors with custom responses
    if (err || !user) {
      let message = 'Unauthorized: Invalid or expired token';

      if (info && info.name === 'TokenExpiredError') {
        message = 'Unauthorized: Token has expired';
      } else if (info && info.name === 'JsonWebTokenError') {
        message = 'Unauthorized: Invalid token';
      } else if (info && typeof info.message === 'string' && info.message.trim() !== '') {
        message = `Unauthorized: ${info.message}`;
      } else if (info && typeof info === 'string' && info.trim() !== '') {
        message = `Unauthorized: ${info}`;
      } else if (!user) {
        message = 'Unauthorized';
      }

      throw new UnauthorizedException(message);
    }
    return user;
  }
}
