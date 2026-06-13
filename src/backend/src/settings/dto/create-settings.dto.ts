import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateSettingsDto {
  @IsNotEmpty()
  @IsString()
  userId!: string;

  @IsNotEmpty()
  @IsString()
  theme!: string;

  @IsNotEmpty()
  @IsString()
  language!: string;

  @IsNotEmpty()
  pushNotifications!: boolean;

  @IsNotEmpty()
  emailNotifications!: boolean;

}