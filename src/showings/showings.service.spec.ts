import { describe, expect, it, jest } from '@jest/globals';
import { Model } from 'mongoose';
import { ShowingDocument } from './schemas/showing.schema';
import { FilmDocument } from '../films/schemas/film.schema';
import { HallDocument } from '../halls/schemas/hall.schema';
import { ShowingsService } from './showings.service';

describe('ShowingsService pagination', () => {
  it('applies database pagination and sorts equal startsAt values by _id', async () => {
    const execFindMock = jest
      .fn<() => Promise<unknown[]>>()
      .mockResolvedValue([]);
    const queryChain = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      populate: jest.fn().mockReturnThis(),
      exec: execFindMock,
    };
    const execCountMock = jest.fn<() => Promise<number>>().mockResolvedValue(0);

    const showingModel = {
      find: jest.fn().mockReturnValue(queryChain),
      countDocuments: jest.fn().mockReturnValue({ exec: execCountMock }),
    } as unknown as Model<ShowingDocument>;

    const filmModel = {} as Model<FilmDocument>;
    const hallModel = {} as Model<HallDocument>;
    const service = new ShowingsService(showingModel, filmModel, hallModel);

    await expect(
      service.findAll({ page: 2, limit: 5, sort: 'desc' }),
    ).resolves.toEqual({
      items: [],
      total: 0,
      page: 2,
      limit: 5,
    });
    expect(queryChain.sort).toHaveBeenCalledWith({ startsAt: -1, _id: 1 });
    expect(queryChain.skip).toHaveBeenCalledWith(5);
    expect(queryChain.limit).toHaveBeenCalledWith(5);
  });
});
