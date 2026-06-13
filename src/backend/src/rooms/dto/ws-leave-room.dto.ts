import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class WsLeaveRoomDto {
  @ApiProperty({ example: '4b10d37e-3ed6-4a9b-9151-2f2a9209f54f' })
  @IsString()
  @IsUUID()
  channelId: string;
}
