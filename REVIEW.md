# Code Review: Momentum Tracker vs SPEC.md

## Assignment Criteria

1. **[PASS] App runs in Expo on a phone or simulator.**
   The project uses Expo SDK 54 with expo-router, proper `app.json`, and standard scripts (`npx expo start`). No blockers to running on device/simulator.

2. **[PASS] App has at least 2 screens.**
   Home (`app/(tabs)/index.tsx`) and Stats (`app/(tabs)/explore.tsx`) are both present and render distinct content.

3. **[PASS] App has working navigation.**
   Tab navigation is configured in `app/(tabs)/_layout.tsx` using `expo-router` Tabs with Home and Stats tabs, plus icons.

4. **[PASS] App accepts meaningful user input.**
   Two large Pressable buttons ("Good Day" / "Bad Day") on the Home screen let the user mark the day. Buttons are disabled during save/load to prevent double-taps.

5. **[PASS] App persists data locally after closing and reopening.**
   `lib/storage.ts` uses `@react-native-async-storage/async-storage` with a versioned key (`@momentum-tracker/state-v1`). Only raw records are persisted; derived values are recalculated on load.

6. **[PASS] App looks intentional and reasonably polished.**
   Dark theme (`#0b1020` background), rounded cards, consistent spacing, color-coded cells, legend on the calendar grid. The visual style is coherent.

---

## App-Specific Criteria

7. **[PASS] Home screen shows a contribution-style day grid.**
   `index.tsx` lines 108–148 render a horizontal-scrolling grid of 14×14 px cells organized into columns of 7 (weeks), showing the last 140 days. Includes a legend.

8. **[PASS] Green days represent good days.**
   `goodCell` style uses `#22c55e` (green) — `index.tsx` line 265.

9. **[PASS] Red days represent bad days.**
   `badCell` style uses `#ef4444` (red) — `index.tsx` line 268.

10. **[PASS] App starts with a Momentum Value of 1.**
    `DEFAULT_MOMENTUM_DERIVED` in `types/momentum.ts` line 19 sets `momentumValue: 1`, and `recalculateFromRecords` in `lib/momentum.ts` line 18 initializes at `MIN_MOMENTUM_VALUE = 1`.

11. **[PASS] First isolated good day increases value by less than one bad day decreases it.**
    Formula: first good day = `2^(1-1) = 1`, bad day = `−2`. So `+1 < 2` — the core design relationship holds.

12. **[PASS] Consecutive good days increase the value more and more strongly.**
    The `goodDayIncrease` function (`lib/momentum.ts` lines 12–14) returns `2^(streak-1)`, giving: +1, +2, +4, +8… — exponential growth as specified.

13. **[PASS] Bad days reset the good-day streak.**
    `lib/momentum.ts` line 35: `goodStreak = 0` on a bad day.

14. **[PASS] Bad days decrease the value steadily.**
    `lib/momentum.ts` line 37: `momentumValue = Math.max(MIN_MOMENTUM_VALUE, momentumValue - BAD_DAY_DECREASE)` — fixed −2 per bad day, clamped to floor of 1.

15. **[PASS] Stats/history screen shows useful summary information.**
    `explore.tsx` displays momentum value, current streak, longest streak, good/bad day counts, and a recent 10-entry history list with formatted dates.

16. **[PASS] Data remains accurate after reopening the app.**
    Persistence saves only raw records; `loadMomentumState` in `lib/storage.ts` recalculates all derived values from records on load, so data is always consistent.

---

## Bugs & Logic Issues

17. **[WARN] Calendar `useMemo` has an empty dependency array — `index.tsx` line 47.**
    `calendarColumns` is computed with `useMemo(() => { ... }, [])`. If the user keeps the app open past midnight, the calendar won't update to include the new day until the component fully remounts. Consider adding `todayKey` to the dependency array.

18. **[WARN] `getPastDateKeys` uses millisecond arithmetic for day offsets — `lib/dates.ts` line 22.**
    The line `new Date(endDate.getTime() - offset * DAY_MS)` can skip or double a day around DST transitions (the "spring forward" or "fall back" hour). A safer approach would use `new Date(year, month, date - offset)` to let the Date constructor handle calendar math.

