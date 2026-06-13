import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { PresenceService } from './onlineUsers.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('presence')
export class PresenceController {
	constructor(private readonly presenceService: PresenceService) {}

	@Get('online')
	findOnlineUsers() {
		return this.presenceService.getOnlineUsers();
	}

	@Get(':userId')
	isOnline(@Param('userId') userId: string) {
		return {
			online: this.presenceService.isOnline(userId),
		};
	}
}