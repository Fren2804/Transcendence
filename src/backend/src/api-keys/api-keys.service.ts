import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from 'src/core/database/prisma/prisma.service';
import { ApiKeyResponseDto, CreatedApiKeyDto, RevokedApiKeyDto } from './dto/api-key-response.dto';

@Injectable()
export class ApiKeysService {
  private readonly logger = new Logger(ApiKeysService.name);

  constructor(private readonly prisma: PrismaService) {}

  private async generateApiKey(): Promise<[string, string, string]> {
    const apiKey = randomBytes(32).toString('hex');
    const prefix = apiKey.slice(0, 8);
    const hashedApiKey = await bcrypt.hash(apiKey, 10);
    return [apiKey, hashedApiKey, prefix];
  }

  async validateApiKey(
    providedApiKey: string,
    storedHash: string,
  ): Promise<boolean> {
    return bcrypt.compare(providedApiKey, storedHash);
  }

  async create(userId: string, name?: string): Promise<CreatedApiKeyDto> {
    const [apiKey, hashedApiKey, prefix] = await this.generateApiKey();

    const createdKey = await this.prisma.client.apiKey.create({
      data: {
        userId,
        name: name?.trim() || 'Unnamed Key',
        hashedKey: hashedApiKey,
        prefix,
      },
      select: {
        id: true,
        name: true,
        prefix: true,
        createdAt: true,
        lastUsedAt: true,
      },
    });

    return {
      ...createdKey,
      key: apiKey,
    };
  }

  async findByUserId(userId: string): Promise<ApiKeyResponseDto[]> {
    return this.prisma.client.apiKey.findMany({
      where: {
        userId,
        revokedAt: null,
      },
      select: {
        id: true,
        name: true,
        prefix: true,
        createdAt: true,
        lastUsedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async revoke(keyId: string, userId: string): Promise<RevokedApiKeyDto> {
    const key = await this.prisma.client.apiKey.findUnique({
      where: { id: keyId },
    });

    if (!key || key.userId !== userId) {
      throw new NotFoundException('API Key not found');
    }

    return this.prisma.client.apiKey.update({
      where: { id: keyId },
      data: { revokedAt: new Date() },
      select: {
        id: true,
        name: true,
        prefix: true,
        revokedAt: true,
      },
    });
  }

  async findUserByApiKey(apiKey: string) {
    if (!apiKey || apiKey.length < 8) {
      return null;
    }

    const prefix = apiKey.slice(0, 8);
    const key = await this.prisma.client.apiKey.findUnique({
      where: { prefix },
      select: {
        id: true,
        hashedKey: true,
        revokedAt: true,
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    if (!key || key.revokedAt) {
      return null;
    }

    const isValid = await this.validateApiKey(apiKey, key.hashedKey);
    if (!isValid) {
      return null;
    }

    void this.prisma.client.apiKey
      .update({
        where: { id: key.id },
        data: { lastUsedAt: new Date() },
      })
      .catch((error: unknown) => {
        this.logger.warn(
          `Failed to update lastUsedAt for API key ${key.id}: ${String(error)}`,
        );
      });

    return key.user;
  }
}