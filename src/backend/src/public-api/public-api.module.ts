import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from 'src/auth/auth.module';
import { DatabaseModule } from 'src/core/database/database.module';
import { SongsModule } from 'src/songs/songs.module';
import { PublicSongsController } from './public-songs/public-songs.controller';
import { PublicCatalogController } from './public-catalog/public-catalog.controller';

@Module({
  imports: [
    SongsModule,
    AuthModule,
    DatabaseModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
  ],
  controllers: [PublicSongsController, PublicCatalogController],
})
export class PublicApiModule {}