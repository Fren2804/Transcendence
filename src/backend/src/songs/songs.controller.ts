import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Query,
  Patch,
	Put,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { SongsService } from './services/songs.service';
import { AppException } from 'src/common/exceptions/app.exception';
import { ErrorCode } from 'src/common/exceptions/error-code.enum';
import { CreateSongDto } from './dto/create-song.dto';
import { UpdateSongDto } from './dto/update-song.dto';
import { ReplaceSongDto } from './dto/replace-song.dto';
import { GetSongsQueryDto } from './dto/get-songs-query.dto';
import { ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { MixedMediaUploadPipe } from 'src/common/pipes/file-upload.pipes';
import {
	CreateSongMultipartDto,
	UpdateSongMultipartDto,
} from './dto/song-upload.multipart.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('songs')
export class SongsController {
  constructor(private readonly songsService: SongsService) {}
  
  @ApiOperation({ summary: 'Creamos una canción' })
	@Post()
	@ApiConsumes('multipart/form-data')
	@ApiBody({ type: CreateSongMultipartDto })
	@UseInterceptors(
		FileFieldsInterceptor(
			[
				{ name: 'track', maxCount: 1 },
				{ name: 'cover', maxCount: 1 },
			],
			{ storage: memoryStorage() },
		),
	)
	create(
		@Body() createSongDto: CreateSongDto,
		@UploadedFiles(MixedMediaUploadPipe)
		files: { track?: Express.Multer.File[]; cover?: Express.Multer.File[] },
	) {
		const track = files?.track?.[0];
		const cover = files?.cover?.[0];
			if (!track || !cover || track.size === 0 || cover.size === 0) {
				throw new AppException(ErrorCode.MISSING_FILES);
			}
	  return this.songsService.create(createSongDto, track, cover);
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones' })
  	@Get()
	findAll(@Query() query: GetSongsQueryDto) {
		return this.songsService.findAll(query);
	}

  @ApiOperation({ summary: 'Obtenemos una canción por su id' })
	@Get(':id')
	findOne(@Param('id') id: number) {
	  return this.songsService.findOne(id);
	}

  /*@ApiOperation({ summary: 'Obtenemos una canción por su título' })
	@Get('search/:title')
	findByTitle(@Param('title') title: string) {
	  return this.songsService.findByTitle(title);
	}
	
  @ApiOperation({ summary: 'Obtenemos todas las canciones de un artista' })
	@Get('artist/:artistName')
	findByArtist(@Param('artistName') artistName: string) {
	  return this.songsService.findByArtist(artistName);
	}

  @ApiOperation({ summary: 'Obtenemos todas las canciones de un género musical' })
	@Get('genre/:musicGenreName')
	findByGenre(@Param('musicGenreName') musicGenreName: string) {
	  return this.songsService.findByGenre(musicGenreName);
	}*/

  @ApiOperation({ summary: 'Actualizamos una canción por su id' })
	@Patch(':id')
	@ApiConsumes('multipart/form-data')
	@ApiBody({ type: UpdateSongMultipartDto })
	@UseInterceptors(
		FileFieldsInterceptor(
			[
				{ name: 'track', maxCount: 1 },
				{ name: 'cover', maxCount: 1 },
			],
			{ storage: memoryStorage() },
		),
	)
	update(
		@Param('id') id: number,
		@Body() updateSongDto: UpdateSongDto,
		@UploadedFiles(MixedMediaUploadPipe)
		files: { track?: Express.Multer.File[]; cover?: Express.Multer.File[] },
	) {
		const track = files?.track?.[0];
		const cover = files?.cover?.[0];
	  return this.songsService.update(id, updateSongDto, track, cover);
	}

  @ApiOperation({ summary: 'Reemplazamos una canción por su id' })
	@Put(':id')
	@ApiConsumes('multipart/form-data')
	@ApiBody({ type: ReplaceSongDto })
	@UseInterceptors(
		FileFieldsInterceptor(
			[
				{ name: 'track', maxCount: 1 },
				{ name: 'cover', maxCount: 1 },
			],
			{ storage: memoryStorage() },
		),
	)
	replace(
		@Param('id') id: number,
		@Body() replaceSongDto: ReplaceSongDto,
		@UploadedFiles(MixedMediaUploadPipe)
		files: { track?: Express.Multer.File[]; cover?: Express.Multer.File[] },
	) {
		const track = files?.track?.[0];
		const cover = files?.cover?.[0];
	  return this.songsService.replace(id, replaceSongDto, track, cover);
	}

  @ApiOperation({ summary: 'Eliminamos una canción por su id' })
	@Delete(':id')
	remove(@Param('id') id: number) {
	  return this.songsService.remove(id);
	}

}