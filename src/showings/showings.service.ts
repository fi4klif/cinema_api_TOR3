import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import {
  Showing,
  ShowingDocument,
  ShowingSeat,
} from './schemas/showing.schema';
import { Film, FilmDocument } from '../films/schemas/film.schema';
import { Hall, HallDocument } from '../halls/schemas/hall.schema';
import { CreateShowingDto } from './dto/create-showing.dto';
import { GetShowingsQueryDto } from './dto/get-showings-query.dto';
import { PaginatedShowingsResponseDto } from './dto/paginated-showings-response.dto';
import {
  ShowingResponseDto,
  ShowingSeatStatusDto,
} from './dto/showing-response.dto';

type PopulatedShowing = Omit<ShowingDocument, 'film' | 'hall'> & {
  film: { _id: Types.ObjectId; title: string };
  hall: { _id: Types.ObjectId; name: string };
};

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
    @InjectModel(Film.name) private readonly filmModel: Model<FilmDocument>,
    @InjectModel(Hall.name) private readonly hallModel: Model<HallDocument>,
  ) {}

  async create(
    createShowingDto: CreateShowingDto,
  ): Promise<ShowingResponseDto> {
    const film = await this.filmModel.findById(createShowingDto.filmId).exec();
    if (!film) {
      throw new BadRequestException(
        `Film with ID ${createShowingDto.filmId} not found`,
      );
    }

    const hall = await this.hallModel.findById(createShowingDto.hallId).exec();
    if (!hall) {
      throw new BadRequestException(
        `Hall with ID ${createShowingDto.hallId} not found`,
      );
    }

    const showingDate = new Date(createShowingDto.startsAt);
    if (
      Number.isNaN(showingDate.getTime()) ||
      showingDate.getTime() <= Date.now()
    ) {
      throw new BadRequestException(
        'startsAt must be a valid future ISO 8601 date',
      );
    }

    const seats: ShowingSeat[] = [];
    for (let r = 1; r <= hall.rows; r++) {
      for (let s = 1; s <= hall.seatsPerRow; s++) {
        seats.push({ row: r, seat: s, bookingId: null });
      }
    }

    const created = await this.showingModel.create({
      film: film._id,
      hall: hall._id,
      startsAt: showingDate,
      price: createShowingDto.price,
      seats,
      bookings: [],
    });

    return {
      id: created._id.toString(),
      filmTitle: film.title,
      hallName: hall.name,
      startsAt: created.startsAt.toISOString(),
      price: created.price,
    };
  }

  async findAll(
    query: GetShowingsQueryDto,
  ): Promise<PaginatedShowingsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const filter: FilterQuery<ShowingDocument> = {};

    if (query.filmId) {
      filter.film = new Types.ObjectId(query.filmId);
    }

    if (query.date) {
      const start = new Date(`${query.date}T00:00:00.000Z`);
      const end = new Date(`${query.date}T23:59:59.999Z`);
      filter.startsAt = { $gte: start, $lte: end };
    }

    const sortDirection = query.sort === 'desc' ? -1 : 1;

    const [docs, total] = await Promise.all([
      this.showingModel
        .find(filter)
        .select('-seats -bookings')
        .sort({ startsAt: sortDirection, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate<{ film: { _id: Types.ObjectId; title: string } }>(
          'film',
          'title',
        )
        .populate<{ hall: { _id: Types.ObjectId; name: string } }>(
          'hall',
          'name',
        )
        .exec(),
      this.showingModel.countDocuments(filter).exec(),
    ]);

    const items: ShowingResponseDto[] = (
      docs as unknown as PopulatedShowing[]
    ).map((showing) => ({
      id: showing._id.toString(),
      filmTitle: showing.film.title,
      hallName: showing.hall.name,
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
    }));

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<ShowingResponseDto> {
    const showing = (await this.showingModel
      .findById(id)
      .select('-seats -bookings')
      .populate<{ film: { _id: Types.ObjectId; title: string } }>(
        'film',
        'title',
      )
      .populate<{ hall: { _id: Types.ObjectId; name: string } }>('hall', 'name')
      .exec()) as unknown as PopulatedShowing | null;

    if (!showing) {
      throw new NotFoundException(`Showing with ID ${id} not found`);
    }

    return {
      id: showing._id.toString(),
      filmTitle: showing.film.title,
      hallName: showing.hall.name,
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
    };
  }

  async remove(id: string): Promise<void> {
    const showing = await this.showingModel
      .findById(id)
      .select('bookings')
      .exec();
    if (!showing) {
      throw new NotFoundException(`Showing with ID ${id} not found`);
    }

    if (showing.bookings.length > 0) {
      throw new ConflictException(
        'Cannot delete showing: it has active bookings',
      );
    }

    await this.showingModel.findByIdAndDelete(id).exec();
  }

  async getSeats(showingId: string): Promise<ShowingSeatStatusDto[]> {
    const showing = await this.showingModel
      .findById(showingId)
      .select('seats')
      .exec();
    if (!showing) {
      throw new NotFoundException(`Showing with ID ${showingId} not found`);
    }

    return showing.seats.map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      isBooked: seat.bookingId !== null,
    }));
  }
}
