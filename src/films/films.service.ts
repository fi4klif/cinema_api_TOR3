import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Film, FilmDocument } from './schemas/film.schema';
import { Showing, ShowingDocument } from '../showings/schemas/showing.schema';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';

@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name) private readonly filmModel: Model<FilmDocument>,
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
  ) {}

  async create(createFilmDto: CreateFilmDto): Promise<FilmResponseDto> {
    const created = await this.filmModel.create({
      title: createFilmDto.title,
      durationMinutes: createFilmDto.durationMinutes,
      releaseYear: createFilmDto.releaseYear,
    });
    return FilmResponseDto.fromDocument(created);
  }

  async findAll(): Promise<FilmResponseDto[]> {
    const films = await this.filmModel.find().exec();
    return films.map((film) => FilmResponseDto.fromDocument(film));
  }

  async findOne(id: string): Promise<FilmResponseDto> {
    const film = await this.filmModel.findById(id).exec();
    if (!film) {
      throw new NotFoundException(`Film with ID ${id} not found`);
    }
    return FilmResponseDto.fromDocument(film);
  }

  async update(
    id: string,
    updateFilmDto: UpdateFilmDto,
  ): Promise<FilmResponseDto> {
    const updated = await this.filmModel
      .findByIdAndUpdate(id, updateFilmDto, { new: true, runValidators: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Film with ID ${id} not found`);
    }
    return FilmResponseDto.fromDocument(updated);
  }

  async remove(id: string): Promise<void> {
    const film = await this.filmModel.findById(id).exec();
    if (!film) {
      throw new NotFoundException(`Film with ID ${id} not found`);
    }

    const hasShowings = await this.showingModel.exists({
      film: new Types.ObjectId(id),
    });
    if (hasShowings) {
      throw new ConflictException('Cannot delete film: it has active showings');
    }

    await this.filmModel.findByIdAndDelete(id).exec();
  }
}
