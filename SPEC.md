# SPEC.md

## Project Title
**Momentum Tracker**  
A self-improvement mobile app built with React Native and Expo.

---

## 1. Assignment Understanding

This project is for a mobile app assignment using **React Native with Expo**. The goal is to build a real app that can run on an **actual phone or a simulator**, while also showing thoughtful use of **AI during the development process**.

### Core requirements from the assignment
The finished app must include:

- **At least 2 screens** with working navigation between them
- **Meaningful user input**, such as buttons, text fields, toggles, or similar controls
- **Local data persistence**, so that at least some app data remains saved after the app is closed and reopened
- A version that can be **demoed on a phone or simulator**
- A UI that **looks intentional**, meaning readable text, consistent spacing, and a clear visual style

### What must be submitted
The final submission should include:

- A **GitHub repository** with the complete Expo project
- A **README.md** at the root of the repository
- A **prompt log** (`prompt_log.txt` or `prompt_log.md`) containing the actual prompts used with AI
- A short **demo video** showing the app running
- A **portfolio update** with the repo link, a brief description, and a screenshot
- The required **Google form submission**

### Important process expectations
This assignment is not only about building an app. It is also about using AI productively and showing evidence of learning.

The recommended workflow is:

1. Set up Expo and get the starter project running
2. Ask AI to explain the basics of React Native and Expo
3. Write a strong `SPEC.md` before building
4. Use an AI agent to implement the app from the spec
5. Use a second AI review pass to check the code against the spec
6. Fix problems, polish the UI, test persistence, and document everything

### Submission quality target
To aim for a strong grade, the app should:

- clearly satisfy all core requirements
- work reliably during the demo
- have a clean and readable UI
- show evidence of several hours of effort
- include a README and prompt log that demonstrate real learning, not just code generation

---

## 2. App Concept

### App name
**Momentum Tracker**

### One-sentence concept
Momentum Tracker is a self-improvement app where each day is marked as either a **good day** or a **bad day**, and the user’s overall **Momentum Value** rises through streak-based exponential growth for consecutive good days while bad days steadily pull the value downward.

### Core philosophy
The app is built around the idea that:

- consistent good days create compounding benefits
- bad days break momentum
- one bad day should hurt, but not necessarily destroy everything instantly
- progress should feel visual, motivating, and game-like

This is meant to reflect a self-improvement mindset where discipline compounds over time, while negative choices gradually drag progress down.

---

## 3. Main User Experience

When the user opens the app, they should immediately see:

1. a **contribution-calendar style grid**
2. their current **Momentum Value**
3. their recent streak information
4. a way to mark today as a **Good Day** or **Bad Day**

The calendar should resemble a GitHub contribution graph:
- **green** squares represent good days
- **red** squares represent bad days
- **neutral/empty** squares represent days with no entry yet

The app should feel simple and motivating. The main loop is:
- open app
- review progress visually
- mark today
- watch momentum update
- come back tomorrow

---

## 4. Core Feature Set

### Feature 1: Contribution-style calendar
The home screen will contain a scrollable or fixed contribution-style calendar grid showing daily status over time.

Each day will have one of three states:
- `good` -> green
- `bad` -> red
- `empty` -> neutral gray

This calendar is the visual centerpiece of the app.

### Feature 2: Momentum Value
The app displays a single numeric value called **Momentum Value**.

- It starts at **1**
- It updates whenever the user marks a day
- It is meant to reflect how much momentum the user has built or lost over time

### Feature 3: Daily status input
The user can mark the current day as:
- **Good Day**
- **Bad Day**

The interaction should be fast and obvious, ideally with two large buttons.

### Feature 4: Persistence
The app must save all important data locally using AsyncStorage or an equivalent local persistence method.

This includes:
- calendar history
- current momentum value
- current good-day streak
- any additional stats shown in the UI

When the app is fully closed and reopened, the user’s history and value must still be there.

---

## 5. Momentum System Rules

### Starting value
The Momentum Value begins at:

- `1`

### Good day behavior
A good day increases the Momentum Value, but good-day growth becomes stronger only when good days happen **consecutively**.

