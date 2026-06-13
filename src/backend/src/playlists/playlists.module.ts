import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { StorageModule } from "src/core/storage/storage.module";
import { PlaylistsController } from "./playlists.controller";
import { PlaylistsService } from "./services/playlists.service";

@Module({
	imports: [DatabaseModule, StorageModule],
	controllers: [PlaylistsController],
	providers: [PlaylistsService]
})

export class PlaylistsModule {}