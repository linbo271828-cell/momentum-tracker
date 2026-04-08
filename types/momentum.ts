export type DayStatus = 'good' | 'bad';

export type DayRecords = Record<string, DayStatus>;

export type MomentumDerived = {
  momentumValue: number;
  goodStreak: number;
  longestGoodStreak: number;
  totalGoodDays: number;
  totalBadDays: number;
  lastRecordedDay: string | null;
};

export type MomentumState = MomentumDerived & {
  records: DayRecords;
};

export const DEFAULT_MOMENTUM_DERIVED: MomentumDerived = {
  momentumValue: 1,
  goodStreak: 0,
  longestGoodStreak: 0,
  totalGoodDays: 0,
  totalBadDays: 0,
  lastRecordedDay: null,
};

export const DEFAULT_MOMENTUM_STATE: MomentumState = {
  ...DEFAULT_MOMENTUM_DERIVED,
  records: {},
};
