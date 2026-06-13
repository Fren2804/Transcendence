import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import type { Request } from 'express';

const cookieExtractor = (req: Request | undefined) => {
  if (!req?.headers?.cookie) {
    return null;
  }

  const cookie = req.headers.cookie
    .split(';')
    .map(item => item.trim())
    .find(item => item.startsWith('auth_token='));

  if (!cookie) {
    return null;
  }

  return decodeURIComponent(cookie.slice('auth_token='.length));
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    const jwt_secret = configService.get<string>('JWT_SECRET');
    if (!jwt_secret) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        cookieExtractor,
      ]),
      ignoreExpiration: false,
      secretOrKey: jwt_secret,
    });
  }

  async validate(payload: any) {
    const userId = payload?.sub ?? payload?.userId ?? payload?.id;

    if (!userId) {
      throw new UnauthorizedException('Token payload does not contain a valid user id');
    }

    const isDeleted = await this.cacheManager.get(
      `deleted_user:${userId}`,
    );

    if (isDeleted) {
      throw new UnauthorizedException('User account has been deleted');
    }

    return { userId, email: payload.email };
  }
}
