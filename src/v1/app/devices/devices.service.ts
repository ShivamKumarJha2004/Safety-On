import { Injectable, Logger, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Device, DeviceDocument } from 'src/schemas/device.schema';
import { DeviceLocation, DeviceLocationDocument } from 'src/schemas/device-location.schema';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { WinstonLoggerService } from 'src/logger/winston-logger.service';
import * as StatusCode from 'src/helpers/response.statuscode.json';
import { DeviceTypeEnum } from 'src/common/enums';

export interface DeviceResponse {
  deviceId: string;
  deviceName: string;
  deviceType: DeviceTypeEnum;
  lastUpdated: Date;
}

export interface DeviceLocationResponse {
  latitude: number;
  longitude: number;
  lastUpdated: Date;
  accuracy?: number;
}

@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);

  constructor(
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(DeviceLocation.name) private readonly deviceLocationModel: Model<DeviceLocationDocument>,
    private readonly loggers: WinstonLoggerService,
  ) {}

  async updateLocation(userId: string, updateLocationDto: UpdateLocationDto): Promise<{ location: DeviceLocationResponse }> {
    try {
      this.logger.log(`Updating location for device: ${updateLocationDto.deviceId}`);

      // Find device and verify ownership
      const device = await this.deviceModel.findOne({ 
        deviceId: updateLocationDto.deviceId 
      });

      if (!device) {
        throw new NotFoundException('Device not found');
      }

      if (device.userId.toString() !== userId) {
        throw new ForbiddenException('Device does not belong to this user');
      }

      // Update device last seen
      device.lastSeen = new Date();
      await device.save();

      // Update or create location record
      const existingLocation = await this.deviceLocationModel.findOne({ 
        deviceId: device._id 
      }).sort({ createdAt: -1 });

      if (existingLocation) {
        // Update existing location
        existingLocation.latitude = updateLocationDto.latitude;
        existingLocation.longitude = updateLocationDto.longitude;
        existingLocation.locationTimestamp = new Date();
        if (updateLocationDto.accuracy) {
          existingLocation.accuracy = updateLocationDto.accuracy;
        }
        await existingLocation.save();
      } else {
        // Create new location record
        await this.deviceLocationModel.create({
          deviceId: device._id,
          latitude: updateLocationDto.latitude,
          longitude: updateLocationDto.longitude,
          accuracy: updateLocationDto.accuracy,
          locationTimestamp: new Date(),
        });
      }

      const locationResponse = this.transformLocationToResponse({
        latitude: updateLocationDto.latitude,
        longitude: updateLocationDto.longitude,
        accuracy: updateLocationDto.accuracy,
        lastUpdated: device.lastSeen,
      });

      this.loggers.info(`Location updated for device: ${updateLocationDto.deviceId}`);

      return { location: locationResponse };
    } catch (error) {
      this.logger.error(error, 'updateLocation');
      this.loggers.error(error, 'app -> service -> devices -> updateLocation -> error');
      throw error;
    }
  }

  async getUserDevices(userId: string): Promise<{ devices: DeviceResponse[] }> {
    try {
      this.logger.log(`Fetching devices for user: ${userId}`);

      const devices = await this.deviceModel.find({ 
        userId: new Types.ObjectId(userId),
        isActive: true 
      }).sort({ lastSeen: -1 });

      const deviceResponses = devices.map(device => this.transformDeviceToResponse(device));

      this.loggers.info(`Found ${devices.length} devices for user: ${userId}`);

      return { devices: deviceResponses };
    } catch (error) {
      this.logger.error(error, 'getUserDevices');
      this.loggers.error(error, 'app -> service -> devices -> getUserDevices -> error');
      throw error;
    }
  }

  async getDeviceLocation(userId: string, deviceId: string): Promise<{ location: DeviceLocationResponse }> {
    try {
      this.logger.log(`Fetching location for device: ${deviceId}`);

      // Find device and verify ownership
      const device = await this.deviceModel.findOne({ 
        deviceId: deviceId 
      });

      if (!device) {
        throw new NotFoundException('Device not found');
      }

      if (device.userId.toString() !== userId) {
        throw new ForbiddenException('Device does not belong to this user');
      }

      // Get latest location
      const location = await this.deviceLocationModel.findOne({ 
        deviceId: device._id 
      }).sort({ createdAt: -1 });

      if (!location) {
        throw new NotFoundException('No location data found for this device');
      }

      const locationResponse = this.transformLocationToResponse({
        latitude: location.latitude,
        longitude: location.longitude,
        lastUpdated: location.locationTimestamp,
        accuracy: location.accuracy,
      });

      this.loggers.info(`Location retrieved for device: ${deviceId}`);

      return { location: locationResponse };
    } catch (error) {
      this.logger.error(error, 'getDeviceLocation');
      this.loggers.error(error, 'app -> service -> devices -> getDeviceLocation -> error');
      throw error;
    }
  }

  async removeDevice(userId: string, deviceId: string): Promise<{ success: boolean }> {
    try {
      this.logger.log(`Removing device: ${deviceId}`);

      const device = await this.deviceModel.findOne({ 
        deviceId: deviceId 
      });

      if (!device) {
        throw new NotFoundException('Device not found');
      }

      if (device.userId.toString() !== userId) {
        throw new ForbiddenException('Device does not belong to this user');
      }

      // Deactivate device
      device.isActive = false;
      await device.save();

      this.loggers.info(`Device removed: ${deviceId}`);

      return { success: true };
    } catch (error) {
      this.logger.error(error, 'removeDevice');
      this.loggers.error(error, 'app -> service -> devices -> removeDevice -> error');
      throw error;
    }
  }

  private transformDeviceToResponse(device: DeviceDocument): DeviceResponse {
    return {
      deviceId: device.deviceId,
      deviceName: device.deviceName,
      deviceType: device.deviceType,
      lastUpdated: device.lastSeen,
    };
  }

  private transformLocationToResponse(locationData: {
    latitude: number;
    longitude: number;
    lastUpdated: Date;
    accuracy?: number;
  }): DeviceLocationResponse {
    return {
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      lastUpdated: locationData.lastUpdated,
      accuracy: locationData.accuracy,
    };
  }
}
