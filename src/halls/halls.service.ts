import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Hall, HallDocument } from './schemas/hall.schema';
import { Showing, ShowingDocument } from '../showings/schemas/showing.schema';
import { CreateHallDto } from './dto/create-hall.dto';
import {
  HallResponseDto,
  HallSeatDto,
  HallWithSeatsResponseDto,
} from './dto/hall-response.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name) private readonly hallModel: Model<HallDocument>,
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
  ) {}

  async create(createHallDto: CreateHallDto): Promise<HallResponseDto> {
    try {
      const created = await this.hallModel.create({
        name: createHallDto.name,
        rows: createHallDto.rows,
        seatsPerRow: createHallDto.seatsPerRow,
      });
      return HallResponseDto.fromDocument(created);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: unknown }).code === 11000
      ) {
        throw new ConflictException(
          `Hall with name "${createHallDto.name}" already exists`,
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<HallResponseDto[]> {
    const halls = await this.hallModel.find().exec();
    return halls.map((hall) => HallResponseDto.fromDocument(hall));
  }

  async findOne(id: string): Promise<HallWithSeatsResponseDto> {
    const hall = await this.hallModel.findById(id).exec();
    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    const seats: HallSeatDto[] = [];
    for (let r = 1; r <= hall.rows; r++) {
      for (let s = 1; s <= hall.seatsPerRow; s++) {
        seats.push({ row: r, seat: s });
      }
    }

    return HallWithSeatsResponseDto.fromDocumentWithSeats(hall, seats);
  }

  async remove(id: string): Promise<void> {
    const hall = await this.hallModel.findById(id).exec();
    if (!hall) {
      throw new NotFoundException(`Hall with ID ${id} not found`);
    }

    const hasShowings = await this.showingModel.exists({
      hall: new Types.ObjectId(id),
    });
    if (hasShowings) {
      throw new ConflictException('Cannot delete hall: it has active showings');
    }

    await this.hallModel.findByIdAndDelete(id).exec();
  }
}
