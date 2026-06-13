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
import { PlaylistSongsService } from './services/playlistSongs.service';
import { CreatePlaylistSongDto } from './dto/create-playlistSong.dto';
import { ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('playlist-songs')
export class PlaylistSongsController {
  constructor(private readonly playlistSongsService: PlaylistSongsService) {}

  @ApiOperation({ summary: 'Agregamos una canción a una playlist' })
	@Post()
	create(@Body() createPlaylistSongDto: CreatePlaylistSongDto) {
	  return this.playlistSongsService.create(createPlaylistSongDto);
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones de todas las playlists' })
	@Get()
	findAll() {
	  return this.playlistSongsService.findAll();
	}

	@ApiOperation({ summary: 'Comprobamos si una canción esta en favoritos de un usuario' })
	@Get('favorite')
	isSongFavorite(
		@UserId() userId: string,
		@Query('songId') songId: number,
	) {
		return this.playlistSongsService.isSongFavorite(userId, songId);
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones de una playlist ordenadas por fecha de adición' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
	@Get(':playlistId')
	findByPlaylistIdByAddedAt(
		@Param('playlistId') playlistId: string,
		@Query('page') page = '1',
		@Query('limit') limit = '20',
	) {
		return this.playlistSongsService.findByPlaylistIdByAddedAt(
		playlistId,
		Number(page),
		Number(limit),
		);
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones de una playlist' })
	@Get(':playlistId/all')
	findAllByPlaylistId(@Param('playlistId') playlistId: string) {
		return this.playlistSongsService.findByPlaylistId(playlistId);
	}

  @ApiOperation({ summary: 'Eliminamos una canción de una playlist' })
	@Delete(':playlistId/:songId')
	delete(@Param('playlistId') playlistId: string, @Param('songId') songId: number) {
		return this.playlistSongsService.delete(playlistId, songId);
	} 
  
}