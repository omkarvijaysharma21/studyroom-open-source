# StudyRoom

[Open StudyRoom](https://omkarvijaysharma21.github.io/studyroom-open-source/) · [Download v0.1.0](https://github.com/omkarvijaysharma21/studyroom-open-source/releases/tag/v0.1.0)

Plan a study day, focus on one subject, then come back to the topics you need to recall. StudyRoom is an independent, MIT-licensed web app for UPSC CSE and other competitive exams. It runs in your browser with no login, paid API or analytics service.

![StudyRoom dashboard showing a focus timer, daily goal, task list and weekly study chart](docs/1440.png)

[Phone screenshot](docs/390.png) · [Syllabus coverage](docs/SYLLABUS.md) · [Checks and limitations](docs/VERIFICATION.md) · [Roadmap](ROADMAP.md)

Both screenshots use fictional study records. The example countdown is illustrative. New profiles start empty.

## What v0.1.0 covers

The dashboard shows the exam countdown, daily and weekly goals, study streak, session time, tasks and a daily quote. The [191 study prompts](docs/SYLLABUS.md) cover Prelims, CSAT, GS I–IV, Essay, qualifying languages, interview preparation and both Sociology papers. They summarise the 2026 syllabus. Check the [UPSC notice](https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/) for exact wording and eligibility. Sociology is the only bundled optional. You can enter other papers and topics manually.

## Run locally

Use Node.js 24 LTS and npm. From the project directory, run the following.

```sh
npm ci --ignore-scripts
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Open [the local preview](http://127.0.0.1:4173/). Keep the process running while using the preview. For development use `npm run dev`. The service worker runs only in production builds. Development and preview ports have separate storage.

## A first study session

1. In **Settings**, choose your display name, subjects, exam date, schedule, hour targets and review intervals. Change theme with the sun or moon button.
2. Add a task in **Planner**. Set a start date, priority and repeat rule. Checking one occurrence leaves future dates open. Deleting a series removes its history.
3. Pick a subject in **Focus room**. Open Timer settings to choose a duration of 1–240 minutes, or switch the mode to Count up. The wave icon switches on generated audio. Escape closes the expanded view. Stop saves elapsed time, and a completed countdown logs automatically.
4. Mark a topic in **Syllabus**. **Revision** shows when to recall it. Write from memory in the temporary scratchpad, then rate your answer. Again schedules tomorrow. Good advances one interval and Easy advances two.
5. In **Current affairs**, save a brief note, essay or answer. Add a question to include the note in a rotating daily quiz of up to five cards. Import a locally saved PIB RSS XML file for titles and links. No articles are fetched.
6. Check **Analytics** for subject totals, a twelve-week heatmap and weekly summaries. Weeks begin on Monday.

## Limits to plan around

- The focus view fills the page. Breaks are manual. The timer uses your device clock, discards sessions under one second and credits a session to its end date.
- The schedule is a text reminder. Reviews appear in the app. There are no background alerts. Reports use your current targets, including for past weeks.
- Save writing in the notebook before navigating away. Recall scratchpads are temporary. Notes can be deleted and recreated. The quiz is self-checked. There is no live news feed or automated grading.
- Offline use needs an initial online visit to a production build on HTTPS or loopback. External links still require connectivity. Tests cover Chromium. Safari, Firefox and physical devices need further testing.

## Protect your work

Records live unencrypted in local browser storage. The GitHub Pages site shares a browser origin with other projects under the same github.io hostname. Use a dedicated local origin for sensitive notes. Use a private device profile. Choose **Settings → Export backup** regularly and before switching hosts or clearing data. Store the JSON privately. Finish running sessions first. Restore after stopping the timer, and export current records before confirming replacement. Backups omit the active timer and must be at most 10 MB to import. Storage quotas vary. There is no account sync or cloud recovery. Avoid simultaneous edits across tabs. Read [Security](SECURITY.md) for boundaries and reporting.

## Host a static copy

Build locally with the commands above. For a free static host that supports HTTPS, create an isolated site and upload **only the contents of dist/**. Alternatively configure the host to run `npm ci --ignore-scripts && npm run build` and serve `dist`. No server, database or environment variables are required.

Use a dedicated origin, serve the directory with a trailing slash, and send JavaScript with the correct MIME type. Allow revalidation of index.html and sw.js. Only hashed assets need long-lived caching. Visit once online, wait for service-worker activation, then reload offline. Close all app tabs and reopen online after upgrades. These instructions do not deploy anything.

## Development

See [Contributing](CONTRIBUTING.md), [Architecture](docs/ARCHITECTURE.md), [Code of conduct](CODE_OF_CONDUCT.md) and [Changelog](CHANGELOG.md). The application code uses the [MIT License](LICENSE). Third-party packages retain their own licenses. Fonts are locally bundled DM Sans and Source Serif 4 from Fontsource. Icons come from Lucide. Keep LICENSE.txt and THIRD_PARTY_NOTICES.txt with every static build. See the [release notes](docs/v0.1.0.md) for distribution details. StudyRoom has no affiliation with UPSC.
