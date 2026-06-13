import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { HistorialsController } from './historials.controller';
import { HistorialsService } from './services/historials.service';

@Module({
  imports: [DatabaseModule],
  controllers: [HistorialsController],
  providers: [HistorialsService],
})
export class HistorialsModule {}