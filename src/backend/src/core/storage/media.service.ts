import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { StorageService } from './storage.service';

type MediaPrefix = 'profiles' | 'tracks' | 'covers';

const DEFAULT_PROFILE_KEY = 'profiles/default.jpg';

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/flac': 'flac',
  'audio/x-flac': 'flac',
  'audio/aac': 'aac',
  'audio/x-aac': 'aac',
};

type SongMedia = { songKey?: string | null; coverKey?: string | null };
type CoverMedia = { coverKey?: string | null };

@Injectable()
export class MediaService {
  private readonly signTtlSec: number;
  private readonly maxImgBytes: number;

  constructor(
    private readonly storage: StorageService,
    private readonly config: ConfigService,
  ) {
    const ttl = this.config.get<number>('MEDIA_SIGN_TTL_SEC');
    this.signTtlSec = Number.isFinite(ttl) && ttl ? ttl : 900;

    const maxImgMb = this.config.get<number>('MAX_IMG_MB');
    this.maxImgBytes =
      (Number.isFinite(maxImgMb) && maxImgMb ? maxImgMb : 5) * 1024 * 1024;
  }

  getMaxImageBytes(): number {
    return this.maxImgBytes;
  }

  getDefaultProfileKey(): string {
    return DEFAULT_PROFILE_KEY;
  }

  buildObjectKey(prefix: MediaPrefix, mimeType: string): string {
    const ext = EXTENSION_BY_MIME[mimeType] ?? 'bin';
    return `${prefix}/${randomUUID()}.${ext}`;
  }

  async uploadFromFile(
    file: Express.Multer.File,
    prefix: MediaPrefix,
  ): Promise<string> {
    const key = this.buildObjectKey(prefix, file.mimetype);
    await this.storage.uploadObject(file.buffer, key, file.mimetype);
    return key;
  }

  async uploadFromBuffer(
    buffer: Buffer,
    mimeType: string,
    prefix: MediaPrefix,
  ): Promise<string> {
    const key = this.buildObjectKey(prefix, mimeType);
    await this.storage.uploadObject(buffer, key, mimeType);
    return key;
  }

  async deleteIfExists(key?: string | null): Promise<void> {
    if (!key || key.trim() === '' || key === DEFAULT_PROFILE_KEY) {
      return;
    }
    await this.storage.deleteObject(key);
  }

  async getSignedReadUrl(key: string): Promise<string> {
    return this.storage.getSignedReadUrl(key, this.signTtlSec);
  }

  async resolveAvatarUrl(avatarKey?: string | null): Promise<string> {
    const key =
      avatarKey && avatarKey.trim() !== '' ? avatarKey : DEFAULT_PROFILE_KEY;
    return this.getSignedReadUrl(key);
  }

  async resolveSongUrl(songKey?: string | null): Promise<string | null> {
    if (!songKey || songKey.trim() === '') {
      return null;
    }
    return this.getSignedReadUrl(songKey);
  }

  async resolveCoverUrl(coverKey?: string | null): Promise<string | null> {
    if (!coverKey || coverKey.trim() === '') {
      return null;
    }
    return this.getSignedReadUrl(coverKey);
  }

  async withSongUrls<T extends SongMedia>(
    item: T,
  ): Promise<T & { songUrl: string | null; coverUrl: string | null }> {
    const [songUrl, coverUrl] = await Promise.all([
      this.resolveSongUrl(item.songKey),
      this.resolveCoverUrl(item.coverKey),
    ]);
    return { ...item, songUrl, coverUrl };
  }

  async withSongUrlsList<T extends SongMedia>(
    items: T[],
  ): Promise<Array<T & { songUrl: string | null; coverUrl: string | null }>> {
    return Promise.all(items.map((item) => this.withSongUrls(item)));
  }

  async withCoverUrl<T extends CoverMedia>(
    item: T,
  ): Promise<T & { coverUrl: string | null }> {
    const coverUrl = await this.resolveCoverUrl(item.coverKey);
    return { ...item, coverUrl };
  }

  async withCoverUrls<T extends CoverMedia>(
    items: T[],
  ): Promise<Array<T & { coverUrl: string | null }>> {
    return Promise.all(items.map((item) => this.withCoverUrl(item)));
  }
}