Important design rule:
- the **first good day** in a streak should increase the value by **less** than a single bad day decreases it

This means that simply having one isolated good day is helpful, but not enough to offset a bad day. The system is intentionally designed so that true improvement comes from **consistency**, not from occasional isolated effort.

### Bad day behavior
A bad day:
- **breaks the current good-day streak**
- causes the Momentum Value to **decrease by a fixed incremental amount**
- makes the user lose ground steadily rather than catastrophically

### Intended balance
The rule set should create this feeling:

- one good day helps, but not dramatically
- many good days in a row become powerful
- bad days are damaging and interrupt momentum
- sustained discipline is rewarded more than occasional effort

### Example balance idea
A reasonable implementation could be:

- first good day: small increase
- second consecutive good day: bigger increase
- third consecutive good day: even bigger increase
- bad day: fixed decrease and streak reset

For example, if the app later uses formulas, it should preserve this relationship:

- **first good-day increase < one bad-day decrease**
- **longer good-day streaks eventually outgrow the bad-day penalty**

The exact formula can be finalized during implementation, but this design relationship must remain true.

---

## 6. Proposed Momentum Logic

This section gives one concrete version of the rules to implement.

### Stored values
The app should track:

- `momentumValue`
- `goodStreak`
- `dayRecords`

Where:
- `momentumValue` is the current score
- `goodStreak` is the number of consecutive good days
- `dayRecords` stores each date and whether it was good or bad

### Suggested update logic
#### If the user marks a good day:
- increment `goodStreak` by 1
- increase `momentumValue` based on the streak length

#### If the user marks a bad day:
- reset `goodStreak` to 0
- decrease `momentumValue` by a fixed amount

### Suggested example formula
One clean option is:

- good day increase = `2^(goodStreak - 1)`
- bad day decrease = `2`

This gives:
- 1st good day: `+1`
- 2nd good day: `+2`
- 3rd good day: `+4`
- 4th good day: `+8`
- bad day: `-2`

This satisfies your rule because:
- the first good day (`+1`) is smaller than one bad day (`-2`)
- consecutive good days become increasingly valuable
- bad days reset the streak and steadily drag momentum down

### Safety rule
The value should probably not go below a minimum bound such as:
- `0`
or
- `1`

A minimum bound prevents the app from becoming discouraging or numerically messy.

---

## 7. Screen Plan

The app should have at least **2 screens**.

### Screen 1: Home Screen
This is the main dashboard.

#### It should display:
- app title
- current Momentum Value
- current good-day streak
- contribution-style calendar
- buttons for:
  - mark today as Good Day
  - mark today as Bad Day
- optional small summary text such as:
  - total good days
  - total bad days
  - last recorded day

#### Main purpose
The Home Screen should let the user understand their current status immediately and record today’s result quickly.

---

### Screen 2: History / Stats Screen
This screen provides more detail about progress over time.

#### It could display:
- total number of good days
- total number of bad days
- longest good-day streak
- current streak
- current momentum value
- maybe a list of recent entries by date

#### Main purpose
This screen satisfies the multi-screen requirement while also making the app feel more complete and useful.

---

## 8. Data Model

A clean data structure might look like this:

```json
{
  "momentumValue": 7,
  "goodStreak": 3,
  "longestGoodStreak": 5,
  "records": {
    "2026-04-08": "good",
    "2026-04-09": "bad"
  }
}
```

### Notes
- each date key should be unique
- storing dates as `YYYY-MM-DD` strings will make lookup easier
- marking a day again should either overwrite the old value or be explicitly prevented, depending on the final UX decision

---

## 9. Input and Interaction Rules

### Marking a day
The user should be able to mark today with one tap.

### If today is already marked
A clear rule should be chosen. Best option:

- allow the user to **update today’s entry**
- when this happens, recalculate streaks and momentum from the full history

This is safer than trying to patch the numbers incrementally.

### Recalculation approach
To keep logic correct, the app should recalculate the momentum and streak values from all saved records in chronological order whenever a record is added or changed.

That reduces bugs and makes editing history safer.

---

## 10. Visual Design Direction

The app should look minimal, clean, and intentional.

