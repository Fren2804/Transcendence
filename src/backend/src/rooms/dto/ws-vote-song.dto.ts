import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsUUID, Min } from 'class-validator';

export class WsVoteSongDto {
  @ApiProperty({ example: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' })
  @IsString()
  @IsUUID()
  channelId!: string;

  @ApiProperty({ example: 42 })
  @IsInt()
  @Min(1)
  songId!: number;
}