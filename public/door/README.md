# PlugServices Door

Phone app for door staff: scan a ticket, see one verdict, keep working with no signal.
Plain HTML, CSS and JavaScript. No build step, no outside requests except the ticket server.

- Try it: open `/door/?demo=1` (training mode, invented guests, never contacts the ticket server).
- **Not live.** This repository does not deploy. To go live, copy `public/door/` into the live site's
  repository at the same path. It is then served at `plugservices.ca/door/`. If it should also open on the
  `organizer.` address, its `/door/*` rule must sit above that host's wildcard rule.
- Every release: raise `VERSION` in `sw.js`, or phones keep the old copy as their offline fallback.

## Tests

    node --test tests/door/core.test.mjs    # rules
    node tests/door/e2e.cjs                 # real app, stand-in server (needs playwright and ffmpeg)

## How a scan is decided

1. The ticket is looked up in the guest list on the phone.
2. The check-in is saved on the phone, then sent. The server admits each ticket once.
3. If the server answers within half a second, its answer is shown. If not, the phone's answer is shown and
   corrected with a loud STOP if the server disagrees.
4. Offline, scans queue and send themselves when the signal returns. Conflicts appear in Stats, "Needs attention".

| Code | Meaning |
|---|---|
| E01 | Not a PlugServices ticket |
| E02 | Not on the guest list (`E02-OFFLINE`: not on the saved list, may be a late purchase) |
| E03 | Ticket for another event |
| E04 | Refunded or cancelled |
| E05 | Waiting for organizer approval |
| E06 | Belongs to another organizer |
| E07 | Refused by the server for another reason |

## What the ticket server does not provide yet

The app already reads the first, second and last of these and will use them as soon as they are sent.

| Missing | Effect today |
|---|---|
| `checked_by` on `/portal/checkin` and on each attendee | Staff name is known only for scans made on the same phone |
| `checked_at` on each attendee | Arrivals graph and activity log cover this phone only |
| Use of the `scanned_at` we send | Offline scans are stamped with the sync time |
| A count of how many of a party arrived | "+1" is remembered on one phone only |
| `table` on attendees, `dress_code` on events | Table is not shown; dress code is typed in under Stats |

## Limits no code can remove

- Two gates that are both offline can each admit a copy of the same ticket. It is reported when they sync.
- iPhones do not let web apps vibrate, and their silent switch can mute the sounds. The full-screen colour is the signal.
- The flashlight button works only where the phone's browser allows it.
