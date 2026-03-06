import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRole } from 'src/common/enums/user-role.enum';

@ApiTags('Admin Devices')
@Controller('v1/admin/devices')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminDevicesController {
  @Get('all')
  @ApiOperation({ summary: 'ADMIN/SUPER_ADMIN: list all devices' })
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  listAllDevices() {
    return {
      status: true,
      message: 'Allowed for ADMIN/SUPER_ADMIN',
    };
  }
}
