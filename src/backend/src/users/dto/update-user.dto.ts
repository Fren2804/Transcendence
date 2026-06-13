import { Transform } from 'class-transformer';
import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const emptyToUndefined = ({ value }: { value: string }) =>
  value === '' ? undefined : value;

export class UpdateUserDto {
  @Transform(emptyToUndefined)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @IsOptional()
  username?: string;

  @Transform(emptyToUndefined)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @IsOptional()
  firstName?: string;

  @Transform(emptyToUndefined)
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @IsOptional()
  lastName?: string;

  @Transform(emptyToUndefined)
  @IsString()
  @MinLength(2)
  @MaxLength(500)
  @IsOptional()
  bio?: string;

  @Transform(emptyToUndefined)
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  @IsOptional()
  avatarKey?: string;

  @Transform(emptyToUndefined)
  @IsDateString()
  @IsOptional()
  birthDate?: string;
}
