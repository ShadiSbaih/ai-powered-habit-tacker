import { HABIT_CATEGORIES, HABIT_FREQUENCIES } from '@habit-tracker/contracts';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type HabitDocument = HydratedDocument<Habit>;

@Schema({ timestamps: true })
export class Habit {
  createdAt!: Date;
  updatedAt!: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ default: '', trim: true })
  description!: string;

  @Prop({ type: String, enum: HABIT_CATEGORIES, default: 'Other' })
  category!: (typeof HABIT_CATEGORIES)[number];

  @Prop({ type: String, enum: HABIT_FREQUENCIES, default: 'daily' })
  frequency!: (typeof HABIT_FREQUENCIES)[number];

  @Prop({ default: 7, min: 1, max: 7 })
  targetDays!: number;

  @Prop({ default: '#6366f1' })
  color!: string;

  @Prop({ default: '✨' })
  icon!: string;

  @Prop({ default: false })
  isArchived!: boolean;

  @Prop({ default: 0 })
  order!: number;
}

export const HabitSchema = SchemaFactory.createForClass(Habit);
