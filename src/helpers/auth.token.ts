import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export const token = (userId: any, isLogin: boolean) => {
  const configService = new ConfigService();
  const jwtService = new JwtService();

  const configuredExpiresIn = configService.get<string>('JWT_EXPIRE_SECONDS');
  const expiresIn = configuredExpiresIn && configuredExpiresIn.trim() !== '' ? configuredExpiresIn : '2d';

  const payload = {
    userId: userId,
    isLogin: isLogin,
  };

  const token = jwtService.signAsync(payload, {
    expiresIn,
    secret: configService.get<string>('JWT_SECRET') ?? 'dev_secret',
  });

  return token;
};

export const refresh = (userId: any, isLogin: boolean) => {
  const configService = new ConfigService();
  const jwtService = new JwtService();

  const configuredExpiresIn = configService.get<string>('JWT_EXPIRE_SECONDS');
  const expiresIn = configuredExpiresIn && configuredExpiresIn.trim() !== '' ? configuredExpiresIn : '7d';

  const payload = {
    userId: userId,
    isLogin: isLogin,
  };

  const refreshToken = jwtService.signAsync(payload, {
    expiresIn,
    secret: configService.get<string>('JWT_SECRET') ?? 'dev_secret',
  });

  return refreshToken;
};
