# Architecture

The browser is the whole runtime. Vite builds React and strict TypeScript into static files. The app has no API server. The artwork is generated with Canvas and the optional sound uses Web Audio.

| Module | Responsibility |
| --- | --- |
| src/main.tsx | Navigation, local persistence, cross-tab change notifications, reminders and timer ticks |
| src/model.ts | Versioned Zod validation, calendar arithmetic, recurrence, review scheduling and elapsed time |
| src/Focus.tsx and src/Hills.tsx | Focus controls, generated audio and the landscape |
| src/Plan.tsx | Tasks, dates, aggregates, heatmap and weekly reports |
| src/Study.tsx and src/syllabus.ts | Topic catalogue, ratings, quiz and PIB RSS filtering |
| src/Settings.tsx | Preferences, file export and confirmed restore |
| offline.mjs | Content-versioned app cache generated after the production build |

## State and migration

A single JSON snapshot under studyroom.v1 includes settings, timer, sessions, tasks, topics, reviews and notes. Storage events refresh other tabs. Saves replace the snapshot, so concurrent writes can conflict. Validation runs on load and restore. An unreadable snapshot blocks startup without overwriting it. Ordinary write failures leave changes in memory and display an export warning. Restore requires a successful storage write before the active profile changes.

Use local calendar dates for study days. A timer persists accumulated milliseconds and an absolute start timestamp. Ticks redraw the display. Countdowns clamp elapsed time at the target, including after sleep. Sessions are credited to their end date. Recurrence is derived from start date and completed dates. Review history is append-only until explicit clearing. Paper, unit and topic strings identify reviews. Use clarification entries for wording improvements. Introduce a tested migration before changing existing identities or schema versions.

## Offline boundary

The worker precaches the production shell and built assets. Only scoped GET requests can hit this cache. Matching ignores Vary on these fixed public files so differing fetch headers do not break offline module and stylesheet requests. Never add personalised responses to that cache. External links require connectivity. The worker deletes obsolete caches for its scope after activation.
