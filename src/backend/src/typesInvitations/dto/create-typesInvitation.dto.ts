import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTypeInvitationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  type!: string;

}