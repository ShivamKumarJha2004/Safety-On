import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from 'src/strategies/jwt.strategy';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { User, UserSchema } from 'src/schemas/user.schema';
import { Otp, OtpSchema } from 'src/schemas/otp.schema';
import { Device, DeviceSchema } from 'src/schemas/device.schema';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';
import { CommonService } from '../../services/common.service';
import { BrevoModule } from 'src/helpers/notification/brevo.module';
import { BrevoService } from 'src/helpers/notification/brevo.service';

@Module({
  imports: [
    PassportModule,
    BrevoModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { 
          expiresIn: configService.get<string>('JWT_EXPIRE_SECONDS') || '2d', 
          algorithm: 'HS256' 
        },
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Otp.name, schema: OtpSchema },
      { name: Device.name, schema: DeviceSchema }
    ]),
    WinstonLoggerModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtAuthGuard, BrevoService, CommonService],
  exports: [AuthService, JwtAuthGuard, JwtStrategy, CommonService],
})
export class AuthModule {}
