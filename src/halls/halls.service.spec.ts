import { describe, expect, it, jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { HallDocument } from './schemas/hall.schema';
import { ShowingDocument } from '../showings/schemas/showing.schema';
import { HallsService } from './halls.service';

describe('HallsService', () => {
  const objectId = new Types.ObjectId();
  const hallDoc = {
    _id: objectId,
    name: 'Test Hall',
    rows: 3,
    seatsPerRow: 4,
  } as unknown as HallDocument;

  it('returns 404 for an unknown hall', async () => {
    const execMock = jest
      .fn<() => Promise<HallDocument | null>>()
      .mockResolvedValue(null);
    const hallModel = {
      findById: jest.fn().mockReturnValue({ exec: execMock }),
    } as unknown as Model<HallDocument>;
    const showingModel = {} as Model<ShowingDocument>;
    const service = new HallsService(hallModel, showingModel);

    await expect(service.findOne(objectId.toString())).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('generates the complete seat matrix', async () => {
    const execMock = jest
      .fn<() => Promise<HallDocument | null>>()
      .mockResolvedValue(hallDoc);
    const hallModel = {
      findById: jest.fn().mockReturnValue({ exec: execMock }),
    } as unknown as Model<HallDocument>;
    const showingModel = {} as Model<ShowingDocument>;
    const service = new HallsService(hallModel, showingModel);

    const result = await service.findOne(objectId.toString());
    expect(result.seats).toHaveLength(12);
    expect(result.seats[11]).toEqual({ row: 3, seat: 4 });
  });

  it('blocks deletion when the hall has showings', async () => {
    const execMock = jest
      .fn<() => Promise<HallDocument | null>>()
      .mockResolvedValue(hallDoc);
    const existsMock = jest
      .fn<() => Promise<{ _id: Types.ObjectId } | null>>()
      .mockResolvedValue({ _id: new Types.ObjectId() });
    const hallModel = {
      findById: jest.fn().mockReturnValue({ exec: execMock }),
      findByIdAndDelete: jest.fn(),
    } as unknown as Model<HallDocument>;
    const showingModel = {
      exists: existsMock,
    } as unknown as Model<ShowingDocument>;
    const service = new HallsService(hallModel, showingModel);

    await expect(service.remove(objectId.toString())).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(hallModel.findByIdAndDelete).not.toHaveBeenCalled();
  });
});
