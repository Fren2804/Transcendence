import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateFriendshipDto {

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  user2Id!: string;
}