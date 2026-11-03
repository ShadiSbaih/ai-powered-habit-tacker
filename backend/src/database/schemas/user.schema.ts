import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({
  timestamps: true,
  toJSON: {
    transform: (_document, result: Record<string, unknown>) => {
      delete result.password;
      return result;
    },
  },
})
export class User {
  createdAt!: Date;
  updatedAt!: Date;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true, minlength: 6, select: false })
  password!: string;

  @Prop({ default: '' })
  avatar!: string;

  @Prop({ default: false })
  morningMotivation!: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
