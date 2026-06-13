import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiConsumes,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { ApiKeyGuard } from 'src/auth/strategies/api-key.guard';
import { MixedMediaUploadPipe } from 'src/common/pipes/file-upload.pipes';
import { CreateSongDto } from 'src/songs/dto/create-song.dto';
import { GetSongsQueryDto } from 'src/songs/dto/get-songs-query.dto';
import { ReplaceSongDto } from 'src/songs/dto/replace-song.dto';
import { UpdateSongDto } from 'src/songs/dto/update-song.dto';
import { SongsService } from 'src/songs/services/songs.service';
import {
  CreateSongMultipartDto,
  UpdateSongMultipartDto,
} from 'src/songs/dto/song-upload.multipart.dto';

@Controller('api/songs')
@ApiTags('public-songs')
@ApiSecurity('X-API-Key')
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 404, description: 'Not Found' })
@UseGuards(ApiKeyGuard, ThrottlerGuard)
export class PublicSongsController {
  constructor(private readonly songsService: SongsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new song' })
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
    return this.songsService.create(createSongDto, track, cover);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all songs' })
  findAll(@Query() query: GetSongsQueryDto) {
    return this.songsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a song by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.songsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a song' })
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
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSongDto: UpdateSongDto,
    @UploadedFiles(MixedMediaUploadPipe)
    files: { track?: Express.Multer.File[]; cover?: Express.Multer.File[] },
  ) {
    const track = files?.track?.[0];
    const cover = files?.cover?.[0];
    return this.songsService.update(id, updateSongDto, track, cover);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Replace a song' })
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
  replace(
    @Param('id', ParseIntPipe) id: number,
    @Body() replaceSongDto: ReplaceSongDto,
    @UploadedFiles(MixedMediaUploadPipe)
    files: { track?: Express.Multer.File[]; cover?: Express.Multer.File[] },
  ) {
    const track = files?.track?.[0];
    const cover = files?.cover?.[0];
    return this.songsService.replace(id, replaceSongDto, track, cover);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a song' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.songsService.remove(id);
  }
}