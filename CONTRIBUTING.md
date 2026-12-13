# Contribute to StudyRoom

Start with the [setup guide](README.md) and [architecture](docs/ARCHITECTURE.md). Choose one issue. For larger changes, agree on the user problem and acceptance checks with a maintainer before implementation.

Create a short-lived branch from the latest accepted code. Keep the lockfile in sync and avoid adding services that require credentials. Preserve keyboard navigation, light and dark contrast, readable phone layouts and offline use. Include a migration test for stored data changes. Cite official notices for syllabus edits and use original wording.

## Local checks

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run build
npm test
npm audit --audit-level=moderate
git diff --check
gitleaks git --redact
```

Playwright starts a preview on loopback port 4173 or reuses a running local preview. On Linux add `--with-deps` to the browser installation command if needed. With a production build ready, run `SCREENSHOTS=1 npm test` in a POSIX shell to regenerate the synthetic screenshots. Use Prettier on changed sources.

Open a pull request describing behaviour, tests, accessibility, privacy and limitations. Use synthetic examples only. Never attach backups, credentials, copyrighted notes or personal screenshots. Follow the [code of conduct](CODE_OF_CONDUCT.md). Report sensitive issues through [Security](SECURITY.md).
