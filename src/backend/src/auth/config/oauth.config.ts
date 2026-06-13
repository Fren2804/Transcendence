import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OAuthConfigService {
  constructor(private configService: ConfigService) {}

  get42Config() {
    const clientId = this.configService.get<string>('OAUTH_42_CLIENT_ID');
    const clientSecret = this.configService.get<string>(
      'OAUTH_42_CLIENT_SECRET',
    );
    const callbackUrl = this.configService.get<string>(
      'OAUTH_42_CALLBACK_URL',
    );

    if (!clientId || !clientSecret || !callbackUrl) {
      throw new Error(
        'OAuth 42 configuration is missing. Please set OAUTH_42_CLIENT_ID, OAUTH_42_CLIENT_SECRET, and OAUTH_42_CALLBACK_URL in environment variables.',
      );
    }

    return {
      clientID: clientId,
      clientSecret: clientSecret,
      callbackURL: callbackUrl,
      authorizationURL: 'https://api.intra.42.fr/oauth/authorize',
      tokenURL: 'https://api.intra.42.fr/oauth/token',
      userProfileURL: 'https://api.intra.42.fr/v2/me',
      scope: ['public'],
      state: true,
    };
  }
}
