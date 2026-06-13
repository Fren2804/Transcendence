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
import { SettingsService } from './services/settings.service';
import { CreateSettingsDto } from './dto/create-settings.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @ApiOperation({ summary: 'Creamos una configuración' })
  @Post()
  create(@Body() createSettingsDto: CreateSettingsDto) {
    return this.settingsService.create(createSettingsDto);
  }

  @ApiOperation({ summary: 'Obtenemos la configuracion del usuario' })
  @Get()
  findByUserId(@Param('userId') userId: string) {
    return this.settingsService.findByUserId(userId);
  }

  @ApiOperation({ summary: 'Actualizamos la configuración del usuario' })
  @Patch(':userId')
  update(
    @Param('userId') userId: string,
    @Body() updateSettingsDto: UpdateSettingsDto,
  ) {
    return this.settingsService.updateByUserId(userId, updateSettingsDto);
  }

  @ApiOperation({ summary: 'Eliminamos la configuración del usuario' })
  @Delete()
  remove(@Param('userId') userId: string) {
    return this.settingsService.deleteByUserId(userId);
  }
}