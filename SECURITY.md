# Security / Безопасность

The current 0.2 release is experimental. Use fictional records. The public demo, calculator and local portfolio do not require credentials. Browser storage and exported files are unencrypted. Other scripts on the same origin may access stored records. Do not rely on browser history as your only backup.

Use an isolated origin and a separate browser profile for local tests. Clearing site data removes local history. Only import backups you trust. Never attach backups, credentials, tenant details or bills to an issue.

For a suspected vulnerability, use **Security → Report a vulnerability** if available. If unavailable, open an issue titled **Private contact requested** with no technical details and wait for a private channel. Include the version and browser in private correspondence. Confirm fixes against the latest release.

The browser needs no npm packages. Development uses a lockfile, dependency audits, generated file comparisons and tests that check HTML in user labels renders as text.

Не публикуйте подробности уязвимости в Issues. Если закрытая отправка недоступна, запросите личный канал без описания ошибки. Не отправляйте реальные данные.

The service worker caches a fixed list of same-origin static files. It does not cache portfolio records, backups or external pages. Clearing browser data can remove both IndexedDB history and offline assets. Export a backup first.
