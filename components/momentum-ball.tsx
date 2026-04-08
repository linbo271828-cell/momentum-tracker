import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

const BALL_SIZE = 96;

// ── theme ─────────────────────────────────────────────────────────────────────
// 11 tiers: 4 negative (reverse spin + red overlay) + 1 rest + 6 positive
// The checkerboard quadrants rotate; contrast between light/dark makes speed legible.

type BallTheme = {
  light: string;            // lighter quadrant colour
  dark: string;             // darker quadrant colour
  shadowColor: string;      // glow shadow tint
  overlay?: string;         // tinted overlay for negative tiers (rgba)
  flipHighlight?: boolean;  // move specular highlight to bottom-right (looks "wrong")
  showCrack?: boolean;      // render a thin crack line for deeply negative tiers
};

function getTheme(m: number): BallTheme {
  // ── deeply negative ───────────────────────────────────────────────────────
  if (m < -20) return {
    light: '#1a0000',  dark: '#050000',
    shadowColor: '#ff0000',
    overlay: 'rgba(180,0,0,0.62)',
    flipHighlight: true,
    showCrack: true,
  };
  if (m < -10) return {
    light: '#2d0808',  dark: '#0f0000',
    shadowColor: '#dc2626',
    overlay: 'rgba(150,0,0,0.48)',
    flipHighlight: true,
    showCrack: true,
  };
  if (m < -4) return {
    light: '#3b1212',  dark: '#1a0505',
    shadowColor: '#b91c1c',
    overlay: 'rgba(120,0,0,0.30)',
    flipHighlight: true,
  };
  if (m < 0) return {
    light: '#4a2525',  dark: '#1f0f0f',
    shadowColor: '#7f1d1d',
    overlay: 'rgba(90,0,0,0.16)',
    flipHighlight: true,
  };

  // ── at rest (0 – 1) ───────────────────────────────────────────────────────
  if (m <= 1) return {
    light: '#4b5563',  dark: '#111827',
    shadowColor: '#374151',
  };

  // ── positive tiers ────────────────────────────────────────────────────────
  if (m < 3) return {
    light: '#818cf8',  dark: '#312e81',
    shadowColor: '#6366f1',
  };
  if (m < 8) return {
    light: '#60a5fa',  dark: '#1e3a5f',
    shadowColor: '#3b82f6',
  };
  if (m < 15) return {
    light: '#4ade80',  dark: '#14532d',
    shadowColor: '#22c55e',
  };
  if (m < 30) return {
    light: '#86efac',  dark: '#166534',
    shadowColor: '#4ade80',
  };
  if (m < 55) return {
    light: '#fbbf24',  dark: '#78350f',
    shadowColor: '#f59e0b',
  };
  if (m < 100) return {
    light: '#fb923c',  dark: '#7c2d12',
    shadowColor: '#f97316',
  };
  // legendary (100+)
  return {
    light: '#fde68a',  dark: '#92400e',
    shadowColor: '#fbbf24',
  };
}

// ── rotation config ───────────────────────────────────────────────────────────
// Negative momentum → reverse spin. Zero/near-zero → stationary.

type RotationConfig = {
  periodMs: number;
  reverse: boolean;
};

function getRotationConfig(m: number): RotationConfig | null {
  // Stationary band around zero
  if (m >= 0 && m <= 1) return null;

  if (m < 0) {
    // Reverse spin, speeds up as values get more negative
    const magnitude = Math.abs(m);
    return { periodMs: Math.max(180, Math.round(7_000 / magnitude)), reverse: true };
  }

  // Forward spin, speeds up as values increase
  return { periodMs: Math.max(120, Math.round(10_000 / (m - 1))), reverse: false };
}

// ── component ─────────────────────────────────────────────────────────────────

type Props = { momentumValue: number };

export function MomentumBall({ momentumValue }: Props) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(rotation);

    const cfg = getRotationConfig(momentumValue);
    if (cfg === null) return; // leave ball still

    // Restart from current visual angle (no snap) and spin one full revolution.
    const start = rotation.value % 360;
    rotation.value = start;
    rotation.value = withRepeat(
      withTiming(start + (cfg.reverse ? -360 : 360), {
        duration: cfg.periodMs,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [momentumValue]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const theme = getTheme(momentumValue);

  return (
    <View style={styles.wrapper}>
      {/* Coloured glow ring behind the ball */}
      <View style={[styles.glowRing, { shadowColor: theme.shadowColor }]} />

      <View style={styles.ball}>
        {/* Rotating checkerboard — speed is legible at a glance */}
        <Animated.View style={[StyleSheet.absoluteFill, animStyle]}>
          <View style={styles.halfRow}>
            <View style={[styles.quarter, { backgroundColor: theme.light }]} />
            <View style={[styles.quarter, { backgroundColor: theme.dark }]} />
          </View>
          <View style={styles.halfRow}>
            <View style={[styles.quarter, { backgroundColor: theme.dark }]} />
            <View style={[styles.quarter, { backgroundColor: theme.light }]} />
          </View>
        </Animated.View>

        {/* Dark tint overlay for negative tiers */}
        {theme.overlay ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.overlay }]} />
        ) : null}

        {/* Crack line — rendered on deeply negative tiers */}
        {theme.showCrack ? <View style={styles.crack} /> : null}

        {/* Specular highlight — top-left normally, bottom-right when "wrong" */}
        <View
          style={[
            styles.highlight,
            theme.flipHighlight ? styles.highlightFlipped : null,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  glowRing: {
    position: 'absolute',
    width: BALL_SIZE + 24,
    height: BALL_SIZE + 24,
    borderRadius: (BALL_SIZE + 24) / 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 22,
    elevation: 16,
  },
  ball: {
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    overflow: 'hidden',
  },
  halfRow: {
    flex: 1,
    flexDirection: 'row',
  },
  quarter: {
    flex: 1,
  },
  crack: {
    position: 'absolute',
    // Diagonal line from top-centre to bottom-right
    width: 2,
    height: BALL_SIZE * 1.4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    top: -BALL_SIZE * 0.1,
    left: '42%',
    transform: [{ rotate: '30deg' }],
  },
  highlight: {
    position: 'absolute',
    top: '10%',
    left: '14%',
    width: '40%',
    height: '32%',
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  highlightFlipped: {
    // Bottom-right, dimmer — the light source feels "wrong"
    top: undefined,
    left: undefined,
    bottom: '10%',
    right: '14%',
    backgroundColor: 'rgba(255,100,100,0.18)',
  },
});
