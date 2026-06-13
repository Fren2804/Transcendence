import { INestApplicationContext, Logger } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import type { Server, ServerOptions } from 'socket.io';
import { createClient, type RedisClientType } from 'redis';

export class RedisIoAdapter extends IoAdapter {
  private readonly logger = new Logger(RedisIoAdapter.name);
  private adapterFactory: Parameters<Server['adapter']>[0] | null = null;
  private pubClient: RedisClientType | null = null;
  private subClient: RedisClientType | null = null;

  constructor(app: INestApplicationContext) {
    super(app);
  }

  async connectToRedis(): Promise<void> {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    this.pubClient = createClient({ url: redisUrl });
    this.subClient = this.pubClient.duplicate();

    this.pubClient.on('error', (error: unknown) => {
      this.logger.error('Socket pub Redis client error', error as Error);
    });

    this.subClient.on('error', (error: unknown) => {
      this.logger.error('Socket sub Redis client error', error as Error);
    });

    try {
      const adapterModule = await import('@socket.io/redis-adapter');
      await Promise.all([this.pubClient.connect(), this.subClient.connect()]);
      this.adapterFactory = adapterModule.createAdapter(
        this.pubClient,
        this.subClient,
      );
      this.logger.log(`RedisIoAdapter connected on ${redisUrl}`);
    } catch (error) {
      this.adapterFactory = null;
      await this.closeConnections();
      this.logger.warn(
        'Redis Socket.io adapter is unavailable. Falling back to in-memory adapter. Install @socket.io/redis-adapter to enable horizontal scaling.',
      );
      this.logger.debug(String(error));
    }
  }

  createIOServer(port: number, options?: ServerOptions): Server {
    const server = super.createIOServer(port, options) as Server;

    if (this.adapterFactory) {
      server.adapter(this.adapterFactory);
    }

    return server;
  }

  async closeConnections(): Promise<void> {
    const close = async (client: RedisClientType | null) => {
      if (client?.isOpen) {
        await client.quit();
      }
    };

    await Promise.all([close(this.pubClient), close(this.subClient)]);
  }
}