import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class GetSongsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsIn(['title', 'artist'])
  sortBy?: 'title' | 'artist' = 'title';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc' = 'asc';

  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;

    // "1,2,3"
    if (typeof value === 'string') {
      return value.split(',').map(Number);
    }

    // ["1", "2"]
    if (Array.isArray(value)) {
      return value.map(Number);
    }

    return [Number(value)];
  })
  @IsArray()
  @IsInt({ each: true })
  genreId?: number[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minDuration?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  maxDuration?: number;

  @IsOptional()
  @IsString()
  search?: string;
}