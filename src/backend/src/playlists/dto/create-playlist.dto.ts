import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreatePlaylistDto {

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  coverKey?: string;

  @IsOptional()
  @IsBoolean()
  fav?: boolean;
}