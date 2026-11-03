import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator';
import type { AuthenticatedUser } from '../common/auth/authenticated-user';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateHabitDto } from './dto/create-habit.dto';
import { ReorderHabitsDto } from './dto/reorder-habits.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { HabitsService } from './habits.service';

@Controller('habits')
@UseGuards(JwtAuthGuard)
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('includeArchived') includeArchived?: string,
  ) {
    return this.habitsService.findForUser(user._id, includeArchived === 'true');
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: CreateHabitDto,
  ) {
    return this.habitsService.create(user._id, input);
  }

  @Put('reorder')
  reorder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: ReorderHabitsDto,
  ) {
    return this.habitsService.reorder(user._id, input.order);
  }

  @Put(':id/archive')
  toggleArchive(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.habitsService.toggleArchive(user._id, id);
  }

  @Put(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() input: UpdateHabitDto,
  ) {
    return this.habitsService.update(user._id, id, input);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.habitsService.remove(user._id, id);
  }
}
