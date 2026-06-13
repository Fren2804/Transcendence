import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { OAuthConfigService } from '../config/oauth.config';
import axios from 'axios';

@Injectable()
export class OAuth42Strategy extends PassportStrategy(Strategy, 'oauth2-42') {
  constructor(private oauthConfigService: OAuthConfigService) {
    const config = oauthConfigService.get42Config();

    super({
      authorizationURL: config.authorizationURL,
      tokenURL: config.tokenURL,
      clientID: config.clientID,
      clientSecret: config.clientSecret,
      callbackURL: config.callbackURL,
      scope: config.scope,
      state: config.state,
    });
  }

  tokenParams() {
    const config = this.oauthConfigService.get42Config();

    return {
      grant_type: 'authorization_code',
      client_id: config.clientID,
      client_secret: config.clientSecret,
    };
  }

  async userProfile(
    accessToken: string,
    done: (err: any, user?: any) => void,
  ) {
    try {
      const config = this.oauthConfigService.get42Config();
      const response = await axios.get(config.userProfileURL, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const user = {
        id: response.data.id,
        login: response.data.login,
        email: response.data.email,
        firstName: response.data.first_name,
        lastName: response.data.last_name,
        image: {
          medium: response.data.image?.versions?.medium ?? null,
          link: response.data.image?.link ?? null,
        },
      };

      done(null, user);
    } catch (error) {
      done(error);
    }
  }

  validate(accessToken: string, _refreshToken: string, profile: any) {
    return {
      id: profile.id,
      login: profile.login,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      image: profile.image,
      accessToken: accessToken,
    };
  }
}
