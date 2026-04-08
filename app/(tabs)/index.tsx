import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MomentumBall } from '@/components/momentum-ball';
import { formatDateForDisplay, getMonthGrid, getMonthLabel, getTodayKey } from '@/lib/dates';
import { createStateFromRecords, formatMomentum } from '@/lib/momentum';
import { loadMomentumState, saveMomentumState } from '@/lib/storage';
import { type DayStatus, type MomentumState, DEFAULT_MOMENTUM_STATE } from '@/types/momentum';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getMsUntilNextMidnight() {
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

export default function HomeScreen() {
  const [state, setState] = useState<MomentumState>(DEFAULT_MOMENTUM_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [todayKey, setTodayKey] = useState(() => getTodayKey());

  // Which month the calendar is showing
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());

  // ── data loading ──────────────────────────────────────────────────────────

  const hydrate = useCallback(async () => {
    setIsLoading(true);
    const loadedState = await loadMomentumState();
    setState(loadedState);
    setIsLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  // Advance todayKey at midnight so the app stays accurate without a restart
  useEffect(() => {
    const id = setTimeout(() => setTodayKey(getTodayKey()), getMsUntilNextMidnight() + 1000);
    return () => clearTimeout(id);
  }, [todayKey]);

  // ── derived values ────────────────────────────────────────────────────────

  const todayStatus = state.records[todayKey] ?? null;
  const monthLabel = useMemo(() => getMonthLabel(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthGrid  = useMemo(() => getMonthGrid(viewYear, viewMonth),  [viewYear, viewMonth]);

  const now = new Date();
  const canGoForward =
    viewYear < now.getFullYear() ||
    (viewYear === now.getFullYear() && viewMonth < now.getMonth());

  // ── month navigation ──────────────────────────────────────────────────────

  const goToPrevMonth = () => {
    setViewMonth((m) => {
      if (m === 0) { setViewYear((y) => y - 1); return 11; }
      return m - 1;
    });
  };

  const goToNextMonth = () => {
    if (!canGoForward) return;
    setViewMonth((m) => {
      if (m === 11) { setViewYear((y) => y + 1); return 0; }
      return m + 1;
    });
  };

  // ── data mutation ─────────────────────────────────────────────────────────

  /**
   * Mark (or clear) any date. Passing null removes the entry.
   * Always recalculates the full state from raw records so derived values
   * stay consistent even when editing past entries.
   */
  const handleMarkDay = useCallback(
    async (dateKey: string, status: DayStatus | null) => {
      if (isSaving) return;
      setIsSaving(true);
      const prevState = state;
      try {
        const nextRecords = { ...state.records };
        if (status === null) {
          delete nextRecords[dateKey];
        } else {
          nextRecords[dateKey] = status;
        }
        const nextState = createStateFromRecords(nextRecords);
        setState(nextState);
        await saveMomentumState(nextState);
      } catch {
        setState(prevState);
        Alert.alert('Save failed', 'Could not persist the update. Please try again.');
      } finally {
        setIsSaving(false);
      }
    },
    [isSaving, state],
  );

  /**
   * Tap a calendar day → show an action sheet to mark or clear it.
   * Future dates are blocked.
   */
  const handleDayPress = useCallback(
    (dateKey: string) => {
      if (dateKey > todayKey) {
        Alert.alert('Future date', 'You cannot mark days that haven\'t happened yet.');
        return;
      }

      const current = state.records[dateKey];
      const label = formatDateForDisplay(dateKey);

      const buttons: Parameters<typeof Alert.alert>[2] = [
        {
          text: '🟢  Good Day',
          onPress: () => void handleMarkDay(dateKey, 'good'),
        },
        {
          text: '🔴  Bad Day',
          onPress: () => void handleMarkDay(dateKey, 'bad'),
        },
      ];

      if (current) {
        buttons.push({
          text: 'Clear Entry',
          style: 'destructive',
          onPress: () => void handleMarkDay(dateKey, null),
        });
      }

      buttons.push({ text: 'Cancel', style: 'cancel' });

      Alert.alert(
        label,
        current ? `Currently marked: ${current.toUpperCase()}` : 'No entry yet for this day.',
        buttons,
      );
    },
    [todayKey, state.records, handleMarkDay],
  );

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Momentum Tracker</Text>
      <Text style={styles.subtitle}>Consistency compounds.</Text>

      {/* Animated ball — speed reflects current momentum */}
      <MomentumBall momentumValue={state.momentumValue} />

      {/* Momentum value card */}
      <View style={styles.valueCard}>
        <Text style={styles.valueLabel}>Momentum Value</Text>
        <Text style={styles.valueNumber}>{formatMomentum(state.momentumValue)}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{state.goodStreak}</Text>
            <Text style={styles.statLabel}>Current Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#22c55e' }]}>{state.totalGoodDays}</Text>
            <Text style={styles.statLabel}>Good Days</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#ef4444' }]}>{state.totalBadDays}</Text>
            <Text style={styles.statLabel}>Bad Days</Text>
          </View>
        </View>
      </View>

      {/* Mark today */}
      <View style={styles.buttonRow}>
        <Pressable
          disabled={isSaving || isLoading}
          style={[styles.button, styles.goodButton, (isSaving || isLoading) && styles.buttonDisabled]}
          onPress={() => void handleMarkDay(todayKey, 'good')}>
          <Text style={styles.buttonText}>Good Day</Text>
        </Pressable>
        <Pressable
          disabled={isSaving || isLoading}
          style={[styles.button, styles.badButton, (isSaving || isLoading) && styles.buttonDisabled]}
          onPress={() => void handleMarkDay(todayKey, 'bad')}>
          <Text style={styles.buttonText}>Bad Day</Text>
        </Pressable>
      </View>

      <Text style={styles.todayText}>
        Today:{' '}
        {todayStatus ? todayStatus.toUpperCase() : 'Not marked yet'}
        {'  ·  '}
        <Text style={styles.todayHint}>Tap any past day to edit it</Text>
      </Text>

      {/* Monthly contribution calendar */}
      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="small" color="#22c55e" />
          <Text style={styles.loadingText}>Loading progress...</Text>
        </View>
      ) : (
        <View style={styles.calendarCard}>
          {/* Month header */}
          <View style={styles.monthHeader}>
            <Pressable onPress={goToPrevMonth} style={styles.arrowButton}>
              <Text style={styles.arrowText}>{'<'}</Text>
            </Pressable>
            <Text style={styles.monthLabel}>{monthLabel}</Text>
            <Pressable
              onPress={goToNextMonth}
              style={[styles.arrowButton, !canGoForward && styles.arrowDisabled]}>
              <Text style={[styles.arrowText, !canGoForward && styles.arrowTextDisabled]}>{'>'}</Text>
            </Pressable>
          </View>

          {/* Weekday headers */}
          <View style={styles.weekdayRow}>
            {WEEKDAY_LABELS.map((label) => (
              <Text key={label} style={styles.weekdayLabel}>{label}</Text>
            ))}
          </View>

          {/* Day grid */}
          {monthGrid.map((week, wi) => (
            <View key={`week-${wi}`} style={styles.weekRow}>
              {week.map((dateKey, di) => {
                if (dateKey === null) {
                  return <View key={`pad-${di}`} style={styles.dayCellWrapper} />;
                }

                const status = state.records[dateKey];
                const isToday = dateKey === todayKey;
                const isFuture = dateKey > todayKey;
                const dayNumber = parseInt(dateKey.split('-')[2], 10);

                return (
                  <Pressable
                    key={dateKey}
                    style={styles.dayCellWrapper}
                    disabled={isFuture}
                    onPress={() => handleDayPress(dateKey)}>
                    <View
                      style={[
                        styles.dayCell,
                        status === 'good' ? styles.goodCell
                          : status === 'bad' ? styles.badCell
                          : isFuture ? styles.futureCell
                          : styles.emptyCell,
                        isToday && styles.todayCell,
                      ]}>
                      <Text style={[
                        styles.dayCellText,
                        (status === 'good' || status === 'bad') && styles.dayCellTextMarked,
                        isFuture && styles.dayCellTextFuture,
                      ]}>
                        {dayNumber}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, styles.goodCell]} />
              <Text style={styles.legendText}>Good</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, styles.badCell]} />
              <Text style={styles.legendText}>Bad</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, styles.emptyCell]} />
              <Text style={styles.legendText}>Empty</Text>
            </View>
          </View>
        </View>
      )}

      {/* Quick summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Quick Summary</Text>
        <Text style={styles.summaryLine}>Total Good Days: {state.totalGoodDays}</Text>
        <Text style={styles.summaryLine}>Total Bad Days: {state.totalBadDays}</Text>
        <Text style={styles.summaryLine}>
          Last Recorded Day: {state.lastRecordedDay ?? 'No entries yet'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#0b1020',
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 14,
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#cbd5e1',
    fontSize: 15,
  },
  // ── value card ─────────────────────────────────────
  valueCard: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  valueLabel: {
    color: '#93c5fd',
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '600',
  },
  valueNumber: {
    color: '#f8fafc',
    fontSize: 42,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1f2937',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { color: '#f8fafc', fontSize: 20, fontWeight: '800' },
  statLabel: { color: '#94a3b8', fontSize: 12, fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: '#1f2937' },
  // ── buttons ────────────────────────────────────────
  buttonRow: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  goodButton: { backgroundColor: '#16a34a' },
  badButton:  { backgroundColor: '#dc2626' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  // ── today text ─────────────────────────────────────
  todayText: { color: '#e2e8f0', fontSize: 14, fontWeight: '500' },
  todayHint: { color: '#64748b', fontSize: 13, fontWeight: '400' },
  // ── loading ────────────────────────────────────────
  loadingState: { paddingVertical: 20, alignItems: 'center', gap: 10 },
  loadingText:  { color: '#cbd5e1' },
  // ── calendar card ──────────────────────────────────
  calendarCard: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1f2937',
    gap: 8,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowDisabled: { opacity: 0.3 },
  arrowText: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  arrowTextDisabled: { color: '#64748b' },
  monthLabel: { color: '#f8fafc', fontSize: 17, fontWeight: '700' },
  weekdayRow: { flexDirection: 'row' },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  weekRow: { flexDirection: 'row' },
  dayCellWrapper: { flex: 1, aspectRatio: 1, padding: 3 },
  dayCell: {
    flex: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellText:       { color: '#94a3b8', fontSize: 13, fontWeight: '600' },
  dayCellTextMarked: { color: '#f8fafc' },
  dayCellTextFuture: { color: '#374151' },
  goodCell:   { backgroundColor: '#22c55e' },
  badCell:    { backgroundColor: '#ef4444' },
  emptyCell:  { backgroundColor: '#1e293b' },
  futureCell: { backgroundColor: '#111827' },
  todayCell:  { borderWidth: 2, borderColor: '#93c5fd' },
  // ── legend ─────────────────────────────────────────
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: { width: 12, height: 12, borderRadius: 3 },
  legendText: { color: '#cbd5e1', fontSize: 13 },
  // ── summary card ───────────────────────────────────
  summaryCard: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1f2937',
    gap: 6,
  },
  sectionTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  summaryLine:  { color: '#e2e8f0', fontSize: 14 },
});
