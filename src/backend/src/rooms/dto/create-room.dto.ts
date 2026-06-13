import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({ example: 'Late Night Chill' })
  @IsString()
  @MaxLength(120)
  title!: string;

  @ApiProperty({
    example: 'b3b1e8e9-3b63-4c62-8e8e-1c2a3f7d6b7a',
    description: 'Playlist id that will be associated to this room',
  })
  @IsString()
  playlistId!: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tag1?: number;

  @ApiProperty({ example: 2, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tag2?: number;

  @ApiProperty({ example: 3, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  tag3?: number;
}
