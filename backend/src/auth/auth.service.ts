import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import type { AuthResponse, User as UserContract } from '@habit-tracker/contracts';
import { UsersRepository } from '../users/users.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(input: RegisterDto): Promise<AuthResponse> {
    const email = input.email.trim().toLowerCase();
    if (await this.usersRepository.findByEmail(email)) {
      throw new BadRequestException('Email already registered');
    }

    try {
      const user = await this.usersRepository.create({
        name: input.name.trim(),
        email,
        password: await bcrypt.hash(input.password, 10),
        avatar: input.name.trim().charAt(0).toUpperCase(),
      });
      return { user: this.toUser(user), token: await this.signToken(user._id.toString()) };
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new BadRequestException('Email already registered');
      }
      throw error;
    }
  }

  async login(input: LoginDto): Promise<AuthResponse> {
    const user = await this.usersRepository.findByEmail(
      input.email.trim().toLowerCase(),
      true,
    );
    if (!user || !(await bcrypt.compare(input.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return { user: this.toUser(user), token: await this.signToken(user._id.toString()) };
  }

  currentUser(user: UserContract): { user: UserContract } {
    return { user };
  }

  async updateProfile(
    userId: string,
    input: UpdateProfileDto,
  ): Promise<{ user: UserContract }> {
    const update: { name?: string; avatar?: string; morningMotivation?: boolean } = {};
    if (input.name !== undefined) {
      update.name = input.name.trim();
      update.avatar = update.name.charAt(0).toUpperCase();
    }
    if (input.morningMotivation !== undefined) {
      update.morningMotivation = input.morningMotivation;
    }
    const user = await this.usersRepository.updateProfile(userId, update);
    if (!user) throw new UnauthorizedException('User no longer exists');
    return { user: this.toUser(user) };
  }

  private async signToken(id: string): Promise<string> {
    const expiresIn = this.config.get<string>('JWT_EXPIRES_IN', '30d') as JwtSignOptions['expiresIn'];
    return this.jwtService.signAsync({ id }, { expiresIn });
  }

  private toUser(user: {
    _id: { toString(): string };
    name: string;
    email: string;
    avatar: string;
    morningMotivation: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): UserContract {
    return {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      morningMotivation: user.morningMotivation,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
  }
}
