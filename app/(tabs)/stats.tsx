import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatDateForDisplay, sortDateKeys } from '@/lib/dates';
import { formatMomentum } from '@/lib/momentum';
import { loadMomentumState } from '@/lib/storage';
import { type MomentumState, DEFAULT_MOMENTUM_STATE } from '@/types/momentum';

const RECENT_ENTRIES_COUNT = 10;

// ── momentum-reactive theme ───────────────────────────────────────────────────

type Theme = {
  bg: string;        // screen background
  glowColor: string; // large decorative orb colour
  accent: string;    // label / highlight colour
  cardBg: string;
  cardBorder: string;
  tagline: string;   // motivational line shown below the title
};

function getTheme(momentum: number): Theme {
  // ── negative tiers ────────────────────────────────────────────────────────
  if (momentum < -20) return {
    bg: '#030305',
    glowColor: '#1a0000',
    accent: '#ef4444',
    cardBg: '#0a0005',
    cardBorder: '#3b0000',
    tagline: '💀 The ball is in freefall. You need to act now.',
  };
  if (momentum < -10) return {
    bg: '#050205',
    glowColor: '#200010',
    accent: '#f87171',
    cardBg: '#0c0008',
    cardBorder: '#4c0018',
    tagline: '🩸 Deep in the red. Every day matters.',
  };
  if (momentum < 0) return {
    bg: '#05080d',
    glowColor: '#0f172a',
    accent: '#94a3b8',
    cardBg: '#0b0f18',
    cardBorder: '#1c2531',
    tagline: 'The ball has rolled backward. Push through.',
  };

  // ── resting / barely moving ───────────────────────────────────────────────
  if (momentum <= 1) return {
    bg: '#07080f',
    glowColor: '#0f1123',
    accent: '#64748b',
    cardBg: '#0d0e1a',
    cardBorder: '#1e2030',
    tagline: 'The ball is still. Give it a push.',
  };
  if (momentum < 3) return {
    bg: '#080c1a',
    glowColor: '#1e1b4b',
    accent: '#818cf8',
    cardBg: '#0d1027',
    cardBorder: '#2e2b63',
    tagline: 'Barely creeping. Every push matters.',
  };

  // ── rolling ───────────────────────────────────────────────────────────────
  if (momentum < 8) return {
    bg: '#060c12',
    glowColor: '#0c2340',
    accent: '#60a5fa',
    cardBg: '#080f1a',
    cardBorder: '#1e3a5f',
    tagline: 'Starting to move. Keep the force going.',
  };
  if (momentum < 15) return {
    bg: '#050f08',
    glowColor: '#052e16',
    accent: '#22c55e',
    cardBg: '#081510',
    cardBorder: '#14532d',
    tagline: 'The ball is rolling. Keep going.',
  };
  if (momentum < 30) return {
    bg: '#061208',
    glowColor: '#064018',
    accent: '#4ade80',
    cardBg: '#091a0c',
    cardBorder: '#166534',
    tagline: 'Real momentum building. Stay consistent!',
  };

  // ── fast ──────────────────────────────────────────────────────────────────
  if (momentum < 55) return {
    bg: '#110800',
    glowColor: '#431407',
    accent: '#f59e0b',
    cardBg: '#1a1000',
    cardBorder: '#713f12',
    tagline: "You're on fire. The ball is flying. 🔥",
  };
  if (momentum < 100) return {
    bg: '#130500',
    glowColor: '#4a1800',
    accent: '#fb923c',
    cardBg: '#1c0800',
    cardBorder: '#7c2d12',
    tagline: 'Blazing speed. Incredible consistency. 🔥🔥',
  };

  // ── legendary (100+) ─────────────────────────────────────────────────────
  return {
    bg: '#110000',
    glowColor: '#450a0a',
    accent: '#fde68a',
    cardBg: '#1c0000',
    cardBorder: '#7f1d1d',
    tagline: '👑 LEGENDARY. The ball is unstoppable. 🔥🔥🔥',
  };
}

