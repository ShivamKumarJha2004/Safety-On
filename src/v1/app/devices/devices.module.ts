import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DevicesController } from './devices.controller';
import { AdminDevicesController } from './admin-devices.controller';
import { DevicesService } from './devices.service';
import { Device, DeviceSchema } from 'src/schemas/device.schema';
import { DeviceLocation, DeviceLocationSchema } from 'src/schemas/device-location.schema';
import { WinstonLoggerModule } from 'src/logger/winston-logger.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Device.name, schema: DeviceSchema },
      { name: DeviceLocation.name, schema: DeviceLocationSchema },
    ]),
    WinstonLoggerModule,
  ],
  controllers: [DevicesController, AdminDevicesController],
  providers: [DevicesService],
  exports: [DevicesService],
})
export class DevicesModule {}
