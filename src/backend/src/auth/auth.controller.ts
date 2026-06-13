import { Body, Controller, Post, Get, UseGuards, Req, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';

// Services
import { SignupService } from './services/signup.service';
import { LoginService } from './services/login.service';
import { OAuthService } from './services/oauth.service';

// DTOs
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

// Guards
import { OAuth42AuthGuard } from './strategies/oauth-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly signupService: SignupService,
    private readonly loginService: LoginService,
    private readonly oauthService: OAuthService,
  ) {}

  /**
   * Register a new user account and return a JWT token.
   */
  @Post('signup')
  async signup(@Body() body: SignupDto) {
    return await this.signupService.signup(body);
  }

  /**
   * Authenticate an existing user and return a JWT token.
   */
  @Post('login')
  async login(@Body() body: LoginDto) {
    return await this.loginService.login(body);
  }

  /**
   * Initiate OAuth login with 42 API
   */
  @Get('42')
  @UseGuards(OAuth42AuthGuard)
  async oauth42() {
    // Guard redirects to 42 OAuth login
  }

  /**
   * Handle OAuth callback from 42 API
   * Sets an HttpOnly JWT cookie and redirects to the frontend.
   */
  @Get('42/callback')
  @UseGuards(OAuth42AuthGuard)
  async oauth42Callback(@Req() req: Request, @Res() res: Response) {
    try {
      // Request user is populated by OAuth42AuthGuard
      const profile = req.user as any;

      // Find or create user via OAuth
      const user = await this.oauthService.findOrCreateOAuthUser(profile);

      // Generate JWT token
      const { access_token } = this.oauthService.generateJwtToken(user);

      res.cookie('auth_token', access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,
      });

      // Redirect to frontend home/dashboard with success indicator
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      return res.redirect(
        `${frontendUrl}/auth#oauth_token=${encodeURIComponent(access_token)}&oauth_success=true`,
      );
    } catch (error) {
      console.error('OAuth callback error:', error);
      throw error;
    }
  }
}
