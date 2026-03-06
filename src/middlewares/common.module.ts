// common.module.ts
import { Module } from '@nestjs/common';
import { CommonService } from '../v1/services/common.service';
import { SocketAuthMiddleware } from './socket.jwt';

@Module({
  providers: [CommonService, SocketAuthMiddleware],
  exports: [CommonService, SocketAuthMiddleware],
})
export class CommonModule {}
