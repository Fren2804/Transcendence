import { Injectable, Logger } from '@nestjs/common';
import { AppException, ErrorCode } from 'src/common/exceptions';
import { StorageService } from 'src/core/storage/storage.service';
import { ConfigService } from '@nestjs/config';

type UploadedImageFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

@Injectable()
export class RoomsStorageService {
  private readonly logger = new Logger(RoomsStorageService.name);

  constructor(
    private readonly storage: StorageService,
    private readonly config: ConfigService,
  ) {}

  async uploadRoomFrontImage(
    file: UploadedImageFile,
    roomTitle: string,
    ownerId: string,
  ): Promise<string> {
    const imageMeta = this.getImageMeta(file.mimetype);
    const timestamp = Date.now();
    const sourceName = this.extractFileStem(file.originalname) || roomTitle;
    const sanitizedTitle = this.sanitizeSegment(sourceName) || 'room';
    const key = `rooms/${ownerId}/${timestamp}-${sanitizedTitle}.${imageMeta.extension}`;

    await this.storage.uploadObject(file.buffer, key, imageMeta.contentType);
    return key;
  }

  async deleteRoomFrontImage(frontImageKey: string): Promise<void> {
    if (!this.isManagedRoomImageKey(frontImageKey)) {
      this.logger.debug(
        `Skipping room image deletion for unmanaged key: ${frontImageKey}`,
      );
      return;
    }

    await this.storage.deleteObject(frontImageKey);
  }

  async generateSignedFrontImageUrl(frontImageKey: string | null): Promise<string | null> {
    if (!frontImageKey) {
      return null;
    }

    if (!this.isManagedRoomImageKey(frontImageKey)) {
      return frontImageKey;
    }

    const ttl = this.config.getOrThrow<number>('MEDIA_SIGN_TTL_SEC');
    try {
      return await this.storage.getSignedReadUrl(frontImageKey, ttl);
    } catch {
      this.logger.warn(`Failed to sign room image URL for key: ${frontImageKey}`);
      return null;
    }
  }

  private getImageMeta(mimetype: string): {
    extension: string;
    contentType: string;
  } {
    switch (mimetype) {
      case 'image/jpeg':
      case 'image/jpg':
        return { extension: 'jpg', contentType: 'image/jpeg' };
      case 'image/png':
        return { extension: 'png', contentType: 'image/png' };
      case 'image/webp':
        return { extension: 'webp', contentType: 'image/webp' };
      case 'image/gif':
        return { extension: 'gif', contentType: 'image/gif' };
      default:
        throw new AppException(ErrorCode.INVALID_MEDIA_TYPE);
    }
  }

  private sanitizeSegment(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  private extractFileStem(originalname: string): string {
    const lastDotIndex = originalname.lastIndexOf('.');
    if (lastDotIndex <= 0) {
      return originalname;
    }

    return originalname.slice(0, lastDotIndex);
  }

  private isManagedRoomImageKey(key: string): boolean {
    return key.startsWith('rooms/');
  }
}
