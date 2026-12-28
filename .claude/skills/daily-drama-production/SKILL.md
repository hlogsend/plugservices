---
name: daily-drama-production
description: The daily routine for one episode, from checking yesterday's post to today's release or a deliberate skip. Use for "run today", the morning check, or a scheduled daily session.
---
## Steps
1. **Yesterday.** Open each logged link. Confirm it is still live, labelled and correct. Report any problem before new work.
2. **Today's film.** Run `python3 studio/tools/post_log.py due`, then `attention`. The plan comes from
   `studio/tools/make_calendar.py`. Check its film and publish approvals, and that the file is the one approved.
3. **Facts.** Recheck event facts and links today, even if they were right yesterday.
4. **Publish.** Follow `social-media-distribution`, one platform at a time, through to read-back.
5. **Comments.** `community-manager` sorts and drafts. Escalations go to the owner now, not in the summary.
6. **Tomorrow.** Move the next episodes on by their earliest gate with `drama-master-producer`. Test the riskiest shot first.
7. **Buffer.** Run `python3 studio/tools/post_log.py buffer` and report the number against its target. While it is
   low, making films comes before everything except live problems.
8. **Close.** Write the day's note in `studio/private/reports/`.

If today's film is not ready:

| Situation | Do |
|---|---|
| Small fix, time left, owner available | Fix, new QA, new approval |
| An approved buffer episode fits the story order | Publish that, and say so |
| Buffer would spoil or confuse the order | Skip the day |
| Nothing approved | Skip the day and tell the owner why |

## Output format
Live today (links, read back at), held or skipped with reason, owner decisions needed, buffer count, tomorrow's risk.
Under 200 words.

## Quality bar
- A skipped day with a clear reason is a normal result. A bad film is not.
- Everything called done today has evidence from today.

## Stop conditions
- A live post is unlabelled, wrong or disputed. Handle that before publishing anything new.
- No owner approval for today's exact file.
- A route fails twice. Hold that platform and report; do not try an untested path to save the date.
