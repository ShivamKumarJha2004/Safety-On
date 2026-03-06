// Dependencies
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

// Models
import { User, UserDocument } from 'src/schemas/user.schema';
import { Otp, OtpDocument } from 'src/schemas/otp.schema';
import { Device, DeviceDocument } from 'src/schemas/device.schema';

// Helpers
import * as StatusCode from 'src/helpers/response.statuscode.json';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import { generateSecureOTP } from 'src/common/utils/codeGenerator';
import { BrevoService } from 'src/helpers/notification/brevo.service';

// Base service
import { BaseService } from '../../services/base.service';

// DTOs
import { RegisterRequest, LoginRequest } from './dto/auth.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignupWithDeviceDto } from './dto/signup-with-device.dto';
import { Gender, DeviceTypeEnum } from 'src/common/enums';
import { UserRole } from 'src/common/enums/user-role.enum';

@Injectable()
export class AuthService extends BaseService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Otp.name) private readonly otpModel: Model<OtpDocument>,
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    protected readonly loggers: WinstonLoggerService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly brevoService: BrevoService,
  ) {
    super(loggers);
  }

  private async signAccessToken(userId: string, userType: UserRole = UserRole.USER) {
    const expiresIn = this.configService.get<string>('JWT_EXPIRE_SECONDS')?.trim() || '2d';
    const secret = this.configService.get<string>('JWT_SECRET') || 'dev_secret';

    console.log('JWT TOKEN DEBUG - expiresIn:', expiresIn);
    console.log('JWT TOKEN DEBUG - secret length:', secret.length);

    const token = await this.jwtService.signAsync(
      {
        userId,
        isLogin: true,
        userType,
      },
      {
        secret,
        expiresIn,
      },
    );

    console.log('JWT TOKEN DEBUG - generated successfully, length:', token.length);
    return token;
  }

  private async findUserByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() });
  }

  async register(request: RegisterRequest, i18n: any) {
    try {
      const { 
        fullname, 
        email, 
        gender, 
        mobileNumber, 
        altMobileNumber, 
        state, 
        password, 
        confirmPassword,
        userType,
        deviceId,
        deviceType,
        deviceName
      } = request;

      // Decide requested role. By default always USER.
      // IMPORTANT: Only SUPER_ADMIN is allowed to create ADMIN or SUPER_ADMIN.
      // For admin controller, we allow the passed userType.
      const resolvedUserType: UserRole = userType === UserRole.USER ? UserRole.USER : 
                                      (userType === UserRole.ADMIN || userType === UserRole.SUPER_ADMIN) ? userType : 
                                      UserRole.USER;

      if (password !== confirmPassword) {
        return this.createStandardResponse(
          false,
          'Password and confirm password do not match',
          StatusCode.BAD_REQUEST,
          null,
        );
      }

      const existingUser = await this.findUserByEmail(email);
      if (existingUser) {
        return this.createStandardResponse(
          false,
          'User already exists with this email',
          StatusCode.BAD_REQUEST,
          null,
        );
      }

      // Check if deviceId already exists (if provided)
      let createdDevice = null;
      if (deviceId) {
        const existingDevice = await this.deviceModel.findOne({ deviceId });
        if (existingDevice) {
          return this.createStandardResponse(
            false,
            'Device is already registered with another account',
            StatusCode.BAD_REQUEST,
            null,
          );
        }
      }

      const user = await this.userModel.create({
        fullname,
        email: email.toLowerCase(),
        gender: gender ?? Gender.OTHER,
        mobileNumber,
        altMobileNumber,
        state,
        password,
        userType: resolvedUserType,
      });

      // Create device if device information is provided
      if (deviceId && deviceType && deviceName) {
        createdDevice = await this.deviceModel.create({
          userId: user._id,
          deviceId,
          deviceType: deviceType || DeviceTypeEnum.ANDROID,
          deviceName,
          lastSeen: new Date(),
          isActive: true,
        });

        this.logInfo(`Device created successfully: ${createdDevice._id} for user: ${user._id}`, 'register');
      }

      const responseData: any = {
        user: {
          id: user._id,
          fullname: user.fullname,
          email: user.email,
          gender: user.gender,
          mobileNumber: user.mobileNumber,
          altMobileNumber: user.altMobileNumber,
          state: user.state,
          userType: user.userType,
        },
      };

      // Add device information to response if device was created
      if (createdDevice) {
        responseData.device = {
          deviceId: createdDevice.deviceId,
          deviceName: createdDevice.deviceName,
          deviceType: createdDevice.deviceType,
        };
      }

      return this.createStandardResponse(true, 'User registered successfully', StatusCode.CREATED, null, responseData);
    } catch (error) {
      this.logError(error, 'register');
      throw error;
    }
  }

  async login(request: LoginRequest, i18n: any) {
    try {
      const { email, password } = request;

      this.logInfo(`Login attempt for email: ${email}`, 'login');

      const user = await this.findUserByEmail(email);
      if (!user) {
        this.logInfo(`User not found in database for email: ${email}`, 'login');
        
        // Check if any users exist in database
        const totalUsers = await this.userModel.countDocuments();
        this.logInfo(`Total users in database: ${totalUsers}`, 'login');
        
        return this.createStandardResponse(
          false,
          'User not found',
          StatusCode.NOT_FOUND,
          null,
        );
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return this.createStandardResponse(
          false,
          'Invalid email or password',
          StatusCode.BAD_REQUEST,
          null,
        );
      }

      const accessToken = await this.signAccessToken(user._id.toString(), (user as any)?.userType ?? UserRole.USER);

      this.logInfo(`Login successful for user: ${user.email}`, 'login');

      return this.createStandardResponse(true, 'Login successful', StatusCode.OK, null, {
        token: accessToken,
        user: {
          id: user._id,
          fullname: user.fullname,
          email: user.email,
          gender: user.gender,
          mobileNumber: user.mobileNumber,
          altMobileNumber: user.altMobileNumber,
          state: user.state,
          userType: user.userType,
        },
      });
    } catch (error) {
      this.logError(error, 'login');
      throw error;
    }
  }

  async debugGetAllUsers() {
    try {
      const users = await this.userModel.find({}).select('-password').lean();
      this.logInfo(`Debug: Found ${users.length} users in database`, 'debugGetAllUsers');
      return {
        totalUsers: users.length,
        users: users,
      };
    } catch (error) {
      this.logError(error, 'debugGetAllUsers');
      throw error;
    }
  }

  // ─── Forgot Password Methods ──────────────────────────────────────────────

  async sendForgotPasswordOtp(forgotPasswordDto: ForgotPasswordDto, i18n: any) {
    try {
      const { email } = forgotPasswordDto;

      this.logInfo(`Password reset OTP request for email: ${email}`, 'sendForgotPasswordOtp');

      const user = await this.findUserByEmail(email);
      if (!user) {
        this.logInfo(`User not found for password reset: ${email}`, 'sendForgotPasswordOtp');
        return this.createStandardResponse(
          false,
          'User not found',
          StatusCode.NOT_FOUND,
          null,
        );
      }

      // Generate dynamic 6-digit OTP
      const otp = generateSecureOTP(6);
      const otpHash = await bcrypt.hash(otp, 10);
      
      // Save OTP to database with 5-minute expiry
      await this.otpModel.create({
        email,
        otpHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      });

      // Send OTP via email
      try {
        await this.brevoService.sendPasswordResetOtp(email, otp);
        this.logInfo(`Password reset OTP sent successfully via Brevo to ${email}: ${otp}`, 'sendForgotPasswordOtp');
      } catch (emailError) {
        this.logError(emailError, 'sendForgotPasswordOtp - Brevo email sending failed');
        // Continue with response even if email fails (for development)
        this.logInfo(`Email failed but continuing with OTP generation for ${email}: ${otp}`, 'sendForgotPasswordOtp');
      }

      return this.createStandardResponse(
        true,
        'OTP sent successfully to your email',
        StatusCode.OK,
        null,
        null, // No data needed for this response
      );
    } catch (error) {
      this.logError(error, 'sendForgotPasswordOtp');
      throw error;
    }
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto, i18n: any) {
    try {
      const { email, otp, password, confirmPassword } = resetPasswordDto;

      if (password !== confirmPassword) {
        return this.createStandardResponse(
          false,
          'Passwords do not match',
          StatusCode.BAD_REQUEST,
          null,
          null,
        );
      }

      const user = await this.userModel.findOne({ email });
      if (!user) {
        return this.createStandardResponse(
          false,
          'User not found',
          StatusCode.NOT_FOUND,
          null,
          null,
        );
      }

      const otpRecord = await this.otpModel.findOne({ email }).sort({ createdAt: -1 });
      if (!otpRecord) {
        return this.createStandardResponse(
          false,
          'Invalid or expired OTP',
          StatusCode.BAD_REQUEST,
          null,
          null,
        );
      }

      const isValid = await bcrypt.compare(otp, otpRecord.otpHash);
      if (!isValid) {
        return this.createStandardResponse(
          false,
          'Invalid or expired OTP',
          StatusCode.BAD_REQUEST,
          null,
        );
      }

      // Update password
      const hashedPassword = await bcrypt.hash(password, 10);
      await this.userModel.updateOne(
        { _id: user._id },
        { password: hashedPassword }
      );

      // Delete used OTP
      await this.otpModel.deleteOne({ _id: otpRecord._id });

      this.logInfo(`Password reset successful for email: ${email}`, 'resetPassword');

      return this.createStandardResponse(
        true,
        'Password reset successfully',
        StatusCode.OK,
        null,
        null, // No data needed for success response
      );
    } catch (error) {
      this.logError(error, 'resetPassword');
      throw error;
    }
  }

  async logout(userId: string, role?: string) {
    try {
      // For basic implementation, we don't have refresh tokens to clear
      // In a more advanced implementation, you would:
      // 1. Clear refresh token from database
      // 2. Add token to blacklist
      // 3. Clear cookies if using cookie-based auth
      
      this.logInfo(`User logged out: ${userId} with role: ${role || 'USER'}`, 'logout');
      
      return this.createStandardResponse(
        true,
        'Logged out successfully',
        StatusCode.OK,
        null,
        null,
      );
    } catch (error) {
      this.logError(error, 'logout');
      throw error;
    }
  }

  async signupWithDevice(signupWithDeviceDto: SignupWithDeviceDto) {
    try {
      const { email, password, deviceId, deviceType, deviceName } = signupWithDeviceDto;

      this.logInfo(`Starting signup with device for email: ${email}, device: ${deviceId}`, 'signupWithDevice');

      // Check if email already exists
      const existingUser = await this.findUserByEmail(email);
      if (existingUser) {
        return this.createStandardResponse(
          false,
          'Email already exists',
          StatusCode.BAD_REQUEST,
          null,
          null,
        );
      }

      // Check if deviceId already exists
      const existingDevice = await this.deviceModel.findOne({ deviceId });
      if (existingDevice) {
        return this.createStandardResponse(
          false,
          'Device is already registered with another account',
          StatusCode.BAD_REQUEST,
          null,
          null,
        );
      }

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const user = await this.userModel.create({
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'USER',
      });

      this.logInfo(`User created successfully: ${user._id}`, 'signupWithDevice');

      // Create device linked to user
      const device = await this.deviceModel.create({
        userId: user._id,
        deviceId,
        deviceType,
        deviceName,
        lastSeen: new Date(),
        isActive: true,
      });

      this.logInfo(`Device created successfully: ${device._id} for user: ${user._id}`, 'signupWithDevice');

      return this.createStandardResponse(
        true,
        'Signup successful',
        StatusCode.CREATED,
        {
          user: {
            id: user._id,
            email: user.email,
          },
          device: {
            deviceId: device.deviceId,
            deviceName: device.deviceName,
            deviceType: device.deviceType,
          },
        },
        null,
      );
    } catch (error) {
      this.logError(error, 'signupWithDevice');
      throw error;
    }
  }
}
