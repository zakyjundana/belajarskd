# BelajarSKD deployment and recovery

Pages project `belajarskd` builds from the repo root with `npm run build`, output `dist`. Keep fail-open disabled in both environments and PAYMENTS_ENABLED=false. Leave the redirect project and blog scheduler separate. Update older branches from main before deploying. Keep account URLs, app scripts, questions, /data/bank.json and APIs behind the existing middleware. Only public routes listed in _routes.json skip Functions. Cloudflare Access restricts *.belajarskd.pages.dev to the owner email. Verify production remains accessible.

Before merging, run npm test, Python unittest discovery, the four bank audits in test.yml and npm run build. Verify preview /account, /blog/, /api/health and the login redirect for /. With a test account check practice, explanations, sync and logout. Keep checkout disabled. For application rollback select a known good production deployment in Pages. Older root builds lack output isolation, so prefer a fix-forward deployment retaining the new build.

## D1

Preview uses belajar-skd-payments and production uses belajar-skd-production. Check DB bindings before each operation. The d1-ops GitHub Environment allows only main. It needs CLOUDFLARE_ACCOUNT_ID, an account-scoped CLOUDFLARE_API_TOKEN with D1 permissions, and a random single-line D1_BACKUP_PASSPHRASE retained separately in macOS Keychain under BelajarSKD D1 backup v1. Restrict workflow edit and dispatch rights. Exports can interrupt queries. Run backup-only off peak on main for preview then production. Verify download and recovery before setting repository variable D1_BACKUP_ENABLED=true (02:23 WIB daily, encrypted artifacts expire after seven days). Every run restores the decrypted export in memory and checks the target, integrity, foreign keys, core tables and donation seed. Monitor scheduled runs. Keep longer-term copies in private encrypted storage if required.

Neither existing database recorded the initial seven migrations in d1_migrations at rollout. Never replay them on an existing database. After verified backups, compare schema, indexes and seed data against an isolated database built from migrations 0001–0007. Account for extra preview tables. Have the owner review and reconcile the historical ledger separately. The migration workflow refuses absent or divergent history.

For future changes merge backward-compatible SQL first without dependent app changes. On main run migrate with the exact preview database name as confirmation. Validate preview before repeating for production. Then merge the app changes. The workflow takes a fresh backup and checks the preview ledger before production. Never run migrations from Pages builds.

## Restore drill

On a trusted machine in an empty private directory with umask 077, decrypt with `gpg --output snapshot.tar --decrypt snapshot.tar.gpg` and extract with `tar -xf snapshot.tar backup.sql bookmark.json`. Import into an empty isolated D1 with `wrangler d1 execute <disposable-db> --remote --file=backup.sql` using an explicit matching config. Verify schema, counts, integrity and application behavior. Remove temporary plaintext securely. Never commit data or print it to CI logs.

For a data incident pause writes, record a fresh bookmark and preserve current data. Confirm target and recovery point with the owner. The recorded bookmark precedes export and may differ from the SQL snapshot. Check retention and use `wrangler d1 time-travel info <database> --timestamp=<UTC>`. Only after approval use `wrangler d1 time-travel restore <database> --bookmark=<verified-bookmark>`. This replaces live state. Save the previous bookmark for undo, validate accounts, progress and session revocations before resuming writes. For selective recovery reconcile rows from an isolated import instead.

[Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) · [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/) · [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/)
