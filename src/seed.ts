import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AppModule } from './app.module';
import { Film, FilmDocument } from './films/schemas/film.schema';
import { Hall, HallDocument } from './halls/schemas/hall.schema';
import {
  Showing,
  ShowingDocument,
  ShowingSeat,
} from './showings/schemas/showing.schema';

function buildSeatMatrix(rows: number, seatsPerRow: number): ShowingSeat[] {
  const seats: ShowingSeat[] = [];
  for (let row = 1; row <= rows; row++) {
    for (let seat = 1; seat <= seatsPerRow; seat++) {
      seats.push({ row, seat, bookingId: null });
    }
  }
  return seats;
}

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const filmModel = app.get<Model<FilmDocument>>(getModelToken(Film.name));
    const hallModel = app.get<Model<HallDocument>>(getModelToken(Hall.name));
    const showingModel = app.get<Model<ShowingDocument>>(
      getModelToken(Showing.name),
    );

    const existingFilmsCount = await filmModel.countDocuments().exec();
    const existingHallsCount = await hallModel.countDocuments().exec();
    const existingShowingsCount = await showingModel.countDocuments().exec();

    if (
      existingFilmsCount > 0 ||
      existingHallsCount > 0 ||
      existingShowingsCount > 0
    ) {
      console.log(
        'Database already contains seeded data. Skipping duplicate creation.',
      );
      return;
    }

    const [inception, interstellar] = await filmModel.create([
      {
        title: 'Inception',
        durationMinutes: 148,
        releaseYear: 2010,
      },
      {
        title: 'Interstellar',
        durationMinutes: 169,
        releaseYear: 2014,
      },
    ]);

    const [imaxHall, standardHall] = await hallModel.create([
      {
        name: 'IMAX Laser',
        rows: 5,
        seatsPerRow: 8,
      },
      {
        name: 'Standard Hall 2',
        rows: 4,
        seatsPerRow: 6,
      },
    ]);

    const day1 = new Date('2027-06-10T18:00:00.000Z');
    const day2 = new Date('2027-06-11T20:30:00.000Z');
    const day3 = new Date('2027-06-12T16:00:00.000Z');
    const day4 = new Date('2027-06-13T19:15:00.000Z');

    const [showing1, showing2, showing3, showing4] = await showingModel.create([
      {
        film: inception._id,
        hall: imaxHall._id,
        startsAt: day1,
        price: 25000,
        seats: buildSeatMatrix(imaxHall.rows, imaxHall.seatsPerRow),
        bookings: [],
      },
      {
        film: inception._id,
        hall: standardHall._id,
        startsAt: day2,
        price: 18000,
        seats: buildSeatMatrix(standardHall.rows, standardHall.seatsPerRow),
        bookings: [],
      },
      {
        film: interstellar._id,
        hall: imaxHall._id,
        startsAt: day3,
        price: 28000,
        seats: buildSeatMatrix(imaxHall.rows, imaxHall.seatsPerRow),
        bookings: [],
      },
      {
        film: interstellar._id,
        hall: standardHall._id,
        startsAt: day4,
        price: 20000,
        seats: buildSeatMatrix(standardHall.rows, standardHall.seatsPerRow),
        bookings: [],
      },
    ]);

    const bookingId = new Types.ObjectId();
    const bookedSeats = [
      { row: 2, seat: 4 },
      { row: 2, seat: 5 },
    ];
    const totalPrice = showing1.price * bookedSeats.length;

    await showingModel
      .updateOne(
        {
          _id: showing1._id,
          $and: bookedSeats.map((s) => ({
            seats: {
              $elemMatch: { row: s.row, seat: s.seat, bookingId: null },
            },
          })),
        },
        {
          $set: { 'seats.$[target].bookingId': bookingId },
          $push: {
            bookings: {
              _id: bookingId,
              seats: bookedSeats,
              totalPrice,
              createdAt: new Date(),
            },
          },
        },
        {
          arrayFilters: [
            {
              $or: bookedSeats.map((s) => ({
                'target.row': s.row,
                'target.seat': s.seat,
              })),
            },
          ],
        },
      )
      .exec();

    console.log('Seed completed successfully:');
    console.log(
      `- Films: ${inception.title} (${inception._id}), ${interstellar.title} (${interstellar._id})`,
    );
    console.log(
      `- Halls: ${imaxHall.name} (${imaxHall._id}), ${standardHall.name} (${standardHall._id})`,
    );
    console.log(
      `- Showings: ${showing1._id}, ${showing2._id}, ${showing3._id}, ${showing4._id}`,
    );
    console.log(`- Booking: ${bookingId} on showing ${showing1._id}`);
  } finally {
    await app.close();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
