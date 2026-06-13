import { Module } from '@nestjs/common';
import { PresenceService } from './onlineUsers.service';
import { PresenceGateway } from './onlineUsers.gateway';
import { PresenceController } from './onlineUsers.controller';

@Module({
  providers: [PresenceService, PresenceGateway],
  controllers: [PresenceController],
  exports: [PresenceService],
})
export class PresenceModule {}