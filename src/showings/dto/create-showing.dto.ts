import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsPositive,
} from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({
    example: '67570a1b2c3d4e5f6a7b8c9d',
    description: 'Film ObjectId',
  })
  @IsMongoId({ message: 'filmId must be a valid 24-character hex ObjectId' })
  @IsNotEmpty()
  filmId: string;

  @ApiProperty({
    example: '67570a1b2c3d4e5f6a7b8c9e',
    description: 'Hall ObjectId',
  })
  @IsMongoId({ message: 'hallId must be a valid 24-character hex ObjectId' })
  @IsNotEmpty()
  hallId: string;

  @ApiProperty({ example: 25000, description: 'Price in kopecks' })
  @IsInt()
  @IsPositive()
  price: number;

  @ApiProperty({
    example: '2027-12-01T18:00:00.000Z',
    description: 'Start time (ISO 8601)',
  })
  @IsDateString()
  @IsNotEmpty()
  startsAt: string;
}
