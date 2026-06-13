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
import { HistorialsService } from './services/historials.service';
import { CreateHistorialsDto } from './dto/create-historials.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('historials')
export class HistorialsController {
  constructor(private readonly historialsService: HistorialsService) {}

  @ApiOperation({ summary: 'Creamos un historial' })
  @Post()
  create(@Body() createHistorialsDto: CreateHistorialsDto) {
	return this.historialsService.create(createHistorialsDto);
  }

  @ApiOperation({ summary: 'Obtenemos un historial por su id' })
  @Get(':id')
  findOne(@Param('id') id: string) {
	return this.historialsService.findOne(id);
  }

  @ApiOperation({ summary: 'Eliminamos un historial por su id' })
  @Delete(':id')
  delete(@Param('id') id: string) {
	return this.historialsService.delete(id);
  }

}
