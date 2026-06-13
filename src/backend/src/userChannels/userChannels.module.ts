import { Module } from '@nestjs/common';
import { DatabaseModule } from "src/core/database/database.module";
import { UserChannelsController } from './userChannels.controller';
import { UserChannelsService } from './services/userChannels.service';

@Module({
	imports: [DatabaseModule],
	controllers: [UserChannelsController],
	providers: [UserChannelsService]
})

export class UserChannelsModule {}