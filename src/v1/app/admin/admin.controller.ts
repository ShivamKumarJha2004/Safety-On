import { Controller, Post, Body, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { respond } from 'src/helpers/response';

interface AdminSignupRequest {
  email: string;
  password: string;
  fullname: string;
  userType: UserRole.ADMIN | UserRole.SUPER_ADMIN;
  mobileNumber?: string; // Optional for admin creation
}

@ApiTags('Admin Auth')
@Controller('v1/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly authService: AuthService) {}

  @Post('auth/signup')
  @ApiOperation({ summary: 'Create new admin (ADMIN/SUPER_ADMIN only)' })
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async adminSignup(@Body() body: AdminSignupRequest, @Res() res: Response) {
    try {
      // Only allow ADMIN/SUPER_ADMIN creation
      if (body.userType !== UserRole.ADMIN && body.userType !== UserRole.SUPER_ADMIN) {
        return respond(res, {
          status: false,
          message: 'Invalid user type for admin creation',
          statusCode: 400,
          data: null,
        });
      }

      // Create user with admin role
      const result = await this.authService.register({
        fullname: body.fullname,
        email: body.email,
        password: body.password,
        confirmPassword: body.password,
        mobileNumber: body.mobileNumber || '0000000000', // Default for admin
        userType: body.userType, // ADMIN or SUPER_ADMIN
      }, null);

      return respond(res, result);
    } catch (error) {
      return respond(res, {
        status: false,
        message: 'Admin creation failed',
        statusCode: 500,
        data: null,
      });
    }
  }
}
