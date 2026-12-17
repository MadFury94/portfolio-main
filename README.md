# Brian portfolio and admin dashboard

React/Vite portfolio with a Cloudflare Worker API and persistent SQLite storage
in a dedicated Durable Object. WordPress is no longer required.

## Admin

Open https://brian-portfolio.onochieazukaeme.workers.dev/admin and sign in using
the password in the private local `.admin-access.txt` file (excluded from Git).

Edit About, Projects, Journal, Case studies, Skills, Experience, Capabilities and Workflow. Add/remove items and use the arrow
buttons to reorder them. Publish changes saves every section and updates the
public website. Unsaved edits exist only in the current browser tab; closing or
reloading that tab discards them. The editor warns before leaving with changes.

Project screenshots accept HTTPS URLs or existing local asset paths. Resume
accepts an HTTPS URL, local PDF path, or PDF upload (up to 5 MB). Uploaded PDFs are served at `/api/resume.pdf` (the old `/resume.pdf` URL redirects there); publish changes to save the link.

Existing biography, skills and experience are preserved. The schema upgrade adds source-backed project case studies and two editable journal notes once. Version 4 adds missing seed projects while preserving existing project edits. Local admin edits stay in local storage; publish those edits in the production admin to update the live site. Later deployments do not overwrite edits. The seed is `shared/default-content.json`.

## Development

Use Node.js 22.13+ and `npm ci`.
Copy `.dev.vars.example` to `.dev.vars` and choose a long unique ADMIN_PASSWORD.
Run `npm run build`, then `npm run dev:worker`. For frontend hot reload, run
`npm run dev` in another terminal; Vite proxies /api to port 8787.
`npm run preview:cloudflare` builds and starts the production-like local Worker.
Local SQLite state lives under ignored `.wrangler/`, separate from production.

## Deployment and credentials

Authenticate with `npx wrangler login` if needed.
Set the production credential using `npx wrangler secret put ADMIN_PASSWORD`.
Run `npm run deploy`. Wrangler creates the SQLite Durable Object namespace using
the v1-content migration. A separate D1 database is not required; this account
had reached its D1 database limit.

To rotate the password, run the secret command again and update your private
local password record. Existing sessions remain valid until logout or their
8-hour expiry. For immediate revocation, remove sessions through the Cloudflare
Durable Object storage tools. Never commit credentials or put them in VITE_ vars.

## API

- GET /api/content: published content, revision, and last update time.
- GET /api/projects: project cards for the public portfolio.
- GET /api/health: Worker health.
- POST /api/admin/login: password sign-in.
- GET /api/admin/session: session check.
- PUT /api/admin/content: authenticated, validated publishing with revision check.
- POST /api/admin/logout: revoke the active session.

Sessions use random tokens stored hashed in SQLite, delivered in Secure,
HttpOnly, SameSite=Strict cookies. Mutations require the same Origin. Sign-in
attempts are limited per IP for 15 minutes. Server validation restricts link
schemes, field lengths, item counts, and dates. Revision checks prevent one tab
from silently overwriting another tab's changes. Content APIs use no-store so
new page loads see published updates.

## Tests

`npm test` exercises authentication, authorization, session expiry/revocation,
rate limiting, validation, publishing, public reads, and revision conflicts using
an isolated in-memory SQLite database.

For browser tests, run `npx playwright install chromium`, start the local Worker
on port 8787 after a build, and run `npm run test:e2e`. Tests use `.dev.vars`, edit
only local data, restore the content afterward, and save desktop/mobile screenshots
under ignored `test-results/`.

## Remaining improvements

- Fix contact form success handling and reconcile desktop/mobile EmailJS settings.
- Review production dependency vulnerabilities before a dependency upgrade pass.
- Consolidate duplicate responsive route trees.
- Update Netlify canonical/social metadata URLs when the final domain is selected.
- Add media uploads and automated content exports if needed.

Deployment verified: dashboard and content backend are published at the URL above.
Validation: production build, six backend tests, and a local browser workflow covering
login, publishing, persistence, public content updates, responsive layout, and logout.

## Project journal

Open `/admin`, select **Journal**, and choose **Add article**. Set a title, introduction, related project (optional), update type, publication date, cover image and Markdown body. Use headings, lists, links and code blocks. Raw HTML is disabled.

Leave **Published on site** unchecked and click **Publish changes** to save a private draft. Check it and save again when ready to publish. This saves every section, including private drafts. A date is descriptive; future dates do not schedule publication.

The public journal is `/journal`. The main navigation links to it; every project card and case study links to its filtered journal. Published articles have stable `/journal/:id` URLs. Draft articles and draft projects are omitted from public API responses.

## Evidence and remaining content

Project descriptions were checked against local AI Diagnostic Bridge, Katalyst WordPress, SureOdds and CogniGym sources. Public screenshots show their actual interfaces; the diagnostic dashboard screenshot uses synthetic demonstration data. Historical test counts and monitoring observations are dated, not claimed as current independent tests.

Shopify/Yoodule and the database connection incident remain private drafts pending permitted screenshots and verified incident details. An authenticated Gutenberg editor screenshot is still needed. Add a contact email in About to enable the email action; LinkedIn is available meanwhile.
