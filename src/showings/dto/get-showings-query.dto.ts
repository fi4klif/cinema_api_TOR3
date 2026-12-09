import {
  IsDateString,
  IsIn,
  IsInt,
  IsMongoId,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetShowingsQueryDto {
  @ApiPropertyOptional({
    example: '67570a1b2c3d4e5f6a7b8c9d',
    description: 'Film ObjectId to filter showings by film',
  })
  @IsOptional()
  @IsMongoId({ message: 'filmId must be a valid 24-character hex ObjectId' })
  filmId?: string;

  @ApiPropertyOptional({
    example: '2027-12-01',
    description: 'Date in YYYY-MM-DD format to filter showings by date',
  })
  @IsOptional()
  @IsDateString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Date must be in YYYY-MM-DD format',
  })
  date?: string;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'asc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sort: 'asc' | 'desc' = 'asc';
}
