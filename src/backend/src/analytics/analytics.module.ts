import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { AnalyticsController } from './analytics.controller';
import { StatsService } from './services/stats.service';
import { StorageModule } from 'src/core/storage/storage.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [DatabaseModule, StorageModule, MailModule],
  controllers: [AnalyticsController],
  providers: [StatsService],
})
export class AnalyticsModule {}