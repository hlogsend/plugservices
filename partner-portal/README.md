# Partner portal

Bilingual (EN/FR) self-serve portal for PlugServices.ca sponsors. Plain HTML, CSS and JavaScript, no dependencies.

    node partner-portal/build.mjs                    # writes public/portal-partner.html and partner-portal/dist/sample.html
    node --test partner-portal/test/*.test.mjs       # needs Playwright + Chromium

Edit `src/`, never the built files. Each build is one self-contained file because the catch-all rewrites on
`*.plugservices.ca` swallow relative asset paths (see `_redirects.OBSERVED`).

| File | Data |
|---|---|
| `public/portal-partner.html` | Live. Reads the API below. Add `?demo=1` for the sample account. |
| `partner-portal/dist/sample.html` | Always the sample account. Never touches the network. |

If the live API is missing or down, the page says so. It never falls back to sample figures.

## Status

The front end is complete. **The API below does not exist yet**, so the live page shows "not available" until the
WordPress bridge (`plug/v1`) implements it. Routing is not set up either. Once the real `_redirects` is recovered:

    https://partners.plugservices.ca/*   /portal-partner.html   200!
    /partner-login                       /portal-partner.html   200

A new subdomain also needs a DNS record and an entry in the bridge's allowed origins.

## API contract

Base: `https://tickets.plugservices.ca/wp-json/plug/v1/partner`. Cookie session, locked to PlugServices origins like `/portal/*`.
Every route finds the partner from the session, never from an id in the request. Money is integer cents, CAD. Dates are `YYYY-MM-DD`.
Errors: `401` signed out; `404 {"code":"no_partner"}` signed in without a partner plan.

### `GET /account`

    { "partner":   {"name"},
      "plan":      {"price_cents", "ends_on", "cities":["calgary"], "terms":[1,3,6]},
      "creative":  {"logo", "url", "tagline_en", "tagline_fr", "pending": null | {same fields}},
      "placements":[{"id", "type":"event_page|gallery_email", "city", "status":"live|pending|ended", "ends_on",
                     "views", "clicks", "daily":[{"d","views","clicks"}]}],
      "events":    [{"name", "city", "views", "clicks", "image"}],
      "payments":  [{"date", "kind":"renewal|placement", "months", "type", "city", "amount_cents",
                     "method":"card|etransfer", "status":"paid|awaiting"}],
      "notifications":[{"date", "unread", "text_en", "text_fr"}],
      "cities":    ["calgary","edmonton","vancouver","toronto","ottawa","montreal","quebec"],
      "change_pct": 22.4 | null, "updated_at": ISO 8601 }

`daily` holds the last 30 days in the same order for every placement; `views` and `clicks` are its sums.

### `POST /checkout`

Header `Idempotency-Key`. Body `{"purpose":"renewal|placement", "method":"card|etransfer|included", "months", "city", "type", "lang"}`.

- The server prices the order. The page sends no amount.
- `card` returns `{"checkout_url"}`; the page only follows `https://checkout.stripe.com`. Send the partner back with `?payment=success` or `?payment=cancelled`.
- `etransfer` returns `{"send_to", "reference", "amount_cents"}`, tax included.
- `included` returns `{"ok":true}`; reject it unless the city is in an unexpired plan and the placement is not already running.
- Extend `ends_on` only from the signed Stripe webhook, or when staff confirm the transfer: `max(today, ends_on) + months`, clamped to month end. Never from the return URL.

### `POST /creative`

Multipart: `url`, `tagline_en`, `tagline_fr`, optional `logo`. Returns `{"pending":{…}}`. Keep serving the approved version until staff approve.
Check again on the server: https only; PNG, JPG or WebP by content rather than extension; 2 MB; 200 px minimum. Re-encode the image. No SVG.

### `POST /support` and `POST /notifications/read`

`{"subject","message","lang"}` and `{}`. Each returns `{"ok":true}`. Rate-limit support.
