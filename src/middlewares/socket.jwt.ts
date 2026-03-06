import { Injectable, NestMiddleware, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { CommonService } from '../v1/services/common.service';
import { StatusCodes } from 'http-status-codes';
import { createResponse } from '../helpers/response';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';

@Injectable()
export class SocketAuthMiddleware implements NestMiddleware {
  constructor(private readonly commonService: CommonService) {}

  async use(socket: Socket, next: (err?: any) => void) {
    try {
      // Check if API key is provided
      const apiKey = socket.handshake.headers['x-api-key'] as string;
      if (!apiKey) {
        next(new Error('x-api-key is required in header'));
        return;
      }

      // Check if API key matches expected value
      if (apiKey !== process.env.API_KEY) {
        next(new Error('Invalid API key'));
        return;
      }

      // Check if JWT token is provided
      const authHeader = socket.handshake.headers.authorization as string;
      if (!authHeader) {
        next(new Error('Authorization header is required'));
        return;
      }

      // Verify JWT token
      const token = authHeader.split(' ')[1];
      if (!token) {
        next(new Error('Invalid token format'));
        return;
      }

      // Verify token and get user data
      const decoded = await this.commonService.verifyToken(token);
      if (!decoded) {
        next(new Error('Invalid token'));
        return;
      }

      // Set socket properties
      socket.data.userId = decoded.userId;
      socket.data.email = decoded.email;

      next();
    } catch (error) {
      next(error);
    }
  }
}

@Injectable()
export class SocketJwtGuard implements CanActivate {
  private readonly logger = new Logger();
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      const token = this.extractTokenFromHeader(client);

      if (!token) {
        throw new WsException(
          createResponse(false, 'Authentication token is required', StatusCodes.UNAUTHORIZED, null),
        );
      }

      const payload = await this.jwtService.verifyAsync(token);
      client.data.user = payload;
      return true;
    } catch (error) {
      this.logger.error('Error verifying token:', error);
      throw new WsException(
        createResponse(false, 'Invalid authentication token', StatusCodes.UNAUTHORIZED, null),
      );
    }
  }

  private extractTokenFromHeader(client: Socket): string | undefined {
    const [type, token] = client.handshake.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
