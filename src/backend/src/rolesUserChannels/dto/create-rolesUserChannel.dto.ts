import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRolesUserChannelDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

}