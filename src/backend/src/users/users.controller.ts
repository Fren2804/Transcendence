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
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { UsersService } from './services/users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AvatarUploadPipe } from 'src/common/pipes/avatar-upload.pipe';
import {
  CreateUserMultipartDto,
  UpdateUserMultipartDto,
} from './dto/user-avatar.multipart.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';

@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Creamos un nuevo usuario' })
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateUserMultipartDto })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
    }),
  )
  create(
    @Body() createUserDto: CreateUserDto,
    @UploadedFile(AvatarUploadPipe) avatar?: Express.Multer.File,
  ) {
    return this.usersService.create(createUserDto, avatar);
  }

  @ApiOperation({ summary: 'Obtenemos todos los usuarios' })
  @Get()
  findAll() {
	return this.usersService.findAll();
  }

  @ApiOperation({ summary: 'Obtenemos todos los usuarios excepto el actual' })
  @Get('the-rest')
  findTheRestOfTheUsers(@UserId() userId: string) {
  return this.usersService.findTheRestOfTheUsers(userId);
  }

  @ApiOperation({ summary: 'Obtenemos un usuario por su id' })
  @Get(':id')
  findOne(@Param('id') id: string) {
	return this.usersService.findOne(id);
  }

  @ApiOperation({ summary: 'Actualizamos un usuario por su id' })
  @Patch(':id')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateUserMultipartDto })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
    }),
  )
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @UploadedFile(AvatarUploadPipe) avatar?: Express.Multer.File,
  ) {
    return this.usersService.update(id, updateUserDto, avatar);
  }
  
  @ApiOperation({ summary: 'Eliminamos un usuario por su id' })
  @Delete(':id')
  delete(@Param('id') id: string) {
	return this.usersService.delete(id);
  }

}