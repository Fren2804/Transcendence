import { IsString, MaxLength, MinLength } from 'class-validator';

export class UpdatePlaylistDto {

  @IsString()
  @MinLength(2)
  @MaxLength(500)
  bio?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(255)
  coverKey?: string;

}