# JRWorks Technical Solutions website

Private, portable source for the JRWorks Technical Solutions LLC public website. The application uses React, Tailwind CSS, Express, tRPC, Drizzle, and MySQL. Hosting-specific editing tools, runtime injection, analytics, OAuth, storage proxies, and managed scheduling SDKs are not required.

## What is included

The repository retains public pages and buyer landing pages, capability-statement PDFs, certification images, inquiry forms with JRWorks HTML owner emails, crawlable React server rendering, canonical metadata, structured data, redirects, dynamic sitemap, and a password-protected administration interface.

The export includes 28 local media files, 13 database-backed Insights articles, and 12 successful publication-date records captured on November 29, 2026. Bundled static articles remain in the application source. Future publication timestamps remain intact. This is a point-in-time content snapshot, not a synchronization service or a complete business-data backup.

No production database credentials, SMTP password, API token, owner session, inquiry records, customer submissions, prospect lists, email logs, or delivery receipts are included. Legacy website prospecting remains archived and its outbound sender is disabled.

## Running without a database

`DATABASE_URL` is optional. When it is blank, the 13 Insights articles in `content/insights.json` are served from the bundled source (publish times still apply), and the contact, trade and Bottleneck Check forms are delivered by owner email only. Nothing is stored, so a form shows the visitor an error and asks them to email jwells@jrworksts.com directly if its notification cannot be sent. Admin login still works; the assessment list is empty. Content automation requires a database and stays off. Skip `db:migrate` and `db:seed` in this mode.

## Quick start

Use Node.js 22.12 or later and pnpm 10. Configure an independent MySQL database before using forms, dynamic articles, or administration features that persist data.

```sh
cp .env.example .env
pnpm install --frozen-lockfile
pnpm admin:hash
```

Edit `.env`. Supply your independent `DATABASE_URL`, a random `SESSION_SECRET` of at least 32 characters, `ADMIN_EMAIL`, and the password hash produced by the utility. Use a password of at least 12 characters. Put the hash in single quotes in `.env` so its dollar signs are preserved. Generate a random session secret with `openssl rand -hex 32`.

```sh
pnpm db:migrate
pnpm db:seed
pnpm build
pnpm start
```

Open `http://localhost:3000`. For development, use `pnpm dev`. Administration is at `/admin/login`. Admin login is unavailable until its credentials are configured; no default password is supplied.

Run migrations and the content importer only against the independent destination database. The content importer is idempotent and does not overwrite existing articles or publication-date records. It does not import customer submissions, enable jobs, or send emails.

## Email

Set `GMAIL_USER=jwells@jrworksts.com`, a valid app password in `GMAIL_APP_PASSWORD`, and the desired owner recipient in `CONTACT_NOTIFICATION_EMAIL`. SMTP configuration with another authenticated sender is refused. The default owner recipient is `jwells@jrworksts.com`.

Forms persist their submission before reporting the notification result. A saved inquiry and a delivered email are distinct outcomes. If SMTP is unavailable, the API reports `notified: false`; no alternate hosted notification service is assumed. Use a monitored production logging system and review stored contact/trade inquiries through your destination database tooling. The retained administration interface shows Bottleneck Check assessments; it is not a new general-purpose inquiry CRM. Configure rate limiting at the reverse proxy before exposing public forms.

## Independent content automation

Automation is disabled by default with `ENABLE_CONTENT_AUTOMATION=false`. No cron, recurring job, deployment, or cutover is installed by this repository. The existing live website and its schedules are not changed by this export.

To operate content jobs on a separate host, configure an OpenAI-compatible provider using `LLM_API_BASE_URL`, `LLM_API_KEY`, and an available `INSIGHTS_LLM_MODEL`; create a strong `SCHEDULER_TOKEN`; and deliberately enable automation. API compatibility tests are mocked. Provider credentials, actual model availability, costs, and generation behavior must be verified with the chosen provider before activation.

The independent scheduler must POST with `Authorization: Bearer <SCHEDULER_TOKEN>` to:

| Job | Endpoint | Existing timing to preserve |
| --- | --- | --- |
| Two-week content batch | `/api/scheduled/insights-batch` | Tuesday at 15:00 UTC |
| Weekly owner summary | `/api/scheduled/insights-weekly-digest` | Saturday at 18:00 UTC |

The existing UTC timing corresponds to 9 AM Tuesday and noon Saturday during Central standard time, and one hour later during daylight time. Publication visibility and weekly reporting windows use America/Chicago. Do not create an additional scheduler against the live site's database. Independent automation should remain off until a deliberate, separately authorized single-owner cutover is completed.

Initialize the independent weekly digest's stable binding in your destination database. This setup deliberately leaves the digest disabled:

```sql
INSERT INTO insights_digest_settings (id, schedule_cron_task_uid, enabled)
VALUES (1, 'standalone-weekly-insights', 0)
ON DUPLICATE KEY UPDATE schedule_cron_task_uid=VALUES(schedule_cron_task_uid), enabled=0;
```

After separately authorizing independent operation, configuring distinct scheduler/publishing tokens, and verifying the provider and SMTP credentials, explicitly enable this binding with `UPDATE insights_digest_settings SET enabled=1 WHERE id=1 AND schedule_cron_task_uid='standalone-weekly-insights';`. Existing delivery receipts must be preserved. Neither statement registers a schedule. Failed claims may retry, but interrupted `sending` claims require reconciliation; there is no missed-week backfill.

Article publishing uses `/api/articles/publish` and a separately configured `ARTICLE_PUBLISH_TOKEN`. It is not authenticated by the scheduler token or an admin session. Archived outreach endpoints are not mounted.

## Docker setup

Fill in the MySQL credentials and session/admin settings in `.env`, then explicitly initialize the independent database:

```sh
docker compose up -d db
docker compose --profile setup run --rm --build setup
docker compose up -d --build app
```

The `setup` profile is a manually invoked build-stage container with migration tooling and the content snapshot. It is not an app dependency and does not send emails. The app container uses production dependencies only. The database is not published to the host, and the app binds to localhost. Use a reverse proxy for public HTTPS access. The supplied Compose configuration fixes content automation off and does not pass provider/scheduler credentials. Independent automation requires a deliberately reviewed override or another configured host, not merely editing the `.env` flag.

## Verification and deployment

`pnpm check` checks TypeScript; `pnpm test` runs mocked unit tests; `pnpm build` produces browser assets, a React SSR module, and the Express server. Optional SMTP authentication checks are separated from the normal test suite and never required for a source build.

Use HTTPS in production. Set `CANONICAL_ORIGIN` to the site's public origin and configure trusted-proxy handling to match the actual reverse proxy. Preserve the existing JRWorks domain for public canonical URLs unless intentionally changing the site's domain. Supply secrets through the destination host's private configuration, not through Git or browser environment variables.

Docker packaging is included for an application container and an independent MySQL database. No containers were deployed to an external host as part of the GitHub export. Persistent database storage, backups, TLS, log monitoring, provider credentials, and scheduler operation are the destination operator's responsibility.

Export verification passed TypeScript, 204 mocked tests, the production build, fresh schema migration and repeated idempotent content imports in a sandbox-only MariaDB database, and 57 compiled-server checks covering SSR, assets, authentication, protected/disabled endpoints, and five contact inquiry routes without SMTP. Docker build/Compose execution and real provider/SMTP operation were not tested; those require the destination environment and credentials.

## Ownership

This is private JRWorks source, not an open-source licensing grant. Third-party dependencies retain their respective licenses. Do not commit `.env`, local data directories, build output, session secrets, or service credentials.
