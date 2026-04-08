# Momentum Tracker

Momentum Tracker is a React Native + Expo app for daily self-improvement tracking.  
Each day is marked as **Good** or **Bad**, and a momentum score changes using streak-based exponential growth.

## Why this app

This project explores the idea that consistency compounds:
- isolated good days help a little
- bad days hurt and reset streak momentum
- long runs of good days become increasingly valuable

## Screens

- **Home**
  - Displays current Momentum Value and current good-day streak
  - Lets the user mark today as Good Day or Bad Day
  - Shows a contribution-style grid:
    - green = good
    - red = bad
    - gray = empty
  - Includes quick summary stats

- **Stats**
  - Shows momentum, current streak, longest streak, and total good/bad counts
  - Displays a recent history list with dates and day status

## Momentum rules implemented

- Starting momentum value: `1`
- Good day increment: `2^(goodStreak - 1)`
  - 1st good day: `+1`
  - 2nd: `+2`
  - 3rd: `+4`
- Bad day decrement: `-2`
- Bad day resets the good streak to `0`
- Momentum value is clamped to a minimum of `1`
- Re-marking a day overwrites that date and recalculates values from full record history

## Persistence

The app uses `@react-native-async-storage/async-storage` to persist records locally.

Persisted data includes:
- per-day records keyed by `YYYY-MM-DD`
- derived values recalculated from saved records on load

Data remains after fully closing and reopening the app.

## How to run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start Expo:
   ```bash
   npx expo start --go
   ```
3. Open on:
   - iOS simulator
   - Android emulator
   - Expo Go on a phone

## Project structure (main files)

- `app/(tabs)/index.tsx` - Home screen UI + daily actions
- `app/(tabs)/stats.tsx` - Stats and recent history screen
- `app/(tabs)/_layout.tsx` - Tab navigation config
- `lib/momentum.ts` - Momentum and streak calculation
- `lib/dates.ts` - Date key and date formatting helpers
- `lib/storage.ts` - AsyncStorage load/save layer
- `types/momentum.ts` - Shared types and defaults

## One thing learned

Recalculating all derived stats from the raw day records is safer than patching values incrementally.  
It keeps momentum and streak calculations correct even when today’s entry is changed.
