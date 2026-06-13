import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateArtistDto } from '../dto/create-artist.dto';
import { UpdateArtistDto } from '../dto/update-artist.dto';

@Injectable()
export class ArtistsService {
  constructor(private readonly prisma: PrismaService) {}

  //Creamos un artista
  async create(createArtistDto: CreateArtistDto) {
    return this.prisma.artist.create({
      data: createArtistDto,
    });
  }

  //Obtenemos todos los artistas, ordenados por el id
  async findAll() {
    return this.prisma.artist.findMany({
      orderBy: { id: 'asc' },
    });
  }


  //Obtenemos todos los artistas, ordenados por el nombre
  async findAllByName() {
    return this.prisma.artist.findMany({
      orderBy: { name: 'asc' },
    });
  }

  //Obtenemos un artista por su id
  async findOne(id: number) {
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new AppException(ErrorCode.ARTIST_NOT_FOUND);
    }

    return artist;
  }

  //Obtenemos un artista por el nombre, buscando por coincidencia parcial e ignorando mayusculas y minusculas
  async findByName(name: string) {
    const artist = await this.prisma.artist.findMany({
      where: { name:
        {
          contains: name,
          mode: 'insensitive',
        }
       },
    });

    if (!artist || artist.length === 0) {
      throw new AppException(ErrorCode.ARTIST_NOT_FOUND);
    }

    return artist;
  }

  //Actualizamos un artista, solo el nombre
  async update(id: number, updateArtistDto: UpdateArtistDto) {
    await this.findOne(id);

    return this.prisma.artist.update({
      where: { id },
      data: updateArtistDto,
    });
  }

  //Eliminamos un artista por su id
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.artist.delete({
      where: { id },
    });
  }
}
