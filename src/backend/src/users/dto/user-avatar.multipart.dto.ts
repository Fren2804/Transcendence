import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserMultipartDto {
  @ApiProperty({ example: 'user@example.com' })
  email!: string;

  @ApiProperty({ example: 'cool_user' })
  username!: string;

  @ApiPropertyOptional({ description: 'Plain text password' })
  password?: string;

  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional({ type: 'string', format: 'date-time' })
  birthDate?: string;

  @ApiPropertyOptional()
  bio?: string;

  @ApiPropertyOptional({ description: 'Existing avatar key if already uploaded' })
  avatarKey?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Avatar image file',
  })
  avatar?: any;
}

export class UpdateUserMultipartDto {
  @ApiPropertyOptional()
  username?: string;

  @ApiPropertyOptional()
  firstName?: string;

  @ApiPropertyOptional()
  lastName?: string;

  @ApiPropertyOptional()
  bio?: string;

  @ApiPropertyOptional({ description: 'Existing avatar key if already uploaded' })
  avatarKey?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Avatar image file',
  })
  avatar?: any;
}
