# Source import status

The supplied ZIP contains reusable `lib/` modules and assets, but not the original bot entrypoint, command dispatcher, plugin handlers, or original package manifest.

The `src/library/index.cjs` module provides lazy access to the original modules after the `lib/` directory is copied into this repository. Lazy loading prevents unused image/video/scraper packages from being loaded at startup.

The ZIP's `database/` directory is intentionally excluded: it contains live SQLite state, backups, user/group records and security/audit data. Never commit database contents, WhatsApp sessions, tokens, or credentials.

**Operational status:** the library can be imported module-by-module once copied, but this alone does not make the WhatsApp bot operational. The existing WhatsApp adapter remains a boundary/placeholder until the original event handler and command dispatcher are reconstructed and tested.
