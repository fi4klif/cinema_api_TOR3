import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';

export class SeatSelectionDto {
  @ApiProperty({ example: 1, description: 'Row number' })
  @IsInt()
  @IsPositive()
  row: number;

  @ApiProperty({ example: 5, description: 'Seat number in row' })
  @IsInt()
  @IsPositive()
  seat: number;
}

export class CreateBookingDto {
  @ApiProperty({
    type: [SeatSelectionDto],
    description: 'List of seats to book',
  })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => SeatSelectionDto)
  @ArrayUnique((s: SeatSelectionDto) => `${s.row}:${s.seat}`, {
    message: 'Duplicate seats in booking request are not allowed',
  })
  seats: SeatSelectionDto[];
}
