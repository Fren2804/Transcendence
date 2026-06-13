import { Module } from '@nestjs/common';
import { HistorialSongsService } from './services/historialSongs.service';
import { HistorialSongsController } from './historialSongs.controller';
import { PrismaService } from '../core/database/prisma/prisma.service';
import { StorageModule } from 'src/core/storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [HistorialSongsController],
  providers: [HistorialSongsService, PrismaService],
})
export class HistorialSongsModule {}