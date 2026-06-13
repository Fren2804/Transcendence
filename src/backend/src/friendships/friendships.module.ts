import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { PrismaService } from "src/core/database/prisma/prisma.service";
import { FriendshipsController } from "./friendships.controller";
import { FriendshipsService } from "./services/friendships.service";
import { StorageModule } from 'src/core/storage/storage.module';

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [FriendshipsController],
  providers: [FriendshipsService, PrismaService],
})
export class FriendshipsModule {}