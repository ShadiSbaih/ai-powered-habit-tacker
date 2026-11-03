import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AIInsight, AIInsightDocument } from '../database/schemas/ai-insight.schema';

@Injectable()
export class AIInsightsRepository {
  constructor(@InjectModel(AIInsight.name) private readonly model: Model<AIInsight>) {}

  create(
    userId: string,
    type: AIInsight['type'],
    content: string,
    meta: Record<string, unknown> = {},
  ): Promise<AIInsightDocument> {
    return this.model.create({
      userId: new Types.ObjectId(userId),
      type,
      content,
      meta,
    }) as Promise<AIInsightDocument>;
  }
}
