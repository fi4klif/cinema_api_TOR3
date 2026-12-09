import { ApiProperty } from '@nestjs/swagger';
import { HallDocument } from '../schemas/hall.schema';

export class HallSeatDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;
}

export class HallResponseDto {
  @ApiProperty({ example: '67570a1b2c3d4e5f6a7b8c9e' })
  id: string;

  @ApiProperty({ example: 'IMAX 3D' })
  name: string;

  @ApiProperty({ example: 10 })
  rows: number;

  @ApiProperty({ example: 15 })
  seatsPerRow: number;

  static fromDocument(doc: HallDocument): HallResponseDto {
    const dto = new HallResponseDto();
    dto.id = doc._id.toString();
    dto.name = doc.name;
    dto.rows = doc.rows;
    dto.seatsPerRow = doc.seatsPerRow;
    return dto;
  }
}

export class HallWithSeatsResponseDto extends HallResponseDto {
  @ApiProperty({ type: [HallSeatDto] })
  seats: HallSeatDto[];

  static fromDocumentWithSeats(
    doc: HallDocument,
    seats: HallSeatDto[],
  ): HallWithSeatsResponseDto {
    const dto = new HallWithSeatsResponseDto();
    dto.id = doc._id.toString();
    dto.name = doc.name;
    dto.rows = doc.rows;
    dto.seatsPerRow = doc.seatsPerRow;
    dto.seats = seats;
    return dto;
  }
}
