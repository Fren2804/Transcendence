import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ArtistsService } from './services/artists.service';
import { CreateArtistDto } from './dto/create-artist.dto';
import { UpdateArtistDto } from './dto/update-artist.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('artists')
export class ArtistsController {
  constructor(private readonly artistsService: ArtistsService) {}

  @ApiOperation({ summary: 'Creamos un artista' })
  @Post()
  create(@Body() createArtistDto: CreateArtistDto) {
    return this.artistsService.create(createArtistDto);
  }

  @ApiOperation({ summary: 'Obtenemos todos los artistas, ordenados por el id' })
  @Get()
  findAll() {
    return this.artistsService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos todos los artistas, ordenados por el nombre' })
  @Get('name')
  findAllByName() {
    return this.artistsService.findAllByName();
  }

  @ApiOperation({ summary: 'Obtenemos un artista por su id' })
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.artistsService.findOne(id);
  }

  @ApiOperation({ summary: 'Obtenemos los artistas por nombre case insensitive y nombre contenido' })
  @Get('search/:name')
  findByName(@Param('name') name: string) {
    return this.artistsService.findByName(name);
  }

  @ApiOperation({ summary: 'Actualizamos un artista por su id' })
  @Patch(':id')
  update(@Param('id') id: number, @Body() updateArtistDto: UpdateArtistDto) {
    return this.artistsService.update(id, updateArtistDto);
  }

  @ApiOperation({ summary: 'Eliminamos un artista por su id' })
  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.artistsService.remove(id);
  }
}