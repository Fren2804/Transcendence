import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSongMultipartDto {
  @ApiProperty()
  title!: string;

  @ApiProperty()
  genreId!: number;

  @ApiProperty()
  artistId!: number;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Audio track file',
  })
  track!: any;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Cover image file',
  })
  cover!: any;
}

export class UpdateSongMultipartDto {
  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  genreId?: number;

  @ApiPropertyOptional()
  artistId?: number;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Audio track file',
  })
  track?: any;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Cover image file',
  })
  cover?: any;
}