19. **[WARN] `todayKey` is computed on every render but outside of `useMemo` — `index.tsx` line 41.**
    If the component re-renders at midnight, `todayKey` changes mid-session, which is correct behavior — but it's inconsistent with the memoized calendar that won't update (see finding 17).

20. **[WARN] No date-key format validation in `sanitizeRecords` — `lib/momentum.ts` lines 57–71.**
    The function validates that values are `'good'` or `'bad'` but doesn't check that keys match the `YYYY-MM-DD` pattern. Corrupted or malformed keys would silently pass through. Low risk since keys are only written by the app itself, but defensive validation would be safer.

---

## Missing Error Handling

21. **[WARN] `saveMomentumState` has no try/catch — `lib/storage.ts` line 27.**
    If `AsyncStorage.setItem` throws (e.g., storage quota exceeded), the error propagates to `handleMarkDay` in `index.tsx` where the `finally` block resets `isSaving`. However, the user gets no feedback that the save failed — the UI will show the updated state but it won't be persisted. Consider showing an alert or reverting the optimistic state update.

22. **[PASS] `loadMomentumState` error handling is good.**
    `lib/storage.ts` lines 22–24 catch any parse or read error and fall back to default state gracefully.

---

## Code Quality

23. **[WARN] Stats screen file is named `explore.tsx`.**
    The file at `app/(tabs)/explore.tsx` renders the Stats screen but retains the Expo template filename. The tab label is correctly set to "Stats" in `_layout.tsx`, so the user sees the right label, but the filename is misleading for anyone reading the code. Consider renaming to `stats.tsx`.

24. **[WARN] Leftover template file: `app/modal.tsx`.**
    This is the default Expo template modal screen with generic "This is a modal" text. It's not used by the app and should be removed.

25. **[PASS] Code is well-structured.**
    Clean separation of concerns: types in `types/`, logic in `lib/momentum.ts`, date helpers in `lib/dates.ts`, storage in `lib/storage.ts`, screens in `app/`. The recalculation-from-records approach (spec section 9) is correctly implemented.

26. **[PASS] Naming is clear and consistent.**
    Function names (`recalculateFromRecords`, `createStateFromRecords`, `sanitizeRecords`, `goodDayIncrease`), types (`DayStatus`, `DayRecords`, `MomentumDerived`), and constants (`BAD_DAY_DECREASE`, `MIN_MOMENTUM_VALUE`) are all descriptive.

27. **[WARN] Some leftover template components are unused.**
    Files like `components/hello-wave.tsx`, `components/parallax-scroll-view.tsx`, `components/external-link.tsx`, `components/themed-text.tsx`, and `components/themed-view.tsx` appear to be from the Expo starter template. Only `haptic-tab.tsx` and `icon-symbol.tsx` are used by the tab layout. The unused files add clutter.

---

## Security

28. **[PASS] No unsafe file handling or injection vectors.**
    Data flows are local only (AsyncStorage), user input is constrained to two button presses (no free-text input to sanitize), and `sanitizeRecords` validates stored values before use.

29. **[PASS] Storage key is versioned.**
    `@momentum-tracker/state-v1` allows future schema migrations without corrupting existing data.

---

## Submission Checklist

30. **[WARN] Prompt log is thin.**
    `prompt_log.md` contains 6 short implementation-phase prompts and 4 "recommended follow-up" prompts that weren't actually used. The spec (section 17) expects real learning-oriented prompts like "Explain how React Native components work" and "How do I save persistent data with AsyncStorage in Expo?" Consider fleshing this out with actual learning prompts used during development.

31. **[WARN] No `SPEC.md` in the repository.**
    The spec (sections 3 and 15) expects a `SPEC.md` to be committed in the repo. It is not currently present.

32. **[WARN] `app.json` still uses default name "my-app".**
    The `name` and `slug` fields are `"my-app"` rather than `"Momentum Tracker"` or `"momentum-tracker"`. This is what appears in the Expo dev tools and on the device.

---

## Summary

The core app logic is solid — the momentum formula, streak tracking, recalculation approach, persistence, and UI are all correctly implemented per the spec. The main areas to address are: leftover Expo template files (modal, unused components, "explore" filename), the DST-sensitive date math, the silent save-failure path, the thin prompt log, and the missing `SPEC.md` in the repo.

**Passing: 18 | Warnings: 12 | Failures: 0**
