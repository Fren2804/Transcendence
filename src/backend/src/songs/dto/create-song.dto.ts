import { Transform } from 'class-transformer';
import { IsEmpty, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

const toNumber = ({ value }: { value: string | number }) => Number(value);

export class CreateSongDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsInt()
  @Min(1)
  @Transform(toNumber)
  genreId!: number;

  @IsInt()
  @Min(1)
  @Transform(toNumber)
  artistId!: number;

  @IsOptional()
  @IsEmpty()
  track?: string;

  @IsOptional()
  @IsEmpty()
  cover?: string;
}