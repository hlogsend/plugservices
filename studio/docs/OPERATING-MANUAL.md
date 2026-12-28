# Operating manual

One 30-second vertical film per slot, in English and French, on TikTok, Instagram, Facebook and YouTube. A person approves every film before it is posted.

This repository is **public**. Scripts, story details, numbers, films, the calendar and the database live in `studio/private/`, which git ignores. The tools refuse to write anywhere else in the repository.

## First run
Python 3.11 or newer, nothing to install. `studio/private/` must hold `launch-order.json` (series in pairs) and `pilot-gate.json` (the go or no-go rule). Neither is in git, so back them up.
```
python3 studio/tools/validate_series.py studio/private/series/<CODE>
python3 studio/tools/make_calendar.py
python3 studio/tools/post_log.py import-calendar
python3 studio/tools/post_log.py todo
```
Run the last three again whenever scripts change. Importing refreshes titles and dates; it does not move a post that is already queued.

## Start with the pilots
1. The first five slots are pilots. Every later slot is `held-for-pilot-result`.
2. Post the pilots, wait out the measuring period, enter the numbers, then read `pilot_gate` in `post_log.py export`. The rule is in `studio/private/`.
3. If it says go, restart the calendar on a chosen date: `make_calendar.py --resume-date YYYY-MM-DD`, then import again.
4. If it says no, change the films. Do not post more of the same.

## Every day
| Step | Who | Command |
|---|---|---|
| See what is open | Producer | `todo`, `attention` |
| Approve the script | Owner | `approve ID en script --by "Name"` |
| Register the finished film | Editor | `asset ID en FILE` |
| Approve the film, then its posting | Owner | `approve ID en film --by ..`, `approve ID en publish --by ..` |
| Queue it | Producer | `queue ID tiktok en` (once per platform and language) |
| Post it | Producer | see below |

Work at least 14 days ahead. `buffer` reports the **weakest** platform and language, because one missing French film breaks the day.

## Posting one film
1. `due` lists what may go out now.
2. `record-attempt POST` **before** sending. If it refuses, do not post.
3. Post with the AI label on.
4. Open the live post. Then `confirm POST --url URL --read-back-at "2027-01-11T18:04" --ai-label yes`.
5. Refused by the platform: `fail POST --reason "..."`. Timeout or no answer: `fail POST --unknown --reason "..."`, then look before doing anything else.

A refused post gets three attempts in all, 5 and 20 minutes apart. After that an approved buffer episode takes the slot.

## Rules the log enforces
- One post per episode, platform and language. The database itself rejects a second.
- "Published" needs the post's URL and the time someone read it back.
- Replacing or changing a film cancels its approvals.
- Unknown numbers stay unknown. They are never entered as 0.

It cannot check that the name after `--by` really approved. Also write the owner's words in `studio/private/approvals/` as `CLAUDE.md` describes; the publishing guard reads that file, not this log.

## The buffer
Keep at least five **standalone** films (character introductions, behind the scenes) with `add ID ... --buffer`. Do not mark story episodes as buffer: a fallback plays out of order.

## "TOMORROW" cards
With one film a day, two series alternate, so an episode's next part airs **two days** later. Its scripted "TOMORROW / DEMAIN" card is then wrong. Choose one before editing starts:
- burn in "NEXT / À SUIVRE" instead, or
- post two films a day: `make_calendar.py --times 12:00,18:00`.

At a series' last episode, check the card by hand either way.

## Calgary time
Alberta has stayed on UTC-6 all year since 1 November 2026 ([alberta.ca](https://www.alberta.ca/albertas-new-time-system-abt)). A machine with old time-zone data posts an hour off. `make_calendar.py` warns about this.

## Every week
Monday: `weekly-report`. Choose **one** change to test, write it in the report, and keep everything else the same.
