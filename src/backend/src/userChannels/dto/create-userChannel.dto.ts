import { IsNumber, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserChannelDto {
	@IsString()
	@MinLength(1)
	@MaxLength(255)
	channelId!: string;

	@IsString()
	@MinLength(1)
	@MaxLength(255)
	userId!: string;

	@IsNumber()
	roleId!: number;
}