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
import { PlaylistsService } from './services/playlists.service';
import { CreatePlaylistDto } from './dto/create-playlist.dto';
import { UpdatePlaylistDto } from './dto/update-playlist.dto';
import { ApiOperation } from '@nestjs/swagger';
import { GetFavoriteQueryDto } from './dto/favorite-playlist.dto';
import { GetPlaylistsQueryDto } from './dto/get-playlists.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('playlists')
export class PlaylistsController {
  constructor(private readonly playlistsService: PlaylistsService) {}

  @ApiOperation({ summary: 'Creamos una playlist' })
	@Post()
	create(@UserId() userId: string, @Body() createPlaylistDto: CreatePlaylistDto) {
	  return this.playlistsService.create(userId, createPlaylistDto);
	}

  @ApiOperation({ summary: 'Obtenemos todas las playlists, ordenados por el id' })
  @Get()
  findAll() {
    return this.playlistsService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos todas las playlists, ordenados por el título' })
  @Get('title')
  findAllByTitle() {
    return this.playlistsService.findAllByTitle();
  }

  @ApiOperation({ summary: 'Obtenemos todas las playlists de un usuario' })
  @Get('user')
  findAllByUserId(@UserId() userId: string, @Query() query: GetPlaylistsQueryDto) {
    return this.playlistsService.findAllPlaylistsUser(userId, query);
  }

  @ApiOperation({ summary: 'Obtenemos todas las canciones en favoritos por un usuario, ordenadas por fecha añadida/titulo descendente o ascendente' })
  @Get('favorites')
  getFavorites(
    @UserId() userId: string,
    @Query() query: GetFavoriteQueryDto,

  ) {
    return this.playlistsService.getFavoriteSongs(userId, query);
  }

  /*@ApiOperation({ summary: 'Obtenemos todas las playlists, ordenados por la fecha de creación' })
  @Get('createdAt')
  findAllByCreatedAt() {
    return this.playlistsService.findAllByCreatedAt();
  }*/

  @ApiOperation({ summary: 'Obtenemos una playlist por su id' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.playlistsService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualizamos una playlist por su id' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePlaylistDto: UpdatePlaylistDto) {
    return this.playlistsService.update(id, updatePlaylistDto);
  }

  @ApiOperation({ summary: 'Eliminamos una playlist por su id' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.playlistsService.remove(id);
  }
}
