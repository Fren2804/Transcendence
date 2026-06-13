import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { HeaderAPIKeyStrategy } from 'passport-headerapikey';
import { ApiKeysService } from 'src/api-keys/api-keys.service';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(
  HeaderAPIKeyStrategy,
  'api-key',
) {
  constructor(private readonly apiKeysService: ApiKeysService) {
    super({ header: 'X-API-Key', prefix: '' }, false);
  }

  async validate(
    apiKey: string,
    done: (
      error: Error | null,
      user?: { userId: string; email: string } | false,
    ) => void,
  ) {
    try {
      const user = await this.apiKeysService.findUserByApiKey(apiKey);
      if (!user) {
        return done(new UnauthorizedException('Invalid API Key'), false);
      }

      return done(null, { userId: user.id, email: user.email });
    } catch {
      return done(
        new InternalServerErrorException('Internal server error'),
        false,
      );
    }
  }
}