### Suggested design style
- dark or off-white background
- green for good days
- red for bad days
- neutral gray for empty days
- bold main value display
- rounded cards and buttons
- generous spacing
- clear section titles

### UI priorities
- easy to read
- visually satisfying
- not cluttered
- contribution graph should feel like the star of the app

---

## 11. Navigation Plan

Use a simple stack or tab navigation setup.

Recommended option:
- **Home**
- **Stats**

This keeps the app simple and meets the assignment requirement for multiple screens.

---

## 12. Persistence Plan

Use **AsyncStorage**.

The app should save:
- records by day
- momentum value
- current streak
- longest streak
- any other derived stats if needed

### On app launch
The app should:
1. load saved data from AsyncStorage
2. initialize default values if nothing exists yet
3. render the calendar and stats from saved data

### On every update
After the user marks a day:
1. update records
2. recalculate derived values
3. save the full updated state back to AsyncStorage

---

## 13. Acceptance Criteria

The app is successful if all of the following are true:

### Assignment criteria
- [ ] app runs in Expo on a phone or simulator
- [ ] app has at least 2 screens
- [ ] app has working navigation
- [ ] app accepts meaningful user input
- [ ] app persists data locally after closing and reopening
- [ ] app looks intentional and reasonably polished

### App-specific criteria
- [ ] home screen shows a contribution-style day grid
- [ ] green days represent good days
- [ ] red days represent bad days
- [ ] app starts with a Momentum Value of 1
- [ ] first isolated good day increases value by less than one bad day decreases it
- [ ] consecutive good days increase the value more and more strongly
- [ ] bad days reset the good-day streak
- [ ] bad days decrease the value steadily
- [ ] stats/history screen shows useful summary information
- [ ] data remains accurate after reopening the app

---

## 14. Recommended Build Order

To keep scope manageable, development should happen in this order:

### Phase 1: Setup
- create Expo project
- verify it runs on phone or simulator
- install navigation package
- install AsyncStorage
- create two blank screens

### Phase 2: Core UI
- build Home screen layout
- add Momentum Value display
- add Good Day / Bad Day buttons
- add navigation to Stats screen

### Phase 3: Data logic
- create daily record structure
- implement streak and momentum calculation
- connect buttons to updates
- render contribution calendar from stored records

### Phase 4: Persistence
- save app state with AsyncStorage
- load app state on startup
- verify data survives app restart

### Phase 5: Polish
- improve styling
- handle edge cases
- make sure calendar looks clean
- test changing today’s result
- verify all acceptance criteria

---

## 15. AI Workflow Plan

Since this assignment expects thoughtful AI usage, the workflow should include both generation and explanation.

### Examples of good AI usage for this project
- ask AI to explain how React Native files are structured
- ask AI how React Navigation works
- ask AI how AsyncStorage works
- ask AI how to build a GitHub-style contribution grid in React Native
- ask AI to explain `useState`, `useEffect`, and props
- ask AI to review the code against this spec

### Suggested development flow
1. Use AI to understand the starter Expo app
2. Give AI this spec and ask it to implement the project
3. Test the raw build
4. Use a second AI pass to generate `REVIEW.md`
5. Fix issues
6. polish and document

---

## 16. README Notes for Later

When writing the README, make sure to include:

- what the app does
- why this app idea was chosen
- what each screen does
- how to run the app
- one thing learned about mobile development

The "why I chose this" and "what surprised me" portions should be written personally, not outsourced.

---

## 17. Prompt Log Notes for Later

The prompt log should include the real prompts used during development, especially prompts like:

- "Explain how React Native components work in this starter project."
- "What does useState do in this screen?"
- "How do I save persistent data with AsyncStorage in Expo?"
- "Build this app exactly according to SPEC.md."
- "Review this project against SPEC.md and export findings as REVIEW.md."

These should be saved verbatim.

---

## 18. Final Summary

Momentum Tracker is a focused self-improvement app designed around a simple but meaningful rule:

- isolated good days help only a little
- bad days hurt more than a single good day helps
- sustained good streaks create exponential growth
- consistency is what builds real momentum

This makes the app both emotionally motivating and mathematically distinctive, while still being simple enough to build well for the assignment.
