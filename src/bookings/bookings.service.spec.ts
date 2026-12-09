import { describe, expect, it, jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Model, Types, UpdateWriteOpResult } from 'mongoose';
import { ShowingDocument } from '../showings/schemas/showing.schema';
import { HallDocument } from '../halls/schemas/hall.schema';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  const showingId = new Types.ObjectId().toString();
  const hallId = new Types.ObjectId();

  it('returns 404 when the showing is missing', async () => {
    const execMock = jest
      .fn<() => Promise<ShowingDocument | null>>()
      .mockResolvedValue(null);
    const showingModel = {
      findById: jest
        .fn()
        .mockReturnValue({
          select: jest.fn().mockReturnValue({ exec: execMock }),
        }),
    } as unknown as Model<ShowingDocument>;
    const hallModel = {} as Model<HallDocument>;
    const service = new BookingsService(showingModel, hallModel);

    await expect(
      service.create(showingId, { seats: [{ row: 1, seat: 1 }] }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns 400 when seat exceeds hall dimensions', async () => {
    const showingExec = jest
      .fn<() => Promise<{ hall: Types.ObjectId; price: number } | null>>()
      .mockResolvedValue({ hall: hallId, price: 25000 });
    const hallExec = jest
      .fn<() => Promise<{ rows: number; seatsPerRow: number } | null>>()
      .mockResolvedValue({ rows: 5, seatsPerRow: 10 });

    const showingModel = {
      findById: jest
        .fn()
        .mockReturnValue({
          select: jest.fn().mockReturnValue({ exec: showingExec }),
        }),
      updateOne: jest.fn(),
    } as unknown as Model<ShowingDocument>;
    const hallModel = {
      findById: jest.fn().mockReturnValue({ exec: hallExec }),
    } as unknown as Model<HallDocument>;

    const service = new BookingsService(showingModel, hallModel);

    await expect(
      service.create(showingId, { seats: [{ row: 6, seat: 1 }] }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(showingModel.updateOne).not.toHaveBeenCalled();
  });

  it('returns 409 when matchedCount is 0 due to already booked seats', async () => {
    const showingExec = jest
      .fn<() => Promise<{ hall: Types.ObjectId; price: number } | null>>()
      .mockResolvedValue({ hall: hallId, price: 25000 });
    const hallExec = jest
      .fn<() => Promise<{ rows: number; seatsPerRow: number } | null>>()
      .mockResolvedValue({ rows: 10, seatsPerRow: 15 });
    const updateExec = jest
      .fn<() => Promise<UpdateWriteOpResult>>()
      .mockResolvedValue({
        acknowledged: true,
        matchedCount: 0,
        modifiedCount: 0,
        upsertedCount: 0,
        upsertedId: null,
      });

    const showingModel = {
      findById: jest
        .fn()
        .mockReturnValue({
          select: jest.fn().mockReturnValue({ exec: showingExec }),
        }),
      updateOne: jest.fn().mockReturnValue({ exec: updateExec }),
    } as unknown as Model<ShowingDocument>;
    const hallModel = {
      findById: jest.fn().mockReturnValue({ exec: hallExec }),
    } as unknown as Model<HallDocument>;

    const service = new BookingsService(showingModel, hallModel);

    await expect(
      service.create(showingId, { seats: [{ row: 1, seat: 1 }] }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
