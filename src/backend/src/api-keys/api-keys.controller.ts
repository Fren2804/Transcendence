import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';
import { ApiKeysService } from './api-keys.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { CreatedApiKeyDto, RevokedApiKeyDto, ApiKeyResponseDto } from './dto/api-key-response.dto';

@ApiTags('api-keys')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('api-keys')
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Post()
  create(
    @UserId() userId: string,
    @Body() createApiKeyDto: CreateApiKeyDto,
  ): Promise<CreatedApiKeyDto> {
    return this.apiKeysService.create(userId, createApiKeyDto.name);
  }

  @Get()
  findAll(@UserId() userId: string): Promise<ApiKeyResponseDto[]> {
    return this.apiKeysService.findByUserId(userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  revoke(
    @Param('id') id: string,
    @UserId() userId: string,
  ): Promise<RevokedApiKeyDto> {
    return this.apiKeysService.revoke(id, userId);
  }
}