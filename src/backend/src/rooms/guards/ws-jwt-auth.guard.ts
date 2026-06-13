import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Socket } from 'socket.io';

interface SocketUser {
  userId: string;
  email: string;
}

@Injectable()
export class WsJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient<Socket>();
    await this.authenticateClient(client);
    return true;
  }

  async authenticateClient(client: Socket): Promise<SocketUser> {
    const token = this.extractToken(client);

    if (!token) {
      throw new UnauthorizedException('Missing JWT token in websocket handshake');
    }

    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new UnauthorizedException('JWT secret is not configured');
    }

    const payload = await this.jwtService.verifyAsync<{ sub: string; email: string }>(
      token,
      {
        secret,
      },
    );

    const user: SocketUser = {
      userId: payload.sub,
      email: payload.email,
    };

    client.data.user = user;
    return user;
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === 'string' && authToken.trim()) {
      return authToken.replace(/^Bearer\s+/i, '').trim();
    }

    const authHeader = client.handshake.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.trim()) {
      return authHeader.replace(/^Bearer\s+/i, '').trim();
    }

    return null;
  }
}
