import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { SwaggerService } from './core/swagger/swagger.service';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import session from 'express-session';
import { RedisIoAdapter } from './core/cache/redis-io.adapter';
import { PublicApiModule } from './public-api/public-api.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  if (!configService.get('JWT_SECRET')) {
    throw new Error('FATAL: JWT_SECRET environment variable is required');
  }

  const redisIoAdapter = new RedisIoAdapter(app);
  await redisIoAdapter.connectToRedis();
  app.useWebSocketAdapter(redisIoAdapter);

  // Trust Nginx as reverse proxy so req.secure and X-Forwarded-Proto work correctly
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  app.enableShutdownHooks();
  const closeRedisAdapter = async () => {
    await redisIoAdapter.closeConnections().catch(() => undefined);
  };

  process.once('SIGINT', () => {
    void closeRedisAdapter();
  });

  process.once('SIGTERM', () => {
    void closeRedisAdapter();
  });

  // Register global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Configure CORS with credentials support
  const frontendUrl = configService.get('FRONTEND_URL') || 'http://localhost:5173';
  app.enableCors({
    origin: frontendUrl,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Session middleware for OAuth state + session support
  app.use(
    session({
      secret: configService.get('SESSION_SECRET') || 'dev-secret-change-in-prod',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: configService.get('NODE_ENV') === 'production',
        httpOnly: true,
        sameSite: 'lax', // 'lax' allows OAuth redirects to include cookie
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerService = app.get(SwaggerService);
  swaggerService.setupInternalSwagger(app);
  swaggerService.setupPublicSwagger(app, [PublicApiModule]);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
