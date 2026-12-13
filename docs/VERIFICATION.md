# v0.1.0 release verification

Local run on 13 December 2026 with Node 26.7, macOS and Playwright Chromium. All records in tests and screenshots are synthetic.

| Check | Outcome |
| --- | --- |
| TypeScript and Vite production build | Passed. Main JavaScript 110.25 kB gzip, CSS 3.04 kB gzip. Vite warned about Lucide client directives. |
| Playwright | 16 of 16 passed in 10.0 seconds |
| Timer | Simulated elapsed time through reload, pause and resume, late countdown completion, count-up and history |
| Offline | Production shell loaded after service-worker readiness, network shutdown and reload |
| Workflow | Recurrence, planner, syllabus, recall, writing, quiz, ambient switch, settings and analytics |
| Persistence | JSON export and restore, invalid backup rejection and preservation of unreadable stored data. Simulated quota failure leaves the original profile intact |
| Responsive checks | No page-level horizontal overflow on eight screens at 390, 768 and 1440 CSS pixels |
| Accessibility | No violations in the dashboard axe WCAG 2 A, AA and 2.1 AA tag subset across both themes. Initial keyboard focus and Escape checked. |
| Content | Manual notice comparison, unit counts, duplicate detection and clarification keys. RSS fixture excluded unapproved links and article bodies. |
| Security | npm audit reported zero known vulnerabilities. Gitleaks found no secrets in staged source. Reviewed filenames and synthetic captures. |
| Privacy | No external HTTP requests observed during the tested dashboard, timer, notebook and syllabus navigation |
| Distribution | Checked project and bundled dependency notices in production files |

## Limits of these results

These checks cover Chromium and synthetic records. They do not establish full WCAG compliance, cross-browser compatibility, long-duration physical-device accuracy, audio quality or a security guarantee. Bundle size is a build measurement, not a performance benchmark. No external articles or personal databases were used.

The timer relies on the device clock. A sleeping browser reconciles elapsed time when it resumes. Sessions under one second are discarded. Time spanning midnight counts toward the end date. Expanded focus covers the app viewport. There are no automatic break cycles or background notification guarantees.

Schedule text is a planner reminder. Weekly percentages use current targets. Scratchpad recall is temporary. A saved note can be deleted and recreated. Quiz cards are self-checked. RSS integration uses saved files and requires a compatible PIB feed. There is no live news sync. Only Sociology has a built-in optional outline.

Data is local, unencrypted and quota-limited. No cloud recovery, conflict resolution or automatic external backups are provided. Exports omit the active timer. Keep independent copies of important work.
