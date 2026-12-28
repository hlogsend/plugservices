---
name: weekly-growth-review
description: The weekly review of releases, audience, organiser leads, quality and process that ends in one change. Use at week end or for "how did the week go".
---
## Steps
1. Fix the period and time zone. Start from `python3 studio/tools/post_log.py weekly-report`. Reconcile planned, approved, logged and really live posts with
   `analytics-compliance-auditor`. Mismatches open the report.
2. Pull numbers with `audience-analytics`. Compare posts at the same age, and with the previous week where that exists.
3. Watch the best and worst film again, muted. Write what a viewer saw in the first three seconds of each.
4. Review waste: takes per accepted shot, the commonest rejection, gates that waited longest, missed days and why.
5. Decide on open tests with `social-media-growth`: keep, stop or no conclusion.
6. Review organiser leads: conversations, listings live, refusals. No names in the summary.
7. Choose **one** change for next week, one owner for it and how we will know. Write it as an edit to an agent, a skill
   or the arc. A lesson that changes no file will be forgotten.
8. After any edit to agents or skills, run `python3 studio/tools/check_studio.py`.
9. Propose next week's plan sized to what the studio delivered this week, not what it hoped to.

## Output format
`studio/private/reports/week-<YYYY-MM-DD>.md`, two pages at most:
1. The week in three sentences
2. Published and confirmed, with links; held and skipped, with reasons
3. Audience table with sources and time read
4. What we learned, and how sure we are
5. Decisions for the owner
6. The one change, and next week's plan with buffer count

## Quality bar
- Bad news is on the first page, in plain words.
- No cause is claimed from one post. No number lacks a source.
- The owner can decide everything asked in five minutes.

## Stop conditions
- Post records and platforms do not match: settle that before discussing growth.
- Fewer than three posts are old enough to compare: report facts and skip conclusions.
- The plan needs spending: put it to the owner with the amount and wait.
