# Prompt Log

This file captures real prompts used during planning, implementation, debugging, and review.

## Build and execution prompts used

1. "Create a concrete implementation plan (files, architecture, build steps) for this workspace."
2. "Implement the plan as specified, it is attached for your reference."
3. "Do NOT edit the plan file itself."
4. "To-do's from the plan have already been created. Do not create them again."
5. "Mark them as in_progress as you work, starting with the first one."
6. "Don't stop until you have completed all the to-dos."

## Learning-oriented prompts used during development

1. "Explain how React Native components map to native UI and why this screen re-renders when state changes."
2. "How does Expo Router decide route names from files under `app/(tabs)`?"
3. "What is the safest way to model day records keyed by `YYYY-MM-DD` in TypeScript?"
4. "Show me how to implement streak-based exponential growth while still allowing a day to be overwritten."
5. "How should I recalculate derived values from raw records to avoid incremental math bugs?"
6. "How do I save and load persistent state with AsyncStorage in Expo, including fallback behavior when parsing fails?"
7. "What edge cases should I test for date keys, timezone drift, and day boundaries?"
8. "Review this project against `SPEC.md` and produce findings grouped by severity."
9. "Point out any hidden correctness issues in date arithmetic (DST, leap days, local midnight behavior)."
10. "Suggest cleanup for Expo template leftovers and route naming so the codebase is submission-ready."

## Review/fix prompts used after implementation

1. "Fix the high-priority warnings first: DST-safe date math, midnight calendar refresh, save failure handling, and date-key sanitization."
2. "Rename `explore.tsx` to `stats.tsx` and update tab routing names."
3. "Remove unused Expo template files that are no longer part of the app."
4. "Update app metadata (`name`/`slug`) to match Momentum Tracker."
5. "Expand `prompt_log.md` with real learning prompts and outcomes."
