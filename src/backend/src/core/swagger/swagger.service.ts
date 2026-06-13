import { Injectable, INestApplication, Type } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

@Injectable()
export class SwaggerService {
  setupInternalSwagger(app: INestApplication): void {
    const config = new DocumentBuilder()
      .setTitle('Transcendence Internal API')
      .setDescription(
        "La documentation interne de l'API pour le projet ft_transcendence",
      )
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description:
            'JWT obtenido desde POST /auth/login o POST /auth/signup',
        },
        'JWT',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    const filteredPaths = Object.fromEntries(
      Object.entries(document.paths).filter(
        ([path]) =>
          !path.startsWith('/api/songs') &&
          !path.startsWith('/api/artists') &&
          !path.startsWith('/api/music-genres'),
      ),
    );

    SwaggerModule.setup('api', app, { ...document, paths: filteredPaths });
  }

  setupPublicSwagger(
    app: INestApplication,
    controllers: Type<unknown>[],
  ): void {
    const config = new DocumentBuilder()
      .setTitle('Transcendence Public API')
      .setDescription(
        'Use this documentation to explore and test the public API endpoints.',
      )
      .setVersion('1.0')
      .addApiKey(
        {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'Provide your API key in the X-API-Key header',
        },
        'X-API-Key',
      )
      .addSecurityRequirements('X-API-Key')
      .build();

    const document = SwaggerModule.createDocument(app, config, {
      include: controllers,
    });

    const filteredPaths = Object.fromEntries(
      Object.entries(document.paths).filter(
        ([path]) =>
          path.startsWith('/api/songs') ||
          path.startsWith('/api/artists') ||
          path.startsWith('/api/music-genres'),
      ),
    );

    SwaggerModule.setup('public-api-docs', app, {
      ...document,
      paths: filteredPaths,
    });
  }
}
