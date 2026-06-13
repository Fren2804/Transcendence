import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CoreModule } from 'src/core/core.module';
import { RoomsController } from './rooms.controller';
import { ChannelGateway } from './rooms.gateway';
import { RoomsService } from './services/rooms.service';
import { RoomsStorageService } from './services/rooms-storage.service';
import { ChannelRedisService } from './services/channel-redis.service';
import { MusicProviderService } from './services/music-provider.service';
import { RoomsRedisRepository } from './repositories/rooms-redis.repository';
import { WsJwtAuthGuard } from './guards/ws-jwt-auth.guard';

@Module({
  imports: [
    CoreModule,
    JwtModule.registerAsync({
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [RoomsController],
  providers: [
    RoomsService,
    RoomsStorageService,
    ChannelRedisService,
    MusicProviderService,
    RoomsRedisRepository,
    ChannelGateway,
    WsJwtAuthGuard,
  ],
  exports: [RoomsService],
})
export class RoomsModule {}
