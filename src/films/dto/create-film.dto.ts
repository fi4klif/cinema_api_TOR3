import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive, IsString, Min } from 'class-validator';

export class CreateFilmDto {
  @ApiProperty({ description: 'The title of the film', example: 'Inception' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Duration of the film in minutes', example: 148 })
  @IsInt()
  @IsPositive()
  durationMinutes: number;

  @ApiProperty({ description: 'Release year of the film', example: 2010 })
  @IsInt()
  @Min(1888)
  releaseYear: number;
}
