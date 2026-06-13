import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { SettingsController } from "./settings.controller";
import { SettingsService } from "./services/settings.service";

@Module({
  imports: [DatabaseModule],
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}