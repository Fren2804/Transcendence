import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class SignupDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  username!: string;

  /**
   * Si on veut on peut rajouter des regles,
   * comme 1 majuscule, 1 chiffre, etc.
   * Mais pour l'instant on se contente de 8 caracteres minimum.
   */
  @IsString()
  @MinLength(8)
  password!: string;
}
