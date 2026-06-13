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
import { MusicGenresService } from './services/musicGenres.service';
import { CreateMusicGenreDto } from './dto/create-musicGenre.dto';
import { UpdateMusicGenreDto } from './dto/update-musicGenre.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('musicGenre')
export class MusicGenresController {
  constructor(private readonly musicGenresService: MusicGenresService) {}

  @ApiOperation({ summary: 'Creamos un genero musical' })
  @Post()
  create(@Body() createMusicGenreDto: CreateMusicGenreDto) {
    return this.musicGenresService.create(createMusicGenreDto);
  }

  @ApiOperation({ summary: 'Obtenemos todos los generos musicales, ordenados por el id' })
  @Get()
  findAll() {
    return this.musicGenresService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos todos los generos musicales, ordenados por el nombre' })
  @Get('name')
  findAllByName() {
    return this.musicGenresService.findAllByName();
  }

  @ApiOperation({ summary: 'Obtenemos un genero musical por su id' })
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.musicGenresService.findOne(id);
  }

  @ApiOperation({ summary: 'Obtenemos un genero musical por nombre case insensitive y nombre contenido' })
  @Get('search/:name')
  findByName(@Param('name') name: string) {
    return this.musicGenresService.findByName(name);
  }

  @ApiOperation({ summary: 'Actualizamos un genero musical por su id' })
  @Patch(':id')
  update(@Param('id') id: number, @Body() updateMusicGenreDto: UpdateMusicGenreDto) {
    return this.musicGenresService.update(id, updateMusicGenreDto);
  }

  @ApiOperation({ summary: 'Eliminamos un genero musical por su id' })
  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.musicGenresService.remove(id);
  }
}