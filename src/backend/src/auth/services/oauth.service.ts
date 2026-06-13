import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/core/database/prisma/prisma.service';
import { MediaService } from 'src/core/storage/media.service';
import axios from 'axios';

@Injectable()
export class OAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly media: MediaService,
  ) {}

  private normalizeProfile(raw: any) {
    if (!raw) return null;
    const id = raw.id !== undefined && raw.id !== null ? String(raw.id).trim() : null;
    const email =
      raw.email !== undefined && raw.email !== null
        ? String(raw.email).trim().toLowerCase()
        : null;
    const login = raw.login !== undefined && raw.login !== null ? String(raw.login).trim() : null;

    return {
      id,
      email,
      login,
      firstName: raw.firstName ?? raw.first_name ?? null,
      lastName: raw.lastName ?? raw.last_name ?? null,
      image: raw.image ?? null,
      accessToken: raw.accessToken ?? raw.token ?? null,
      tokenType: raw.tokenType ?? raw.token_type ?? 'Bearer',
      scope: raw.scope ?? 'public',
    };
  }

  private getOAuthAvatarUrl(profile: any): string | null {
    return profile?.image?.versions?.medium ?? profile?.image?.link ?? null;
  }

  private async downloadRemoteImage(url: string): Promise<
    { buffer: Buffer; contentType: string } | null
  > {
    const response = await axios.get<ArrayBuffer>(url, {
      responseType: 'arraybuffer',
      timeout: 10000,
      validateStatus: (status) => status >= 200 && status < 300,
    });

    const contentType = String(response.headers['content-type'] ?? '').split(';')[0];
    if (!contentType.startsWith('image/')) return null;

    const buffer = Buffer.from(response.data);
    if (buffer.length > this.media.getMaxImageBytes()) return null;

    return { buffer, contentType };
  }

  private async syncOAuthAvatar(profile: any): Promise<string | null> {
    const avatarUrl = this.getOAuthAvatarUrl(profile);
    if (!avatarUrl) return null;

    try {
      const downloaded = await this.downloadRemoteImage(avatarUrl);
      if (!downloaded) return null;

      return await this.media.uploadFromBuffer(downloaded.buffer, downloaded.contentType, 'profiles');
    } catch (error) {
      console.warn('Failed to import 42 avatar, continuing without avatar sync:', error);
      return null;
    }
  }

  private async generateUniqueUsername(login?: string) {
    const base = (login && login.trim()) || 'user42';
    let candidate = base;

    for (let i = 0; i < 20; i++) {
      const existing = await this.prisma.user.findUnique({
        where: { username: candidate },
        select: { id: true },
      });

      if (!existing) return candidate;
      candidate = `${base}_${i + 1}`;
    }

    return `${base}_${Date.now()}`;
  }

  private async createOAuthUserAndLink(profile: any, avatarKey?: string | null) {
    const uniqueUsername = await this.generateUniqueUsername(profile.login);

    return this.prisma.client.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          email: profile.email,
          username: uniqueUsername,
          password: '',
          firstName: profile.firstName ?? null,
          lastName: profile.lastName ?? null,
          avatarKey: avatarKey ?? undefined,
          oauthAccounts: {
            create: {
              provider: '42',
              providerAccountId: String(profile.id),
              accessToken: profile.accessToken,
              scope: profile.scope || 'public',
              tokenType: profile.tokenType || 'Bearer',
            },
          },
        },
      });

      await prisma.playlist.create({
        data: {
          userId: user.id,
          title: user.username,
          fav: true,
          coverKey: '/src/assets/images/playlists/likedtrackslogo.png',
        },
      });

      await prisma.settings.create({
					data: {
						userId: user.id,
						theme: 'light',
						language: 'en',
						pushNotifications: false,
						emailNotifications: false,
					},
				});

				await prisma.historial.create({
					data: {
						id: user.id,
						userId: user.id,
					},
				});

      return user;
    });
  }

  private async updateUserFromOAuth(
    userId: string,
    profile: any,
    avatarKey?: string | null,
  ) {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new Error('User not found');
    }

    const data: Record<string, any> = {};

    if ((!existing.firstName || existing.firstName === '') && profile.firstName) {
      data.firstName = profile.firstName;
    }

    if ((!existing.lastName || existing.lastName === '') && profile.lastName) {
      data.lastName = profile.lastName;
    }

    if ((!existing.avatarKey || existing.avatarKey === '') && avatarKey) {
      data.avatarKey = avatarKey;
    }

    if (Object.keys(data).length === 0) {
      return existing;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async findOrCreateOAuthUser(rawProfile: any) {
    const profile = this.normalizeProfile(rawProfile);
    if (!profile || !profile.id) {
      throw new Error('Invalid OAuth profile: missing id');
    }

    const avatarKey = await this.syncOAuthAvatar(profile);

    try {
      // First check if OAuth account already exists
      const oauthAccount = await this.prisma.oAuthAccount.findUnique({
        where: {
          provider_providerAccountId: {
            provider: '42',
            providerAccountId: String(profile.id),
          },
        },
        include: { user: true },
      });

      if (oauthAccount) {
        // Update access token and metadata
        await this.prisma.oAuthAccount.update({
          where: {
            provider_providerAccountId: {
              provider: '42',
              providerAccountId: String(profile.id),
            },
          },
          data: {
            accessToken: profile.accessToken,
            tokenType: profile.tokenType || 'Bearer',
            scope: profile.scope || 'public',
          },
        });

        // Update user only for missing fields
        const previousUser = oauthAccount.user;
        const updatedUser = await this.updateUserFromOAuth(previousUser.id, profile, avatarKey);

        // Delete previous avatar only if it existed and we actually replaced it with the new one
        if (
          avatarKey &&
          previousUser.avatarKey &&
          previousUser.avatarKey !== avatarKey &&
          updatedUser.avatarKey === avatarKey
        ) {
          await this.media.deleteIfExists(previousUser.avatarKey);
        }

        return updatedUser;
      }

      // No OAuth account: check if a user with same normalized email exists
      if (profile.email) {
        const user = await this.prisma.user.findUnique({
          where: { email: profile.email },
        });

        if (user) {
          // Link OAuth account to existing user (upsert on provider+providerAccountId)
          const previousUser = user;
          await this.prisma.oAuthAccount.upsert({
            where: {
              provider_providerAccountId: {
                provider: '42',
                providerAccountId: String(profile.id),
              },
            },
            create: {
              provider: '42',
              providerAccountId: String(profile.id),
              userId: user.id,
              accessToken: profile.accessToken,
              scope: 'public',
              tokenType: 'Bearer',
            },
            update: {
              userId: user.id,
              accessToken: profile.accessToken,
              scope: profile.scope || 'public',
              tokenType: profile.tokenType || 'Bearer',
            },
          });

          const updatedUser = await this.updateUserFromOAuth(user.id, profile, avatarKey);

          if (
            avatarKey &&
            previousUser.avatarKey &&
            previousUser.avatarKey !== updatedUser.avatarKey &&
            updatedUser.avatarKey === avatarKey
          ) {
            await this.media.deleteIfExists(previousUser.avatarKey);
          }

          return updatedUser;
        }
      }

      // Finally, create a new user and link oauth account
      return await this.createOAuthUserAndLink(profile, avatarKey);
    } catch (error) {
      if (avatarKey) {
        await this.media.deleteIfExists(avatarKey);
      }
      throw error;
    }
  }

  generateJwtToken(user: any) {
    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload);
    return { access_token: token };
  }
}