// ── component ─────────────────────────────────────────────────────────────────

export default function StatsScreen() {
  const [state, setState] = useState<MomentumState>(DEFAULT_MOMENTUM_STATE);

  const hydrate = useCallback(async () => {
    const loadedState = await loadMomentumState();
    setState(loadedState);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const theme = getTheme(state.momentumValue);

  const recentEntries = useMemo(() => {
    return sortDateKeys(Object.keys(state.records))
      .reverse()
      .slice(0, RECENT_ENTRIES_COUNT)
      .map((dateKey) => ({
        dateKey,
        status: state.records[dateKey],
      }));
  }, [state.records]);

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {/* Decorative background orbs — give each theme a distinct atmosphere */}
      <View
        style={[
          styles.orb,
          styles.orbTopRight,
          { backgroundColor: theme.glowColor },
        ]}
      />
      <View
        style={[
          styles.orb,
          styles.orbBottomLeft,
          { backgroundColor: theme.glowColor },
        ]}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Stats & History</Text>
        <Text style={[styles.tagline, { color: theme.accent }]}>{theme.tagline}</Text>

        {/* Stats grid */}
        <View style={styles.grid}>
          <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.cardLabel, { color: theme.accent }]}>Momentum Value</Text>
            <Text style={styles.cardValue}>{formatMomentum(state.momentumValue)}</Text>
          </View>
          <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.cardLabel, { color: theme.accent }]}>Current Streak</Text>
            <Text style={styles.cardValue}>{state.goodStreak}</Text>
          </View>
          <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.cardLabel, { color: theme.accent }]}>Longest Streak</Text>
            <Text style={styles.cardValue}>{state.longestGoodStreak}</Text>
          </View>
          <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Text style={[styles.cardLabel, { color: theme.accent }]}>Good / Bad</Text>
            <Text style={styles.cardValue}>
              <Text style={{ color: '#22c55e' }}>{state.totalGoodDays}</Text>
              <Text style={{ color: '#94a3b8' }}> / </Text>
              <Text style={{ color: '#ef4444' }}>{state.totalBadDays}</Text>
            </Text>
          </View>
        </View>

        {/* Recent history list */}
        <View style={[styles.historyCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
          <Text style={styles.sectionTitle}>Recent Entries</Text>
          {recentEntries.length === 0 ? (
            <Text style={styles.emptyText}>No history yet. Mark your first day on Home.</Text>
          ) : (
            recentEntries.map((entry) => (
              <View key={entry.dateKey} style={[styles.historyRow, { borderBottomColor: theme.cardBorder }]}>
                <Text style={styles.historyDate}>{formatDateForDisplay(entry.dateKey)}</Text>
                <Text
                  style={[
                    styles.historyStatus,
                    entry.status === 'good' ? styles.goodText : styles.badText,
                  ]}>
                  {entry.status.toUpperCase()}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const ORB_SIZE = 340;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  // Background orbs — large, very faint, positioned off-screen edges for a subtle glow
  orb: {
    position: 'absolute',
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    opacity: 0.55,
  },
  orbTopRight: {
    top: -ORB_SIZE * 0.35,
    right: -ORB_SIZE * 0.35,
  },
  orbBottomLeft: {
    bottom: ORB_SIZE * 0.05,
    left: -ORB_SIZE * 0.45,
    opacity: 0.35,
  },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 14,
  },
  title: {
    color: '#f8fafc',
    fontSize: 30,
    fontWeight: '800',
  },
  tagline: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  card: {
    width: '48%',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  cardLabel: {
    fontWeight: '600',
    fontSize: 13,
  },
  cardValue: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '800',
  },
  historyCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 10,
  },
  sectionTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  historyDate: {
    color: '#e2e8f0',
    fontSize: 14,
  },
  historyStatus: {
    fontSize: 13,
    fontWeight: '700',
  },
  goodText: { color: '#22c55e' },
  badText:  { color: '#ef4444' },
});
