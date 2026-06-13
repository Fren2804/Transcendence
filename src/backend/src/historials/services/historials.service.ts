import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-code.enum';
import { CreateHistorialsDto } from '../dto/create-historials.dto';

@Injectable()
export class HistorialsService {
  constructor(private readonly prisma: PrismaService) {}

  //Creamos un historial
  async create(createHistorialsDto: CreateHistorialsDto) {
	return this.prisma.historial.create({
	  data: createHistorialsDto,
	});
  }

  //Obtenemos un historial por su id
  async findOne(id: string) {
	const historial = await this.prisma.historial.findUnique({
	  where: { id },
	});

	if (!historial) {
	  throw new AppException(ErrorCode.HISTORIAL_NOT_FOUND);
	}

	return historial;
  }

  async delete(id: string) {
	const historial = await this.prisma.historial.findUnique({
	  where: { id },
	});

	if (!historial) {
	  throw new AppException(ErrorCode.HISTORIAL_NOT_FOUND);
	}

	return this.prisma.historial.delete({
	  where: { id },
	});
  }



}
