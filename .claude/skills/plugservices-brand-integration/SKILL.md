---
name: plugservices-brand-integration
description: Decides if and how PlugServices appears in an episode, card or caption, and verifies every event fact at its source. Use at script stage, for end cards, and on the day of publishing.
---
## Steps
1. Read the episode without its card. Ask whether anyone in it needs to find or list an event. Usually nobody does.
2. Choose one: **none**, **story** (seen on a phone, never spoken) or **card**.
3. Set `cta` to `none`, `user` or `organizer`, and check the 30-episode mix with
   `python3 studio/tools/validate_series.py studio/private/series/<CODE>`.
4. Write one line for one kind of person and one action. French is written separately.
5. Open the live page the line sends people to. Confirm that it loads, works on a phone and does what the line says.
   The copy in `public/` is a backup and proves nothing about the live site.
6. For a real event, read name, date, time zone, city, venue, price and link at the source, on the day of publishing.
7. Record each fact with its URL and time read in `studio/private/production/<EPISODE-ID>/brand.md`.

## Output format
Ruling, reason, exact wording in both languages, then:

| Fact | Value seen | Source URL | Read at | Verified |
|---|---|---|---|---|

## Quality bar
- The brand could be cut and the story would still be a story.
- The line promises only what the page does today.
- Tone fits the ending. After grief, the name alone or nothing.

## Stop conditions
- A date, price, venue or link cannot be verified today: remove it. Do not write "around" or "from".
- The page is broken or the form fails: report it to the owner. Do not edit site files from studio work.
- A fictional event could be taken for a real one with tickets.
- A paid placement lacks the platform's disclosure.
