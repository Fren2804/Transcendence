import { Transform } from 'class-transformer';
import { IsEmpty, IsNumber, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const emptyToUndefined = ({ value }: { value: string }) =>
  value === '' ? undefined : value;

const toOptionalNumber = ({ value }: { value: string | number }) => {
  if (value === '' || value === null || value === undefined) {
    return undefined;
  }
  return Number(value);
};

export class UpdateSongDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  @IsOptional()
  @Transform(emptyToUndefined)
  title?: string;

  @Transform(toOptionalNumber)
  @IsNumber()
  @IsOptional()
  artistId?: number;

  @Transform(toOptionalNumber)
  @IsNumber()
  @IsOptional()
  genreId?: number;

  @IsOptional()
  @IsEmpty()
  track?: string;

  @IsOptional()
  @IsEmpty()
  cover?: string;
}