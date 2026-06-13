import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { MusicGenresController } from "./musicGenres.controller";
import { MusicGenresService } from "./services/musicGenres.service";

@Module({
	imports: [DatabaseModule],
	controllers: [MusicGenresController],
	providers: [MusicGenresService]
})

export class MusicGenresModule {}