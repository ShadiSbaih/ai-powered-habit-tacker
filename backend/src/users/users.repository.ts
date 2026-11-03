import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../database/schemas/user.schema';

@Injectable()
export class UsersRepository {
  constructor(@InjectModel(User.name) private readonly model: Model<User>) {}

  findByEmail(email: string, withPassword = false): Promise<UserDocument | null> {
    const query = this.model.findOne({ email: email.toLowerCase() });
    if (withPassword) query.select('+password');
    return query.exec() as Promise<UserDocument | null>;
  }

  findById(id: string): Promise<UserDocument | null> {
    return this.model.findById(id).exec() as Promise<UserDocument | null>;
  }

  create(input: Partial<User>): Promise<UserDocument> {
    return this.model.create(input) as Promise<UserDocument>;
  }

  updateProfile(
    id: string,
    update: Partial<Pick<User, 'name' | 'avatar' | 'morningMotivation'>>,
  ): Promise<UserDocument | null> {
    return this.model
      .findOneAndUpdate({ _id: id }, { $set: update }, { new: true, runValidators: true })
      .exec() as Promise<UserDocument | null>;
  }
}
