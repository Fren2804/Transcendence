import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ApiOperation, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from 'src/auth/strategies/api-key.guard';
import { PrismaService } from 'src/core/database/prisma/prisma.service';

@Controller('api')
@ApiTags('public-catalog')
@ApiSecurity('X-API-Key')
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 404, description: 'Not Found' })
@UseGuards(ApiKeyGuard, ThrottlerGuard)
export class PublicCatalogController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('artists')
  @ApiOperation({ summary: 'List all artists' })
  findAllArtists() {
    return this.prisma.client.artist.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  @Get('artists/:id')
  @ApiOperation({ summary: 'Get an artist by id' })
  findArtist(@Param('id', ParseIntPipe) id: number) {
    return this.prisma.client.artist.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
      },
    });
  }

  @Get('music-genres')
  @ApiOperation({ summary: 'List all music genres' })
  findAllGenres() {
    return this.prisma.client.musicGenre.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  @Get('music-genres/:id')
  @ApiOperation({ summary: 'Get a music genre by id' })
  findGenre(@Param('id', ParseIntPipe) id: number) {
    return this.prisma.client.musicGenre.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
      },
    });
  }
}