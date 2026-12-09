import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShowingsService } from './showings.service';
import { ShowingsController } from './showings.controller';
import { Showing, ShowingSchema } from './schemas/showing.schema';
import { Film, FilmSchema } from '../films/schemas/film.schema';
import { Hall, HallSchema } from '../halls/schemas/hall.schema';
import { BookingsModule } from '../bookings/bookings.module';

@Module({
  imports: [
    BookingsModule,
    MongooseModule.forFeature([
      { name: Showing.name, schema: ShowingSchema },
      { name: Film.name, schema: FilmSchema },
      { name: Hall.name, schema: HallSchema },
    ]),
  ],
  controllers: [ShowingsController],
  providers: [ShowingsService],
  exports: [ShowingsService],
})
export class ShowingsModule {}
