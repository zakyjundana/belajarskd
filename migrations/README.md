# D1 migration conventions

- Use one unique, monotonically increasing four-digit version per SQL migration.
- Do not reuse a version number, even when two changes are developed in parallel.
- Migrations are forward-only. Do not edit a migration that has already been applied to an environment; add a new migration for follow-up schema changes.
- Before applying a migration to Production, export a current D1 backup and verify the target database binding.
- Apply to Preview first, verify the schema, then apply to Production.
- The repository test suite checks that migration filenames are unique and sequential.

Current sequence:
1. `0001_payment_foundation.sql`
2. `0002_email_password_auth.sql`
3. `0003_voluntary_donations.sql`
4. `0004_password_version.sql`
5. `0005_revocable_sessions.sql`
6. `0006_incident_events.sql`
7. `0007_user_learning_progress.sql`
8. `0008_redeem_system.sql`
9. `0009_competition.sql`
10. `0010_newsletter.sql`
