import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../common/auth/authenticated-user';
import { CurrentUser } from '../common/auth/current-user.decorator';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateLogDto } from './dto/create-log.dto';
import { RangeQueryDto } from './dto/range-query.dto';
import { LogsService } from './logs.service';

@Controller('logs')
@UseGuards(JwtAuthGuard)
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Post()
  markComplete(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: CreateLogDto,
  ) {
    return this.logsService.markComplete(user._id, input.habitId, input.date);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  unmarkComplete(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: CreateLogDto,
  ) {
    return this.logsService.unmarkComplete(user._id, input.habitId, input.date);
  }

  @Get('today')
  getToday(@CurrentUser() user: AuthenticatedUser) {
    return this.logsService.getToday(user._id);
  }

  @Get('range')
  getRange(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: RangeQueryDto,
  ) {
    return this.logsService.getRange(user._id, query.start, query.end);
  }

  @Get('heatmap')
  getHeatmap(@CurrentUser() user: AuthenticatedUser) {
    return this.logsService.getHeatmap(user._id);
  }

  @Get('stats')
  getAllStats(@CurrentUser() user: AuthenticatedUser) {
    return this.logsService.getAllStats(user._id);
  }

  @Get('stats/:habitId')
  getHabitStats(
    @CurrentUser() user: AuthenticatedUser,
    @Param('habitId', ParseObjectIdPipe) habitId: string,
  ) {
    return this.logsService.getHabitStats(user._id, habitId);
  }
}
