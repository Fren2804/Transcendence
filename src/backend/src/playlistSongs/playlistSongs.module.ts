import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { StorageModule } from 'src/core/storage/storage.module';
import { PlaylistSongsController } from './playlistSongs.controller';
import { PlaylistSongsService } from './services/playlistSongs.service';

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [PlaylistSongsController],
  providers: [PlaylistSongsService],
})
export class PlaylistSongsModule {}