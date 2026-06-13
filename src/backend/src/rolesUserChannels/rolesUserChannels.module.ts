import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { RolesUserChannelsController } from "./rolesUserChannels.controller";
import { RolesUserChannelsService } from "./services/rolesUserChannels.service";

@Module({
	imports: [DatabaseModule],
	controllers: [RolesUserChannelsController],
	providers: [RolesUserChannelsService]
})

export class RolesUserChannelsModule {}