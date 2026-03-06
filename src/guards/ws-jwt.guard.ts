import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from 'src/schemas/user.schema';
import { ConfigService } from '@nestjs/config';

/**
 * Guard for WebSocket connections using JWT authentication
 * This guard validates JWT tokens for socket connections and ensures
 * the user ID in the token matches the user ID in the request
 */
@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  /**
   * Validates the incoming WebSocket request by checking JWT token
   * and matching the user ID in the token with the user ID in the request
   * @param context Execution context containing request information
   * @returns Boolean indicating if the request is authorized
   * @throws WsException if token is invalid or missing
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Get client and data from WS context
      const client: Socket = context.switchToWs().getClient();
      const data = context.switchToWs().getData();

      // Check if token exists in handshake auth
      const token = this.extractTokenFromSocket(client);
      if (!token) {
        throw new WsException('Unauthorized: Token not provided');
      }

      // Verify token
      const payload = await this.validateToken(token);

      // Validate the user from database
      const user = await this.validateUser(payload.userId);
      if (!user) {
        throw new WsException('Unauthorized: User not found');
      }

      // For simplified auth, we skip status and blocked checks

      // Check if user ID in token matches user ID in the request
      if (!payload.userId || payload.userId !== data.userId) {
        throw new WsException('Unauthorized: Token does not match user ID');
      }

      return true;
    } catch (error) {
      // Improve error handling with more specific messages
      if (error instanceof WsException) {
        throw error;
      }

      // For JWT verification errors
      if (error.name === 'JsonWebTokenError') {
        throw new WsException('Unauthorized: Invalid token');
      }

      if (error.name === 'TokenExpiredError') {
        throw new WsException('Unauthorized: Token expired');
      }

      // Generic error
      throw new WsException(`Unauthorized: ${error.message ?? 'Authentication failed'}`);
    }
  }

  /**
   * Extract token from socket connection
   * @param client Socket client
   * @returns Extracted token or null
   */
  private extractTokenFromSocket(client: Socket): string | null {
    const authHeader = client.handshake.headers.authorization;
    const tokenFromHeader = authHeader ? authHeader.split(' ')[1] : undefined;

    return client.handshake.auth.token ?? tokenFromHeader ?? null;
  }

  /**
   * Validate JWT token
   * @param token JWT token string
   * @returns Decoded payload
   */
  private async validateToken(token: string): Promise<any> {
    return this.jwtService.verify(token, {
      secret: this.configService.get<string>('JWT_SECRET'),
    });
  }

  /**
   * Validate user from database
   * @param userId User ID from token
   * @returns User document or null
   */
  private async validateUser(userId: string): Promise<UserDocument | null> {
    return this.userModel.findById(userId).select('-password');
  }
}
