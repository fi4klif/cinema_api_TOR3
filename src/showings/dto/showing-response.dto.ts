import { ApiProperty } from '@nestjs/swagger';

export class ShowingResponseDto {
  @ApiProperty({ example: '67570a1b2c3d4e5f6a7b8c9f' })
  id: string;

  @ApiProperty({ example: 'Inception' })
  filmTitle: string;

  @ApiProperty({ example: 'IMAX 3D' })
  hallName: string;

  @ApiProperty({ example: '2027-12-01T18:00:00.000Z' })
  startsAt: string;

  @ApiProperty({ example: 25000 })
  price: number;
}

export class ShowingSeatStatusDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;

  @ApiProperty({ example: false })
  isBooked: boolean;
}
