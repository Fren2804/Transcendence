import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateHistorialsDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  id!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  userId!: string;

}