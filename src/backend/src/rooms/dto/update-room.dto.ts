import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class UpdateRoomDto {
  @ApiProperty({ example: 'Deep House Session', required: false })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @MaxLength(120)
  title?: string;

  @ApiProperty({
    required: false,
    type: 'string',
    format: 'binary',
    description: 'Optional uploaded image file for the room cover',
  })
  @IsOptional()
  frontImageFile?: string;

  @ApiProperty({ example: 7, required: false, description: 'Playlist id to set as the room active playlist' })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  playlistId?: string;

  @ApiProperty({ example: 4, required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === '' || value === null || value === undefined) {
      return undefined;
    }

    const parsedValue = Number(value);
    return Number.isNaN(parsedValue) ? value : parsedValue;
  })
  @IsInt()
  @Min(1)
  tag1?: number | null;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === '' || value === null || value === undefined) {
      return undefined;
    }

    const parsedValue = Number(value);
    return Number.isNaN(parsedValue) ? value : parsedValue;
  })
  @IsInt()
  @Min(1)
  tag2?: number | null;

  @ApiProperty({ example: 6, required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === '' || value === null || value === undefined) {
      return undefined;
    }

    const parsedValue = Number(value);
    return Number.isNaN(parsedValue) ? value : parsedValue;
  })
  @IsInt()
  @Min(1)
  tag3?: number | null;
}
