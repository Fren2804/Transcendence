import { Injectable } from '@nestjs/common';

@Injectable()
export class PresenceService {
	private onlineUsers = new Map<string, string>();

	setOnline(userId: string, socketId: string) {
		this.onlineUsers.set(userId, socketId);
	}

	setOffline(userId: string) {
		this.onlineUsers.delete(userId);
	}

	getOnlineUsers() {
		return Array.from(this.onlineUsers.keys());
	}

	isOnline(userId: string) {
		return this.onlineUsers.has(userId);
	}
}