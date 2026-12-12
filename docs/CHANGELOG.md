# Changelog

Newest first. One line per change that matters to a person using or maintaining the app.

## Polish and speed (December 2026)

- Speed: the sync status call went from about 1 s to 75 ms (the history "still to collect" count is remembered and refreshed in the background); the running app reads the data and works out the dashboard at start-up and after each sync, so the first visit takes about 0.1 s instead of 1.4 s.
- The SR window and the drill-down drawer close on Back and on moving to another page.
- Time charts open where the data really begins, with "Show all".
- Phones: SRs are listed as cards with a sort picker, page intros are two lines with "More", the report button stays on the filter row.
- Fixed: heatmap month names overlapping, figure cards 5+3, doubled key on the status ring, wrapping marker and people count on Technicians, cut-off sync history table, "Completed -" on open SR tickets.
- Back also closes the filter sheet, the phone menu and a full-screen chart, and keeps the filters chosen in the sheet.
- Phones: sync history and the activity log are short lists, search boxes take the full width, the SR window is about a quarter shorter, and the technician comparison and heatmap fit the screen.
- Technician page: "At a glance" no longer says the same thing twice about closing fewer or more lately.
- Reduce motion now also removes animation delays and smooth scrolling. See [whats-new-polish.html](whats-new-polish.html).

## 2026-12-12
- **Animations across the app**, built for it (ideas from dqnamo.com/lab, no code copied; see [whats-new-animations.html](whats-new-animations.html)): the SR window opens as a service ticket with a status stamp, turnaround stub and Code 39 barcode; **SR slip** and sync receipts that can be printed; a tape-style replay of an SR's timeline with a speed knob; a hand of the top five on Technicians; rank stamps; a technician picker with figures; self-drawing trend lines; buttons that show Preparing / Downloaded / Syncing; a "tap" for connection tests.
- **Hold to confirm** replaces the single click for deleting a user, deleting a backup file and rebuilding all SR history. With "reduce motion" switched on in the system it is an ordinary button, and the other effects are stilled.
- On a phone, the SR window's buttons sit on their own row so all three tabs stay visible.

## 2026-12-10
- **Security updates** for two advisories published since the last check, which failed the GitHub build: unzipper pinned to 0.12.5 inside exceljs (Zip Slip, GHSA-2756-j7rr-9464; the app never unpacks zip files to disk, so it was not reachable here) and react-router 7.18.4 to 7.18.7 (server-rendering flaws the app does not use). npm audit shows no high advisories again; 6 moderate remain inside exceljs.
- **Every date in the Excel reports is a real Excel date** (sortable, filterable, usable in formulas): months ("By month closed", "Handling by month", the months across "Technician by month"), "Week starting", the raised / assigned / completed dates of a single-SR report, the closed-date filter (new "Closed from" / "Closed to" rows on the Summary) and "Generated" on chart downloads, which also now uses the portal time zone instead of UTC. Chart and table downloads from the screens turn month labels and dates into Excel dates on the server. Checked with a 42-check read-back of every report type.

## 2026-11-26
- **startup.bat repairs damaged libraries**: if the screens fail to build, or a server library cannot be loaded, it installs those libraries afresh and tries again; an install that was cut short is redone from scratch. Fixes "not a valid Win32 application" / "Cannot find native binding" on a new PC, which `npm install` left in place.
- **Forgot password appears as soon as email is set up**: saving the account under Admin > Connections now updates the sign-in page without a reload, and the Email section says it is needed for that link and for welcome emails.
- **Emailed links use the PC's network address** (for example http://192.168.0.84:7780) when the app is shared with HOST=0.0.0.0 and no web address is set; the startup window prints it and Add user shows it. Copy buttons work over a network address too. The "copy this address" line was removed from the welcome and reset emails.
- **Welcome email**: adding a user can email them a one-time link to set their own password (no password is sent), with **Send welcome email** for a fresh link before first sign-in. Settings `welcome_email_enabled`, `welcome_link_hours`; column `password_resets.purpose` (added at start). Emailed links are now cancelled when an administrator changes the address, disables the account or resets the password.
- **Renamed** to RDC ManageEngine SR Analytics (screens, tab, emails, Excel files, startup window). Internal names (database, backup file names, request header) are unchanged, so existing data and backups keep working.
- **Active and inactive technicians**: Technicians > Active / inactive (administrators and managers, many at once) or the switch on a profile; an Active only | All technicians switch filters dashboards, lists and Excel files. New table `inactive_technicians`, setting `default_technician_scope`.
- **Filters**: added sub-category, region, site, department, mode and requester; main filters on the bar, the rest under More filters; sub-category follows category and site follows region; region rules are a setting. Fixed: a long multi-selection (over 300 characters) was silently cut off by the server.
- **startup.bat**: stricter Node.js check, reinstalls libraries after an update changed them, creates a missing `.env` and opens it. `.gitattributes` keeps its Windows line endings. New guide `docs/SETUP_NEW_PC.md`.
- Phone layout: removed an empty gap under the filters and tidied the Technicians top card.

## 2026-11-04
- **Security review** using the attack classes of Cloudflare's security-audit-skill (details and accepted risks: `docs/SECURITY.md`). The secure-cookie flag no longer believes a client-sent X-Forwarded-Proto (set TRUST_PROXY behind an HTTPS proxy). `nodemailer` 9 to 10.3.1 and `compression` to 1.8.2 close all high advisories (9 moderate remain, all inside exceljs). New CI workflow (syntax check, build, npm audit).
- **UI polish** guided by the Hallmark design skill's floor checks: section and group labels are sentence case instead of tracked capitals, the amber glow on the sign-in art is gone, donut-list rows get a visible keyboard focus ring, small chart and info buttons get finger-sized hit areas on touch screens, smallest text raised to 11 px. Forgot-password suite 50/50, roles 16/16, Excel 264/264 re-run after the changes.

