# CISO.jobs

Astro builds a static index, one canonical page per security leadership opening and a sitemap. Cloudflare Workers serves the site at https://ciso.jobs and handles alert APIs. The private research board and its owner dashboard stay separate. Only the published fields, original marks and employer logos are in this repository.

## Development and release

Use Node 24.14 or later in the 24 series. Run npm ci and npm run verify. Run npm run dev for Astro development. The static development server does not send email. Run node deploy.mjs --dry-run after building for a Worker bundle check with simulated bindings.

GitHub Actions verifies pull requests and main pushes. Production runs on main after verification when the repository variable CLOUDFLARE_ACCOUNT_ID is set. Configure the production environment secret CLOUDFLARE_API_TOKEN for Worker deployments and custom domains, scoped to the account and ciso.jobs zone. Keep all credentials out of commits. Check that ciso.jobs is an active zone and has no conflicting record before deploying. The custom domain is public. Use Run workflow on main after configuration. Missing account ID skips deployment. A stale feed blocks deployment after 36 hours.

## Feed

The daily private refresh produces public/feed.json. Run node export.mjs /private/path/to/jobs /private/path/to/state from a trusted checkout with the public board response and the matching private state export. Commit only the generated public/feed.json. Never publish state, owner headers, admin actions, incident notes or subscriber data. Verified close times are UTC. NewDay's date-only deadline is treated as end of day in London. A priority review date is not a hard deadline. Revenue and leadership filters exclude unknowns.

## Alerts

Verify outbound email for ciso.jobs in Cloudflare before setting the repository variable ENABLE_EMAIL to yes. This enables D1 provisioning, migrations, a five-minute cron and Cloudflare Email Service. D1 permissions are required for this deployment. Public delivery needs an eligible sending plan. Confirm delivery with an authorized test mailbox before announcing signups. Inactive mode does not send email. The local tests use SQLite and a mail double.

Subscriptions require email confirmation. Saved jobs are linked explicitly when saving preferences. Browser bookmarks remain local. Management links are private and valid until unsubscribe. Keep request paths containing unsubscribe tokens out of logs. Retries back off and successful sends are tracked per listing. A failure between acceptance and recording can cause duplicates. The pilot processes up to 25 due accounts per invocation. Monitor bounces and rate limits before scaling. No marketing email or recruiter access.
