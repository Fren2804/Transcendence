import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from './config/config.module';
import { SwaggerModule } from './swagger/swagger.module';
import { StorageModule } from './storage/storage.module';
import { AppCacheModule } from './cache/cache.module';
import { RedisModule } from './cache/redis.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    SwaggerModule,
    StorageModule,
    AppCacheModule,
    RedisModule,
  ],
  exports: [
    DatabaseModule,
    ConfigModule,
    SwaggerModule,
    StorageModule,
    AppCacheModule,
    RedisModule,
  ],
})
export class CoreModule {}
