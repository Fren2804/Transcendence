import { Module } from '@nestjs/common';
import { DatabaseModule } from "src/core/database/database.module";
import { InvitationsService } from './services/invitations.service';
import { InvitationsController } from './invitations.controller';
import { StorageModule } from 'src/core/storage/storage.module';

@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [InvitationsController],
  providers: [InvitationsService]
})
export class InvitationsModule {}