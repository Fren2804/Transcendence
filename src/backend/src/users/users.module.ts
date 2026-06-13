import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/core/database/database.module';
import { StorageModule } from 'src/core/storage/storage.module';
import { UsersController } from './users.controller';
import { UsersService } from './services/users.service';
import { UserMeController } from './user-me.controller';
import { AvatarUploadPipe } from 'src/common/pipes/avatar-upload.pipe';

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [UsersController, UserMeController],
  providers: [UsersService, AvatarUploadPipe],
})
export class UsersModule {}