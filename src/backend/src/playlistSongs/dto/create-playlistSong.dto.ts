import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreatePlaylistSongDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  playlistId!: string;

  @IsInt()
  @Min(1)
  songId!: number;
}