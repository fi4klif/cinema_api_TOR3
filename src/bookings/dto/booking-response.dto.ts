import { ApiProperty } from '@nestjs/swagger';
import { EmbeddedBooking } from '../../showings/schemas/showing.schema';
import { SeatSelectionDto } from './create-booking.dto';

export class BookingResponseDto {
  @ApiProperty({ example: '67570a1b2c3d4e5f6a7b8ca0' })
  id: string;

  @ApiProperty({ type: [SeatSelectionDto] })
  seats: SeatSelectionDto[];

  @ApiProperty({ example: 50000 })
  totalPrice: number;

  @ApiProperty({ example: '2026-12-09T10:00:00.000Z' })
  createdAt: string;

  static fromEmbedded(booking: EmbeddedBooking): BookingResponseDto {
    const dto = new BookingResponseDto();
    dto.id = booking._id.toString();
    dto.seats = booking.seats.map((s) => ({ row: s.row, seat: s.seat }));
    dto.totalPrice = booking.totalPrice;
    dto.createdAt =
      booking.createdAt instanceof Date
        ? booking.createdAt.toISOString()
        : new Date(booking.createdAt).toISOString();
    return dto;
  }
}
