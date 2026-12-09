import { describe, expect, it, jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { FilmDocument } from './schemas/film.schema';
import { ShowingDocument } from '../showings/schemas/showing.schema';
import { FilmsService } from './films.service';

describe('FilmsService', () => {
  const objectId = new Types.ObjectId();
  const filmDoc = {
    _id: objectId,
    title: 'Test Film',
    durationMinutes: 120,
    releaseYear: 2027,
  } as unknown as FilmDocument;

  it('returns 404 when a film does not exist', async () => {
    const execMock = jest
      .fn<() => Promise<FilmDocument | null>>()
      .mockResolvedValue(null);
    const filmModel = {
      findById: jest.fn().mockReturnValue({ exec: execMock }),
    } as unknown as Model<FilmDocument>;
    const showingModel = {} as Model<ShowingDocument>;
    const service = new FilmsService(filmModel, showingModel);

    await expect(service.findOne(objectId.toString())).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns 409 instead of deleting when showings exist', async () => {
    const execMock = jest
      .fn<() => Promise<FilmDocument | null>>()
      .mockResolvedValue(filmDoc);
    const existsMock = jest
      .fn<() => Promise<{ _id: Types.ObjectId } | null>>()
      .mockResolvedValue({ _id: new Types.ObjectId() });
    const filmModel = {
      findById: jest.fn().mockReturnValue({ exec: execMock }),
      findByIdAndDelete: jest.fn(),
    } as unknown as Model<FilmDocument>;
    const showingModel = {
      exists: existsMock,
    } as unknown as Model<ShowingDocument>;
    const service = new FilmsService(filmModel, showingModel);

    await expect(service.remove(objectId.toString())).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(filmModel.findByIdAndDelete).not.toHaveBeenCalled();
  });
});
