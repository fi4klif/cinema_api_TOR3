import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  EmbeddedBooking,
  Showing,
  ShowingDocument,
} from '../showings/schemas/showing.schema';
import { Hall, HallDocument } from '../halls/schemas/hall.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingResponseDto } from './dto/booking-response.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
    @InjectModel(Hall.name) private readonly hallModel: Model<HallDocument>,
  ) {}

  async create(
    showingId: string,
    createBookingDto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    const showing = await this.showingModel
      .findById(showingId)
      .select('hall price')
      .exec();

    if (!showing) {
      throw new NotFoundException(`Showing with ID ${showingId} not found`);
    }

    const hall = await this.hallModel.findById(showing.hall).exec();
    if (!hall) {
      throw new NotFoundException(
        `Hall with ID ${showing.hall.toString()} not found`,
      );
    }

    for (const seat of createBookingDto.seats) {
      if (seat.row > hall.rows || seat.seat > hall.seatsPerRow) {
        throw new BadRequestException(
          `Seat row ${seat.row}, seat ${seat.seat} exceeds hall dimensions (${hall.rows}x${hall.seatsPerRow})`,
        );
      }
    }

    const bookingId = new Types.ObjectId();
    const totalPrice = showing.price * createBookingDto.seats.length;
    const createdAt = new Date();
    const bookedSeats = createBookingDto.seats.map((s) => ({
      row: s.row,
      seat: s.seat,
    }));

    const filter = {
      _id: new Types.ObjectId(showingId),
      $and: bookedSeats.map((s) => ({
        seats: {
          $elemMatch: { row: s.row, seat: s.seat, bookingId: null },
        },
      })),
    };

    const update = {
      $set: { 'seats.$[target].bookingId': bookingId },
      $push: {
        bookings: {
          _id: bookingId,
          seats: bookedSeats,
          totalPrice,
          createdAt,
        },
      },
    };

    const options = {
      arrayFilters: [
        {
          $or: bookedSeats.map((s) => ({
            'target.row': s.row,
            'target.seat': s.seat,
          })),
        },
      ],
    };

    const result = await this.showingModel
      .updateOne(filter, update, options)
      .exec();

    if (result.matchedCount === 0) {
      throw new ConflictException('One or more seats are already booked');
    }

    const embeddedBooking: EmbeddedBooking = {
      _id: bookingId,
      seats: bookedSeats,
      totalPrice,
      createdAt,
    };

    return BookingResponseDto.fromEmbedded(embeddedBooking);
  }

  async findAll(): Promise<BookingResponseDto[]> {
    const showings = await this.showingModel.find().select('bookings').exec();
    return showings.flatMap((showing) =>
      showing.bookings.map((booking) =>
        BookingResponseDto.fromEmbedded(booking),
      ),
    );
  }

  async findByShowing(showingId: string): Promise<BookingResponseDto[]> {
    const showing = await this.showingModel
      .findById(showingId)
      .select('bookings')
      .exec();
    if (!showing) {
      throw new NotFoundException(`Showing with ID ${showingId} not found`);
    }
    return showing.bookings.map((booking) =>
      BookingResponseDto.fromEmbedded(booking),
    );
  }

  async remove(id: string): Promise<void> {
    const bookingObjectId = new Types.ObjectId(id);

    const result = await this.showingModel
      .updateOne(
        { 'bookings._id': bookingObjectId },
        {
          $set: { 'seats.$[target].bookingId': null },
          $pull: { bookings: { _id: bookingObjectId } },
        },
        {
          arrayFilters: [{ 'target.bookingId': bookingObjectId }],
        },
      )
      .exec();

    if (result.matchedCount === 0) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }
  }
}