## 2026-10-28 (latest)
- **Average / Median switch**: a second switch at the top (Average | Median, default **Average**, default configurable in Settings > Defaults for everyone) decides which figure leads for turnaround, first reply, time to assign and similar times: KPI order, ranking, scatter, fastest list, group charts, sparkline, story text, table column order. The other figure is always beside it (KPI sub-line, tooltips: 'average X · median Y'). New server fields: average first reply per month, average per technician-month, rank by average, average-led insight text; Excel puts average before median. Stored in the address as ?agg=median, not remembered between visits.
- **Tooltips**: a tooltip with several figures (average, median, count) now stacks one figure per line and wraps, so text is never wider than its box (it was cut off in the technician bar charts). **Top bar**: switches, status and sync buttons now share one group that shrinks gracefully: icon-only sync buttons below 1300 px, the Synced text hidden below 1180 px, tighter spacing below 1000 px; one row from 901 px up.
- **Basis default**: every fresh open starts on the default basis (since assigned); a choice lives only in the address for that visit.
- **Flicker and layout**: the sync poll no longer redraws the top bar (memoised switches and buttons, CSS spinner, fixed-width tabular counter); 'How to read this' sentences flow as normal text; card headers wrap on narrow screens; scatter labels stay inside the plot; the phone top bar can no longer be pushed wide by the sync counter. Tested 320 to 1920 px on every page with no horizontal overflow; Excel suite 264/0 and role suite 16/0 still pass.

## 2026-10-28 (later)
- **Forgot password by email**: "Forgot your password?" on the sign-in page, a single-use expiring link (only its hash is stored), a new "choose a new password" page, signs the person out everywhere, a "password was changed" notice, activity-log entries. Same answer whether or not the address has an account; no email for disabled accounts; per-address email gap, hourly cap and wrong-link pause. New table `password_resets` (not in backups), settings `password_reset_*` and `public_url` (the link's address; never taken from the Host header, unlike the reference app). Wrong-link pause uses the existing sign-in address limits. 50-check API suite plus a browser walk-through.

## 2026-10-28
- **Backups**: daily `mysqldump` backups with catch-up after downtime, keep-newest-N retention, completeness check, history screen (Admin → Backups), download/delete, run-now (background), email of each backup (compressed) and failure alert emails, test email. Table `backup_runs`; settings `backup_*`.
- **Email**: `services/mailer.js` (nodemailer). Optional; configured with `SMTP_*`.
- **Daily deep sync** at 01:00 (configurable time, on/off, catch-up if the PC was off, retry limit); the weekly hardcoded one is gone. Quick sync no longer starts beside it.
- **Configurable everything**: 90 settings in a validated registry (`settings.js`) shown on Admin → Settings (sync, analytics buckets/targets/weekends, security limits and password rules, names and login texts, time zone, report limits, backup email limit and attempts). **Admin → Connections** holds the ManageEngine and SMTP details, secrets encrypted (AES-256-GCM, key in `backend/.secret`), overriding `.env`. Full list: `CONFIGURATION.md` (generated from the registry).
- **Docs for assistants**: `docs/PROGRESS.md` (live hand-off state), `AGENTS.md`, `CLAUDE.md`, graphify graph.
- **graphify** knowledge graph set up (`graphify-out/`, `.graphifyignore`), with `AGENTS.md` / `CLAUDE.md` rules for token-efficient work.

## 2026-10-27 — audit and optimisation (five parallel reviews)
- **Data (analytics)**: eight bugs fixed (backlog inflated by never-dated Closed SRs; "No reply yet" had three definitions; reopened and flow drills did not match their totals; ties/unassigned ranking; empty values sorted first; first reply measured from the wrong start for late-assigned SRs; a crash above ~120k SRs; request-type filter). First loads 130–1,250 ms, repeat views 10–35 ms (was 1.4–4 s).
- **Data (ingestion)**: shared OAuth token and throttle backoff (ended an outage that locked ManageEngine out for ~35 min); histories over 4,000 events no longer truncated silently; reopen counting fixed for old-format SRs and hand edits; HTTP 400 no longer wipes a stored history; named locks stop overlapping runs; deep sync checks each SR by id before flagging it removed.
- **Backend**: scrypt N=32768 with parameters stored in the hash; per-address lockout and rate limit; CSP and security headers; gzip; consistent JSON errors; last-admin protection in a transaction; streaming Excel export (63k rows: 17 s / 2.1 GB → 6–10 s / ~670 MB); new indexes; `startup.bat` checks (port, MySQL, Node, packages).
- **Frontend**: lazy routes (login 869 kB vs 1,774 kB before), mobile drawer + bottom nav + filter sheet, URL-persisted filters and table state, request cancellation, accessible dialogs/skip link/focus, login improvements, admin search/filters, history ETA, richer charts with zoom/expand/table view, KPI definitions, SR viewer timeline.

## 2026-10-26 and earlier
- First complete version: ManageEngine sync (quick/deep/auto), assigned vs raised analytics, per-technician analysis, SR history (reassignments, reopens, replies, holds), Excel reports (264 automated checks), user management, activity log, chart downloads.
