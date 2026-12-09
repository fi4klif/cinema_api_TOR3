import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type FilmDocument = HydratedDocument<Film>;

@Schema({ collection: 'films', versionKey: false })
export class Film {
  @Prop({ type: String, required: true, trim: true })
  title: string;

  @Prop({ type: Number, required: true, min: 1 })
  durationMinutes: number;

  @Prop({ type: Number, required: true })
  releaseYear: number;
}

export const FilmSchema = SchemaFactory.createForClass(Film);
