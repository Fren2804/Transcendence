import { IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateInvitationDto {
	@IsInt()
	typeId!: number;

	@IsString()
	@MinLength(2)
	@MaxLength(100)
	userIdInvitee!: string;

	@IsString()
	@MinLength(2)
	@MaxLength(100)
	@IsOptional()
	channelId?: string;

	@IsString()
	@MinLength(2)
	@MaxLength(255)
	@IsOptional()
	information?: string;
}