import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private readonly s3: S3Client;
  private readonly bucket: string;
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly config: ConfigService) {
    const accountId = this.config.getOrThrow<string>('R2_ACCOUNT_ID');
    this.bucket = this.config.getOrThrow<string>('R2_BUCKET_NAME');
    this.s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: this.config.getOrThrow<string>('R2_ACCESS_KEY_ID'),
        secretAccessKey: this.config.getOrThrow<string>('R2_SECRET_ACCESS_KEY'),
      },
    });
  }

  /**
   * Upload a buffer (file bytes) to a given key in the bucket.
   * contentType is the MIME type e.g. "image/jpeg", "audio/mpeg"
   */
  async uploadObject(
    buffer: Buffer,
    key: string,
    contentType: string,
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });

    try {
      await this.s3.send(command);
      this.logger.log(`Uploaded object: ${key}`);
    } catch (error) {
      this.logger.error(`Failed to upload object: ${key}`, error);
      throw error; // caller handles this and throws AppException
    }
  }

  /**
   * Delete an object by key.
   * Does NOT throw if the key does not exist — deletion is best-effort.
   */
  async deleteObject(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    try {
      await this.s3.send(command);
      this.logger.log(`Deleted object: ${key}`);
    } catch (error) {
      // Log but don't throw — a missing old avatar should not break the update
      this.logger.warn(`Could not delete object: ${key}`, error);
    }
  }

  /**
   * Generate a short-lived signed URL for a private object.
   * ttlSec: how many seconds the URL stays valid (e.g. 900 = 15 min)
   */
  async getSignedReadUrl(key: string, ttlSec: number): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    // getSignedUrl computes the HMAC signature using your secret key
    // and encodes expiry directly into the URL query string
    const url = await getSignedUrl(this.s3, command, { expiresIn: ttlSec });
    this.logger.log(`Signed URL issued for: ${key}, TTL: ${ttlSec}s`);
    return url;
  }
}
