# PlugServices.ca — Organizer Hub

Bilingual (EN/FR) organizer dashboard. Static HTML, CSS and JavaScript with no build step, so it deploys the same way as the main site.

## Run and test

    python3 -m http.server 8000      # then open http://localhost:8000
    node test/hub.test.js            # needs Playwright and Chromium

## Two modes, one interface

| Mode | When | Data |
|---|---|---|
| **Sample** | Anywhere except plugservices.ca, or with `?demo=1` | Invented, stored in the visitor's browser, labelled at the top of every page. Nothing is sent. |
| **Live** | On `plugservices.ca` / `www.plugservices.ca` | The existing `plug/v1` API on tickets.plugservices.ca, using the normal organizer sign-in. |

Live mode never falls back to sample data. If sign-in or the API fails, the page says so.

**Live mode has been tested only against a mocked API.** Test it with a real organizer account before linking to it.

## What works in live mode

| Feature | Live | Notes |
|---|---|---|
| Sales, capacity, check-ins, promo funnel | Yes | The API returns only the latest 50 orders, so the 30-day chart is labelled when that cuts it short |
| QR scanner, guest list, offline check-in | Yes | Offline check-ins are queued on the phone. Two offline phones can both admit the same ticket; the clash is reported on reconnect |
| Scanner-only staff | Yes | The server enforces the role; the screen only matches it |
| Resend ticket, edit tiers, team, tracked links | Yes | |
| Create event | Hand-off | Fills in `/create-event.html`, which holds the robot check and poster upload |
| Galleries and guest email | Yes | Publishing queues the "photos ready" email on the server |
| Payout method | Yes | Interac or PayPal. "Verified" appears only when Stripe reports payouts enabled |
| **Confirm an e-Transfer** | **No, on purpose** | See below |
| Gallery sponsor, impressions, revenue trend | No | No API exists. The page shows nothing rather than a guess |

### Why organizers cannot confirm e-Transfers in live mode

Buyers send e-Transfers to PlugServices, not to the organizer. An organizer who could confirm one could issue tickets for money nobody received, and PlugServices would then owe the payout. The live page shows how many PlugServices has confirmed.

To enable it safely, the API needs:

1. `GET /portal/etransfers` — pending orders with amount, reference and sender.
2. `POST /portal/etransfers/{id}/confirm` — admin only, or automatic from the Interac deposit notice. It must be idempotent, check the amount, and record who confirmed.

## Going live

1. Copy this folder into the `plugservices-web` repository as `/organizer-hub/`. This repository is an old backup and must not be connected to Netlify.
2. Use the main domain. `organizer.plugservices.ca` rewrites every path to the current portal.
3. Test with one organizer, one manager and one door account.
4. Test the scanner on a real iPhone and a real Android phone.
5. Decide whether this replaces the current portal. Running both means fixing everything twice.

## Files

`js/core.js` language, formatting, shared figures · `demo.js` sample data · `live.js` API adapter · `ui.js` dialogs, menus, forms · `charts.js` · `views.js` shell and overview · `pages.js` other pages · `door.js` scanner, e-Transfers, invites · `promo.js` links, flyers, galleries · `wizard.js` event builder · `app.js` start-up and routing

Third-party: Plus Jakarta Sans (OFL 1.1), jsQR 1.4.0 (Apache 2.0), qrcode-generator 2.0.4 (MIT).
