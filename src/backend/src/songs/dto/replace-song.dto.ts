import { IsEmpty, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { Transform } from 'class-transformer';

const toNumber = ({ value }: { value: string | number }) => Number(value);

export class ReplaceSongDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsInt()
  @Min(1)
  @Transform(toNumber)
  artistId!: number;

  @IsInt()
  @Min(1)
  @Transform(toNumber)
  genreId!: number;

  @IsOptional()
  @IsEmpty()
  track?: string;

  @IsOptional()
  @IsEmpty()
  cover?: string;
}