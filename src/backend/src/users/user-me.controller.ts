import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard';
import { UserId } from 'src/common/decorators/user-id.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './services/users.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AvatarUploadPipe } from 'src/common/pipes/avatar-upload.pipe';
import { UpdateUserMultipartDto } from './dto/user-avatar.multipart.dto';
import { AppException } from 'src/common/exceptions/app.exception';
import { ErrorCode } from 'src/common/exceptions/error-code.enum';

@ApiTags('User')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('user')
export class UserMeController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Get current authenticated user profile' })
  @Get('me')
  findMe(@UserId() userId?: string) {
    return this.usersService.findMe(this.requireUserId(userId));
  }

  @ApiOperation({ summary: 'Update current authenticated user profile' })
  @Patch('me')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UpdateUserMultipartDto })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
    }),
  )
  updateMe(
    @UserId() userId: string | undefined,
    @Body() dto: UpdateUserDto,
    @UploadedFile(AvatarUploadPipe) avatar?: Express.Multer.File,
  ) {
    return this.usersService.updateMe(this.requireUserId(userId), dto, avatar);
  }

  @ApiOperation({ summary: 'Delete current authenticated user' })
  @Delete('me')
  deleteMe(@UserId() userId?: string) {
    return this.usersService.deleteMe(this.requireUserId(userId));
  }

  private requireUserId(userId?: string): string {
    if (!userId) {
      throw new AppException(ErrorCode.UNAUTHORIZED);
    }
    return userId;
  }
}
