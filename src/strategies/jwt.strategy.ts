import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from 'src/schemas';
import { CommonService } from 'src/v1/services/common.service';
import { ForbiddenException } from '../common/filters/forbidden-exception';
import { UserRole } from 'src/common/enums/user-role.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly commonService: CommonService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'dev_secret',
    });
  }

  async validate(payload: { userId: string; isLogin?: boolean; userType?: UserRole }) {
    const user = await this.userModel.findById(payload.userId).select('-password');
    if (!user) {
      return null;
    }
    
    // Role validation handled by @Roles() decorator in controllers
    // For simplified auth, we just return the user without additional status checks
    return user;
  }
}
