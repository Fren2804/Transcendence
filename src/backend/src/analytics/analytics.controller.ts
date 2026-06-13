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
import { StatsService } from './services/stats.service';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly statsService: StatsService) {}

  @ApiOperation({ summary: 'Obtenemos las estadísticas del mes actual' })
  @Get('current-month')
  getCurrentMonthStats(@UserId() userId: string) {
  return this.statsService.getCurrentMonthStats(userId);
  }

  @ApiOperation({ summary: 'Solicitamos el envío de las estadísticas por correo' })
  @Post('request-data')
  requestData(@UserId() userId: string) {
    return this.statsService.requestData(userId);
  }


  @ApiOperation({ summary: 'Enviamos confirmación para borrar historial' })
  @Post('request-delete')
  requestDelete(@UserId() userId: string) {
    return this.statsService.requestDelete(userId);
  }

  @ApiOperation({ summary: 'Confirmamos el borrado del historial' })
  @Post('confirm-delete/:ping')
  confirmDelete(@UserId() userId: string, @Param('ping') ping: string) {
    return this.statsService.confirmDelete(userId, ping);
  }


}