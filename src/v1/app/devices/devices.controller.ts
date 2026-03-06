import { 
  Controller, 
  Post, 
  Get, 
  Delete, 
  Param, 
  Query,
  Body, 
  Res, 
  UseGuards,
  Req,
  Logger,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { Response } from 'express';
import { DevicesService } from './devices.service';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { respond, handleServerError } from 'src/helpers/response';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';

interface AuthenticatedRequest extends Request {
  user: {
    _id: string;
    email: string;
    mobile: string;
    role: string;
  };
}

@ApiTags('Devices')
@Controller('v1/devices')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DevicesController {
  private readonly logger = new Logger(DevicesController.name);

  constructor(
    private readonly devicesService: DevicesService,
    private readonly loggers: WinstonLoggerService,
  ) {}

  @Post('location')
  @ApiOperation({ summary: 'Update device location' })
  @ApiResponse({ status: 200, description: 'Location updated successfully' })
  @ApiResponse({ status: 404, description: 'Device not found' })
  @ApiResponse({ status: 403, description: 'Device does not belong to this user' })
  async updateLocation(
    @Body() updateLocationDto: UpdateLocationDto,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Updating location for device: ${updateLocationDto.deviceId}`, 'updateLocation');

      const result = await this.devicesService.updateLocation(req.user._id.toString(), updateLocationDto);

      this.loggers.info(`Location updated successfully: ${updateLocationDto.deviceId}`);

      return respond(res, {
        status: true,
        message: 'Location updated successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'updateLocation');
      this.loggers.error(error, 'app -> controller -> devices -> updateLocation -> error');

      if (error instanceof HttpException) {
        return respond(res, {
          status: false,
          message: error.message,
          statusCode: error.getStatus(),
          data: null,
        });
      }

      return respond(res, {
        status: false,
        message: typeof error?.message === 'string' ? error.message : 'Something went wrong',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: null,
      });

      return handleServerError(res, null);
    }
  }

  @Get('location')
  @ApiOperation({ summary: 'Get device location (by query param)' })
  @ApiResponse({ status: 200, description: 'Location retrieved successfully' })
  @ApiResponse({ status: 400, description: 'deviceId query param is required' })
  @ApiResponse({ status: 404, description: 'Device not found or no location data' })
  @ApiResponse({ status: 403, description: 'Device does not belong to this user' })
  async getDeviceLocationByQuery(
    @Query('deviceId') deviceId: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    try {
      if (!deviceId || deviceId.trim() === '') {
        return respond(res, {
          status: false,
          message: 'deviceId query param is required',
          statusCode: HttpStatus.BAD_REQUEST,
          data: null,
        });
      }

      this.logger.log(`Fetching location for device: ${deviceId}`, 'getDeviceLocationByQuery');

      const result = await this.devicesService.getDeviceLocation(req.user._id.toString(), deviceId);

      return respond(res, {
        status: true,
        message: 'Location retrieved successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'getDeviceLocationByQuery');
      this.loggers.error(error, 'app -> controller -> devices -> getDeviceLocationByQuery -> error');

      if (error instanceof HttpException) {
        return respond(res, {
          status: false,
          message: error.message,
          statusCode: error.getStatus(),
          data: null,
        });
      }

      return handleServerError(res, null);
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all user devices' })
  @ApiResponse({ status: 200, description: 'Devices retrieved successfully' })
  async getUserDevices(
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Fetching devices for user: ${req.user._id}`, 'getUserDevices');

      const result = await this.devicesService.getUserDevices(req.user._id.toString());

      this.loggers.info(`Retrieved ${result.devices.length} devices for user: ${req.user._id}`);

      return respond(res, {
        status: true,
        message: 'Devices retrieved successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'getUserDevices');
      this.loggers.error(error, 'app -> controller -> devices -> getUserDevices -> error');

      if (error instanceof HttpException) {
        return respond(res, {
          status: false,
          message: error.message,
          statusCode: error.getStatus(),
          data: null,
        });
      }

      return handleServerError(res, null);
    }
  }

  @Get(':deviceId/location')
  @ApiOperation({ summary: 'Get device location' })
  @ApiParam({ name: 'deviceId', description: 'Unique device identifier' })
  @ApiResponse({ status: 200, description: 'Location retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Device not found or no location data' })
  @ApiResponse({ status: 403, description: 'Device does not belong to this user' })
  async getDeviceLocation(
    @Param('deviceId') deviceId: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Fetching location for device: ${deviceId}`, 'getDeviceLocation');

      const result = await this.devicesService.getDeviceLocation(req.user._id.toString(), deviceId);

      this.loggers.info(`Location retrieved for device: ${deviceId}`);

      return respond(res, {
        status: true,
        message: 'Location retrieved successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'getDeviceLocation');
      this.loggers.error(error, 'app -> controller -> devices -> getDeviceLocation -> error');

      if (error instanceof HttpException) {
        return respond(res, {
          status: false,
          message: error.message,
          statusCode: error.getStatus(),
          data: null,
        });
      }

      return handleServerError(res, null);
    }
  }

  @Delete(':deviceId')
  @ApiOperation({ summary: 'Remove device' })
  @ApiParam({ name: 'deviceId', description: 'Unique device identifier' })
  @ApiResponse({ status: 200, description: 'Device removed successfully' })
  @ApiResponse({ status: 404, description: 'Device not found' })
  @ApiResponse({ status: 403, description: 'Device does not belong to this user' })
  async removeDevice(
    @Param('deviceId') deviceId: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Removing device: ${deviceId}`, 'removeDevice');

      const result = await this.devicesService.removeDevice(req.user._id.toString(), deviceId);

      this.loggers.info(`Device removed successfully: ${deviceId}`);

      return respond(res, {
        status: true,
        message: 'Device removed successfully',
        statusCode: HttpStatus.OK,
        data: result,
      });
    } catch (error) {
      this.logger.error(error, 'removeDevice');
      this.loggers.error(error, 'app -> controller -> devices -> removeDevice -> error');

      if (error instanceof HttpException) {
        return respond(res, {
          status: false,
          message: error.message,
          statusCode: error.getStatus(),
          data: null,
        });
      }

      return handleServerError(res, null);
    }
  }
}
