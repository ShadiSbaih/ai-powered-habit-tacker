import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type AIInsightDocument = HydratedDocument<AIInsight>;

@Schema({ timestamps: true })
export class AIInsight {
  createdAt!: Date;
  updatedAt!: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['weekly', 'suggestion', 'recovery', 'chat', 'morning'],
    required: true,
  })
  type!: 'weekly' | 'suggestion' | 'recovery' | 'chat' | 'morning';

  @Prop({ required: true })
  content!: string;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  meta!: Record<string, unknown>;

  @Prop({ default: Date.now })
  generatedAt!: Date;
}

export const AIInsightSchema = SchemaFactory.createForClass(AIInsight);
