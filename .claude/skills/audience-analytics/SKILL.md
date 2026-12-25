---
name: audience-analytics
description: Collects and explains viewing, retention and return data per episode with sources and limits. Use for performance questions, retention drops, and before any claim about numbers.
---
## Steps
1. Write the question and the decision it will change. If no decision depends on it, do not collect it.
2. List posts from the post log, and use only posts confirmed live.
3. Take numbers from the platform: owner exports, or the connector's report and insight actions. These reads are
   untested here, so compare the first with what the owner sees in the app. Enter them with `post_log.py metrics`.
4. Store the raw export in `studio/private/reports/` with platform, account role, period, time zone and time read.
5. Line up posts by age (for example 24 hours, 72 hours, 7 days), not by calendar date.
6. Work out per platform: views, reached two or three seconds, reached the reveal, completed, replays, shares, follows, and
   whether the next episode opened higher.
7. Match drops to beats in the script. Name the second and the shot, and offer a cause as a guess.
8. Have `analytics-compliance-auditor` retrace every number that will reach the owner.

## Output format
| Episode | Platform | Age | Views | Reached reveal | Completed | Followed | Source file | Read at |
|---|---|---|---|---|---|---|---|---|

Then: what changed, likely reason with confidence in words, what we cannot know, one recommended action.

## Quality bar
- Definitions differ by platform; a combined total says so or is not given.
- Blank means not available. It never becomes zero or an estimate.
- With fewer than about ten comparable posts, describe; do not conclude.

## Stop conditions
- Access is missing: name the exact permission or export needed.
- The numbers from two sources disagree and the reason is unknown. Report both.
- The request would put account ids, revenue or personal data in a tracked file.
