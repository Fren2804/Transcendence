import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prisma: PrismaClient;

  constructor() {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    const adapter = new PrismaPg(pool);

    this.prisma = new PrismaClient({
      adapter,
      log: ['query', 'info', 'warn', 'error'],
    });
  }

  async onModuleInit() {
    await this.prisma.$connect();
    //console.log('✅ Prisma connected to database');
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
    //console.log('❌ Prisma disconnected from database');
  }

  get client() {
    return this.prisma;
  }

  get artist() {
    return this.prisma.artist;
  }

  get channel() {
    return this.prisma.channel;
  }

  get friendship() {
    return this.prisma.friendship;
  }

  get historial() {
    return this.prisma.historial;
  }

  get historialSong() {
    return this.prisma.historialSong;
  }

  get invitation() {
    return this.prisma.invitation;
  }

  get apiKey() {
    return this.prisma.apiKey;
  }

  get musicGenre() {
    return this.prisma.musicGenre;
  }

  get playlist() {
    return this.prisma.playlist;
  }

  get playlistSong() {
    return this.prisma.playlistSong;
  }

  get rolesUserChannel() {
    return this.prisma.rolesUserChannel;
  }

  get song()
  {
    return this.prisma.song;
  }

  get tagsChannel() {
    return this.prisma.tagsChannel;
  }

  get typesInvitation() {
    return this.prisma.typesInvitation;
  }

  get userChannel() {
    return this.prisma.userChannel;
  }

  get user() {
    return this.prisma.user;
  }

  get settings() {
    return this.prisma.settings;
  }

  get oAuthAccount() {
    return this.prisma.oAuthAccount;
  }

  get deleteRequest() {
    return this.prisma.deleteRequest;
  }

}
