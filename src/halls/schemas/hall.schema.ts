import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type HallDocument = HydratedDocument<Hall>;

@Schema({ collection: 'halls', versionKey: false })
export class Hall {
  @Prop({ type: String, required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: Number, required: true, min: 1 })
  rows: number;

  @Prop({ type: Number, required: true, min: 1 })
  seatsPerRow: number;
}

export const HallSchema = SchemaFactory.createForClass(Hall);
