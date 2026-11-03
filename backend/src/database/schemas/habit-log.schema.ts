import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type HabitLogDocument = HydratedDocument<HabitLog>;

@Schema({ timestamps: true })
export class HabitLog {
  createdAt!: Date;
  updatedAt!: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Habit', required: true, index: true })
  habitId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  completedDate!: string;

  @Prop({ default: '' })
  notes!: string;
}

export const HabitLogSchema = SchemaFactory.createForClass(HabitLog);
HabitLogSchema.index(
  { userId: 1, habitId: 1, completedDate: 1 },
  { unique: true },
);
