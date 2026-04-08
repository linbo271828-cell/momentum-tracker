import AsyncStorage from '@react-native-async-storage/async-storage';

import { createDefaultState, createStateFromRecords, sanitizeRecords } from '@/lib/momentum';
import type { DayRecords, MomentumState } from '@/types/momentum';

const STORAGE_KEY = '@momentum-tracker/state-v1';

type StoredPayload = {
  records?: DayRecords;
};

export async function loadMomentumState(): Promise<MomentumState> {
  try {
    const rawValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (!rawValue) {
      return createDefaultState();
    }

    const parsed = JSON.parse(rawValue) as StoredPayload;
    const records = sanitizeRecords(parsed.records);
    return createStateFromRecords(records);
  } catch {
    return createDefaultState();
  }
}

export async function saveMomentumState(state: MomentumState) {
  const payload: StoredPayload = {
    records: state.records,
  };

  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    throw new Error('Failed to save momentum state');
  }
}
