import { Module } from '@nestjs/common';
import { DatabaseModule } from "src/core/database/database.module";
import { TagsChannelsController } from './tagsChannels.controller';
import { TagsChannelsService } from './services/tagsChannels.service';

@Module({
  imports: [DatabaseModule],
  controllers: [TagsChannelsController],
  providers: [TagsChannelsService]
})
export class TagsChannelsModule {}