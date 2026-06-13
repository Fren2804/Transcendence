import { IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateArtistDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

}