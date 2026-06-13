import {
	WebSocketGateway,
	WebSocketServer,
	OnGatewayConnection,
	OnGatewayDisconnect,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { PresenceService } from './onlineUsers.service';

@WebSocketGateway({
	cors: {
		origin: '*',
	},
})
export class PresenceGateway
	implements OnGatewayConnection, OnGatewayDisconnect
{
	@WebSocketServer()
	server!: Server;

	constructor(private readonly presenceService: PresenceService) {}

	handleConnection(client: Socket) {
		const userId = client.handshake.auth.userId;

		if (!userId) {
			client.disconnect();
			return;
		}

		this.presenceService.setOnline(userId, client.id);

		//console.log(`USER CONNECTED: ${userId}`);
	}

	handleDisconnect(client: Socket) {
		const userId = client.handshake.auth.userId;

		if (!userId) return;

		this.presenceService.setOffline(userId);

		//console.log(`USER DISCONNECTED: ${userId}`);
	}
}