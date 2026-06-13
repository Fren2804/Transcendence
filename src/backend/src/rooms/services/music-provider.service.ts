import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class MusicProviderService {
  private readonly logger = new Logger(MusicProviderService.name);
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly defaultTtlSec: number;

  constructor(private readonly config: ConfigService) {
    const accountId = this.config.getOrThrow<string>('R2_ACCOUNT_ID');

    this.bucket = this.config.getOrThrow<string>('R2_BUCKET_NAME');
    this.defaultTtlSec = this.config.get<number>('MEDIA_SIGN_TTL_SEC') ?? 900;

    this.s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: this.config.getOrThrow<string>('R2_ACCESS_KEY_ID'),
        secretAccessKey: this.config.getOrThrow<string>('R2_SECRET_ACCESS_KEY'),
      },
    });
  }

  async generateSignedSongUrl(songKey: string, ttlSec = this.defaultTtlSec): Promise<string | null> {
    return this.generateSignedObjectUrl(songKey, ttlSec);
  }

  async generateSignedCoverUrl(coverKey: string, ttlSec = this.defaultTtlSec): Promise<string | null> {
    return this.generateSignedObjectUrl(coverKey, ttlSec);
  }

  private async generateSignedObjectUrl(objectKey: string, ttlSec: number): Promise<string | null> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: objectKey,
      });

      return await getSignedUrl(this.s3, command, { expiresIn: ttlSec });
    } catch {
      this.logger.warn(`Failed to generate signed URL for key: ${objectKey}`);
      return null;
    }
  }
}