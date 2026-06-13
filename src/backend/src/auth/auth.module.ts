import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';

// JWT
import { JwtModule } from '@nestjs/jwt';
import { JwtConfigService } from './config/jwt.config';
import { OAuthConfigService } from './config/oauth.config';

// Services
import { SignupService } from './services/signup.service';
import { LoginService } from './services/login.service';
import { OAuthService } from './services/oauth.service';

// Strategies
import { JwtStrategy } from './strategies/jwt.strategy';
import { OAuth42Strategy } from './strategies/oauth-42.strategy';
import { ApiKeyStrategy } from './strategies/api-key.strategy';
import { CoreModule } from 'src/core/core.module';
import { ApiKeysModule } from 'src/api-keys/api-keys.module';

@Module({
  imports: [
    CoreModule,
    ApiKeysModule,
    PassportModule.register({ session: true }),
    JwtModule.registerAsync({ useClass: JwtConfigService}),
  ],

  controllers: [AuthController],
  providers: [
    SignupService,
    LoginService,
    OAuthService,
    JwtStrategy,
    OAuth42Strategy,
    JwtConfigService,
    OAuthConfigService,
    ApiKeyStrategy,
  ],
})
export class AuthModule {}
