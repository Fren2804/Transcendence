import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
	UseGuards,
} from '@nestjs/common';
import { HistorialSongsService } from './services/historialSongs.service';
import { CreateHistorialSongDto } from './dto/create-historialSong.dto';
import { ApiOperation } from '@nestjs/swagger';
import { GetHistorialSongsQueryDto } from './dto/get-songs-historials.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('historial-songs')
export class HistorialSongsController {
  constructor(private readonly historialSongsService: HistorialSongsService) {}

  @ApiOperation({ summary: 'Agregamos una canción al historial de un usuario' })
	@Post()
	create(@UserId() userId: string, @Body() query: CreateHistorialSongDto) {
	  return this.historialSongsService.create(userId, query);
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones de los historiales' })
	@Get()
	findAll() {
	  return this.historialSongsService.findAll();
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones del historial de un usuario ordenadas por fecha de adición' })
	@Get('user')
	findHistorialSongs(@UserId() userId: string, @Query() query: GetHistorialSongsQueryDto) {
	return this.historialSongsService.findByUserIdByAddedAt(userId, query);
	}

  @ApiOperation({ summary: 'Eliminamos una canción del historial de un usuario' })
  	@Delete(':id')
	delete(@Param('id') id: number) {
	  return this.historialSongsService.delete(id);
	}
}
