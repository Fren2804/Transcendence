import { Module } from "@nestjs/common";
import { DatabaseModule } from "src/core/database/database.module";
import { TypesInvitationsController } from "./typesInvitations.controller";
import { TypesInvitationsService } from "./services/typesInvitations.service";

@Module({
	imports: [DatabaseModule],
	controllers: [TypesInvitationsController],
	providers: [TypesInvitationsService]
})

export class TypesInvitationsModule {}