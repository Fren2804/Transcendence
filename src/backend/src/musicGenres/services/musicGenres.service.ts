import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateMusicGenreDto } from '../dto/create-musicGenre.dto';
import { UpdateMusicGenreDto } from '../dto/update-musicGenre.dto';

@Injectable()
export class MusicGenresService {
  constructor(private readonly prisma: PrismaService) {}

  //Creamos un genero musical
  async create(createMusicGenreDto: CreateMusicGenreDto) {
    return this.prisma.musicGenre.create({
      data: createMusicGenreDto,
    });
  }

  //Obtenemos todos los generos musicales, ordenados por el id
  async findAll() {
    return this.prisma.musicGenre.findMany({
      orderBy: { id: 'asc' },
    });
  }

  //Obtenemos todos los generos musicales, ordenados por el nombre
  async findAllByName() {
    return this.prisma.musicGenre.findMany({
      orderBy: { name: 'asc' },
    });
  }

  //Obtenemos un genero musical por su id
  async findOne(id: number) {
    const musicGenre = await this.prisma.musicGenre.findUnique({
      where: { id },
    });

    if (!musicGenre) {
      throw new AppException(ErrorCode.MUSIC_GENRE_NOT_FOUND);
    }

    return musicGenre;
  }

  //Obtenemos un genero musical por el nombre, buscando por coincidencia parcial e ignorando mayusculas y minusculas
  async findByName(name: string) {
    const musicGenre = await this.prisma.musicGenre.findMany({
      where: { name:
        {
          contains: name,
          mode: 'insensitive',
        }
       },
    });

    if (!musicGenre || musicGenre.length === 0) {
      throw new AppException(ErrorCode.MUSIC_GENRE_NOT_FOUND);
    }

    return musicGenre;
  }

  //Actualizamos un genero musical, solo el nombre
  async update(id: number, updateMusicGenreDto: UpdateMusicGenreDto) {
    await this.findOne(id);

    return this.prisma.musicGenre.update({
      where: { id },
      data: updateMusicGenreDto,
    });
  }

  //Eliminamos un genero musical por su id
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.musicGenre.delete({
      where: { id },
    });
  }
}
