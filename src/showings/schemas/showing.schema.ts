import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Film } from '../../films/schemas/film.schema';
import { Hall } from '../../halls/schemas/hall.schema';

@Schema({ _id: false, versionKey: false })
export class ShowingSeat {
  @Prop({ type: Number, required: true, min: 1 })
  row: number;

  @Prop({ type: Number, required: true, min: 1 })
  seat: number;

  @Prop({ type: Types.ObjectId, default: null })
  bookingId: Types.ObjectId | null;
}

export const ShowingSeatSchema = SchemaFactory.createForClass(ShowingSeat);

@Schema({ _id: false, versionKey: false })
export class BookedSeatItem {
  @Prop({ type: Number, required: true, min: 1 })
  row: number;

  @Prop({ type: Number, required: true, min: 1 })
  seat: number;
}

export const BookedSeatItemSchema =
  SchemaFactory.createForClass(BookedSeatItem);

@Schema({ versionKey: false })
export class EmbeddedBooking {
  @Prop({ type: Types.ObjectId, required: true })
  _id: Types.ObjectId;

  @Prop({ type: [BookedSeatItemSchema], required: true })
  seats: BookedSeatItem[];

  @Prop({ type: Number, required: true, min: 0 })
  totalPrice: number;

  @Prop({ type: Date, required: true })
  createdAt: Date;
}

export const EmbeddedBookingSchema =
  SchemaFactory.createForClass(EmbeddedBooking);

export type ShowingDocument = HydratedDocument<Showing>;

@Schema({ collection: 'showings', versionKey: false })
export class Showing {
  @Prop({ type: Types.ObjectId, ref: Film.name, required: true })
  film: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Hall.name, required: true })
  hall: Types.ObjectId;

  @Prop({ type: Date, required: true })
  startsAt: Date;

  @Prop({ type: Number, required: true, min: 1 })
  price: number;

  @Prop({ type: [ShowingSeatSchema], default: [] })
  seats: ShowingSeat[];

  @Prop({ type: [EmbeddedBookingSchema], default: [] })
  bookings: EmbeddedBooking[];
}

export const ShowingSchema = SchemaFactory.createForClass(Showing);
