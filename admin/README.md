# PlugServices.ca Admin Control Centre

Bilingual (EN/FR) super admin console. Plain HTML, CSS and ES modules, no build step and no runtime dependencies.

**Status: front end complete, running on sample data. It is not connected to production.** The bridge endpoints below do not exist yet.

| Path | What it is |
|---|---|
| `app/` | The deployable site. Kept out of `public/`, which is a verified capture of production |
| `app/js/core.js` | Pure rules: money, SLA dates, moderation checks, search. Unit tested |
| `app/js/i18n.js` | Every label as `[English, French]` |
| `app/js/api.js` | The only file that talks to the server |
| `app/js/data.js` | Sample data. All invented |
| `tests/` | `npm test` (rules) and `npm run test:e2e` (real browser, needs Playwright) |

Run it with `npm start`, then open http://localhost:4173.

## Going live

1. Build the endpoints below in the REST bridge (`plug/v1`).
2. Set `MODE = 'live'` in `app/js/config.js`.
3. Deploy `app/` as its own Netlify site, for example `admin.plugservices.ca`. `app/_headers` sets the security policy and blocks indexing.
4. The bridge is origin-locked to plugservices.ca. Add the admin origin to its allowlist, with credentials allowed, and allow the headers `Content-Type`, `X-WP-Nonce` and `Idempotency-Key`.

| Route | Returns |
|---|---|
| `GET /portal/me` | Existing route. Add `admin: true` and `nonce` for administrators |
| `GET /admin/dashboard` | The same shape as `seed()` in `app/js/data.js` |
| `POST /admin/{kind}/{id}` | Body `{action, ...changes}`. Any 2xx with JSON means saved |

| kind | actions |
|---|---|
| `event` | `approve` `unpublish` `feature` `unfeature` `undo` |
| `payout` | `approve` `hold` `release` `undo` (undo applies to hold and release only) |
| `partner` | `approve` `undo` |
| `gallery` | `publish` `hide` `remove-photos` `undo` |
| `ticket` | `reply` `resolve` `reopen` `undo` |
| `user` | `verify` `suspend` `restore` `undo` |
| `newsletter` | `queue` |
| `settings` | `set` |

### The server must enforce these

The browser checks are for convenience and can be bypassed.

- Check the administrator capability and the nonce on **every** `/admin/*` route.
- Payout `approve`: honour `Idempotency-Key`, reject any payout not in `pending`, `ready` or `sla`, and take the amount from the database, never from the request.
- Reject approval before the event ends unless `early: true`, and record who approved it.
- Keep a permanent audit log. The activity list in Settings lasts only for the session.

## Known limits

- Business days skip weekends but not statutory holidays.
- The moderation checks are fixed rules, not an AI model. `flag` is expected from the server.
- City bars compare face values. USD is not converted.
- The "Stripe & Interac Live" pill is static text. Wire it to a health check before relying on it.
