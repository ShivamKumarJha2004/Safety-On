// Dependencies
import { Controller, Post, Get, Body, Res, Logger, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';

// Services
import { AuthService } from './auth.service';

// Helpers
import { respond, handleServerError } from 'src/helpers/response';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';

// DTOs
import { RegisterRequest, LoginRequest } from './dto/auth.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignupWithDeviceDto } from './dto/signup-with-device.dto';

interface AuthenticatedRequest extends Request {
  user: {
    _id: string;
    email: string;
    mobile: string;
    role: string;
  };
}

@ApiTags('Auth')
@Controller('v1/auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  async register(
    @Body() request: RegisterRequest,
    @Res() res: Response,
  ) {
    this.logger.log(`Registration attempt for email: ${request.email}`, 'AuthController.register');
    
    try {
      const result = await this.authService.register(request, null);
      
      if (result.status) {
        this.logger.log(`Registration successful for email: ${request.email}`, 'AuthController.register');
      } else {
        this.logger.error(`Registration failed for email: ${request.email}`, 'AuthController.register');
      }
      
      return respond(res, result);
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> register -> error');
      return handleServerError(res, null);
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  async login(@Body() request: LoginRequest, @Res() res: Response) {
    try {
      const response = await this.authService.login(request, null);
      return respond(res, response);
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> login -> error');
      return handleServerError(res, null);
    }
  }

  @Post('signup')
  @ApiOperation({ summary: 'Signup with device registration' })
  async signupWithDevice(
    @Body() signupWithDeviceDto: SignupWithDeviceDto,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Signup attempt for email: ${signupWithDeviceDto.email} with device: ${signupWithDeviceDto.deviceId}`, 'AuthController.signupWithDevice');

      const result = await this.authService.signupWithDevice(signupWithDeviceDto);

      if (result.status) {
        this.logger.log(`Signup successful for email: ${signupWithDeviceDto.email}`, 'AuthController.signupWithDevice');
      } else {
        this.logger.error(`Signup failed for email: ${signupWithDeviceDto.email}`, 'AuthController.signupWithDevice');
      }

      return respond(res, result);
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> signupWithDevice -> error');
      return handleServerError(res, null);
    }
  }

  @Get('debug/users')
  @ApiOperation({ summary: 'Debug: Get all users (development only)' })
  async debugUsers(@Res() res: Response) {
    try {
      const users = await this.authService.debugGetAllUsers();
      return respond(res, {
        status: true,
        message: 'Debug info',
        statusCode: 200,
        data: users,
      });
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> debugUsers -> error');
      return handleServerError(res, null);
    }
  }

  @Post('send-password-reset-otp')
  @ApiOperation({ summary: 'Send password reset OTP' })
  async sendPasswordResetOtp(
    @Body() forgotPasswordDto: ForgotPasswordDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.authService.sendForgotPasswordOtp(forgotPasswordDto, null);
      return respond(res, result);
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> sendPasswordResetOtp -> error');
      return handleServerError(res, null);
    }
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password with OTP' })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
    @Res() res: Response,
  ) {
    try {
      const result = await this.authService.resetPassword(resetPasswordDto, null);
      return respond(res, result);
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> resetPassword -> error');
      return handleServerError(res, null);
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user' })
  async logout(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    try {
      const response = await this.authService.logout(req.user._id, req.user.role);
      return respond(res, response);
    } catch (error) {
      this.logger.error(error, 'app -> controller -> auth -> logout -> error');
      return handleServerError(res, null);
    }
  }
}
