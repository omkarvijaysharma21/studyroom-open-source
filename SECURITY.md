# Security and privacy

This pre-release project accepts fixes against the latest development code. There is no hosted account, server-side backup or remote recovery service.

## Reporting

Do not file public vulnerability details. Use GitHub's **Report a vulnerability** option if enabled, or contact the repository owner privately to arrange a confidential channel. If neither is available, request a private contact route without describing the flaw. Include the affected commit, browser, impact and minimal synthetic reproduction. Never send credentials, real notes or backup files. Maintainers should reproduce in isolation, coordinate a fix and regression test, and disclose only after remediation.

## Trust boundaries

- Local storage and backup JSON are plaintext. Anyone with access to the browser profile, a privileged extension or scripts on the same origin may read them. Use a dedicated origin and device profile. Browser cleanup, quota exhaustion and private browsing can cause data loss.
- Backups are schema-checked, limited to 10 MB on import and replace data after confirmation. Only import trusted files. Validation does not prove authorship.
- Feed import accepts saved XML up to 2 MB, rejects document type declarations, and retains up to 50 titles and HTTPS links from the two allowed PIB hosts. Imported text renders through React. External sources have their own policies.
- CI uses read-only repository permissions. Run npm audit and Gitleaks before publication. Review the staged file list and images manually. Keep secrets and personal identifiers out of source, fixtures, issue text, logs and screenshots.
