import { sortDateKeys } from '@/lib/dates';
import {
  type DayRecords,
  DEFAULT_MOMENTUM_DERIVED,
  type MomentumDerived,
  type MomentumState,
} from '@/types/momentum';

// Physics model: pushing a heavy ball.
// Each consecutive good day applies slightly more force than the last (exponential build-up),
// but the very first push is tiny (0.1). Bad days are constant friction that always
// slows the ball by the same fixed amount, regardless of speed.
const BAD_DAY_DECREASE = 1;
// No floor — bad days can push momentum below zero (the ball rolls backward).
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function goodDayIncrease(streak: number): number {
  // Streak 1 → +0.1, streak 2 → +0.2, streak 3 → +0.4, streak 7 → +6.4 …
  return parseFloat((0.1 * 2 ** (streak - 1)).toFixed(4));
}

export function recalculateFromRecords(records: DayRecords): MomentumDerived {
  const dateKeys = sortDateKeys(Object.keys(records));

  let momentumValue = 1; // starting value per spec
  let goodStreak = 0;
  let longestGoodStreak = 0;
  let totalGoodDays = 0;
  let totalBadDays = 0;

  for (const dateKey of dateKeys) {
    const status = records[dateKey];
    if (status === 'good') {
      goodStreak += 1;
      totalGoodDays += 1;
      momentumValue += goodDayIncrease(goodStreak);
      longestGoodStreak = Math.max(longestGoodStreak, goodStreak);
      continue;
    }

    goodStreak = 0;
    totalBadDays += 1;
    momentumValue -= BAD_DAY_DECREASE;
  }

  return {
    momentumValue,
    goodStreak,
    longestGoodStreak,
    totalGoodDays,
    totalBadDays,
    lastRecordedDay: dateKeys.at(-1) ?? null,
  };
}

export function createStateFromRecords(records: DayRecords): MomentumState {
  return {
    records,
    ...recalculateFromRecords(records),
  };
}

export function sanitizeRecords(value: unknown): DayRecords {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const safeRecords: DayRecords = {};

  for (const [key, rawStatus] of Object.entries(value)) {
    if (DATE_KEY_PATTERN.test(key) && (rawStatus === 'good' || rawStatus === 'bad')) {
      safeRecords[key] = rawStatus;
    }
  }

  return safeRecords;
}

export function createDefaultState(): MomentumState {
  return {
    records: {},
    ...DEFAULT_MOMENTUM_DERIVED,
  };
}

/**
 * Format momentum value for display.
 * Shows up to 1 decimal place, but drops the ".0" when the value is a whole number.
 * e.g.  1 → "1",  1.1 → "1.1",  12.4 → "12.4",  100 → "100"
 */
export function formatMomentum(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return rounded % 1 === 0 ? rounded.toFixed(0) : rounded.toFixed(1);
}
