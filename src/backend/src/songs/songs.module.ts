import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { StorageModule } from "src/core/storage/storage.module";
import { SongsController } from "./songs.controller";
import { SongsService } from "./services/songs.service";

@Module({
	imports: [DatabaseModule, StorageModule],
	controllers: [SongsController],
	providers: [SongsService],
	exports: [SongsService],
})

export class SongsModule {}