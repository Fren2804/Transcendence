import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class WsChatMessageDto {
  @ApiProperty({ example: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' })
  @IsString()
  @IsUUID()
  channelId: string;

  @ApiProperty({ example: 'This next song is amazing!' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  content: string;
}
