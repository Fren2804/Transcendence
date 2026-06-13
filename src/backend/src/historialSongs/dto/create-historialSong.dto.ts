import { IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateHistorialSongDto {

  @IsInt()
  @Min(1)
  songId!: number;

}