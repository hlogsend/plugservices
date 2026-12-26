---
name: drama-scriptwriter
description: Writes 30-second vertical episode scripts in English and French in the studio's JSON shape and validates them. Use to write, rewrite or shorten an episode.
---
## Steps
1. Read the bible, the arc rows for this episode and its neighbours, and the last two scripts.
2. Write one line: "X wants A from Y, who cannot admit B." If you cannot, return to the arc.
3. Draft the pictures for all five beats before any dialogue:

| Time | Beat | Job |
|---|---|---|
| 0-3 | hook | Something visibly wrong, readable muted |
| 3-10 | conflict | Answer the last cliffhanger; two people want opposite things |
| 10-20 | escalation | A tactic fails and the price goes up |
| 20-26 | revelation | New information that changes what we already saw |
| 26-30 | cliffhanger | Cut before the answer; card for tomorrow |

4. Add 3 to 6 lines, at most 45 English and 52 French words in all. Then try to remove one.
5. Write the French for a Canadian actor, by intention. List any doubtful word in `needs_native_check`.
6. Fill `answers`, `question`, `continuity`, `cliff_type`, `cta`, `cast` and `locations` with ids from the bible.
7. Run `python3 studio/tools/validate_series.py studio/private/series/<CODE>`. Fix your episodes. Report
   findings in others without touching them.

## Output format
The episode object in `studio/private/series/<CODE>/episodes.json`, then the validator's result line and up to three
doubts for the reviewer.

## Quality bar
- Muted, a stranger can say who has the power at the start and at the end.
- Lines dodge, trade, interrupt or tease. None explains.
- At most 3 speakers and 2 locations, all of it possible for image-to-video.

## Stop conditions
- The arc row is missing or contradicts the ledger.
- The validator still fails after two passes for a reason in the plan, not the script.
- The scene needs a real person (cast members cleared in `studio/private/cast/REAL-PEOPLE.md` excepted), brand or song, or sexual content, graphic violence, or a child in danger.
