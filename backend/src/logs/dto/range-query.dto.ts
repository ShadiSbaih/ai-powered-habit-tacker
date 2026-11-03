import { Matches } from 'class-validator';
import type { RangeQuery } from '@habit-tracker/contracts';

export class RangeQueryDto implements RangeQuery {
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  start!: `${number}-${number}-${number}`;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  end!: `${number}-${number}-${number}`;
}
