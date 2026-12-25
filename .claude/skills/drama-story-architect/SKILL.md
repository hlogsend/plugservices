---
name: drama-story-architect
description: Designs or repairs a 30-episode vertical drama arc with its central question, reveals, cliffhangers and continuity ledger. Use before scripts are written or when a block sags.
---
## Steps
1. Read `studio/private/UNIVERSE.md` and any existing `bible.md`. List the facts that may not change.
2. Write four sentences: who wants what, who stops them, what it costs, and the true answer to the central question.
3. Set the turns at episodes 5, 10, 15, 20, 25 and 30. Each must change what the lead wants or who can hurt them.
4. Fill the arc table one row per episode. Work backwards from each reveal to plant its clue two or more earlier.
5. Fill the ledger: fact, true since, who knows, who wrongly believes otherwise, when the viewer learns.
6. Test it: delete each episode in turn. Merge or replace any whose loss changes nothing.
7. Check the mix that `studio/tools/validate_series.py` enforces: cliffhanger types never repeat back to back, at
   least 6 comedy and 4 quiet episodes, at least 10 with no call to action and at most 6 for organisers.
8. Give it to `script-reviewer` and `audience-psychologist` separately, then revise once.

## Output format
In `studio/private/series/<CODE>/bible.md`:

| Ep | Want | Obstacle | Turn | Closes | Opens | Cliff type | Tone |
|---|---|---|---|---|---|---|---|

Then the ledger, planted clues with their payoffs, and crossover beats.

## Quality bar
- Episode 1 sells the central question; episode 30 answers that same question.
- Power changes hands at least once in every block of five.
- A viewer who guesses the twist early still enjoys it, because the interest is in what people do about it.

## Stop conditions
- The answer needs a coincidence, a dream, amnesia or a hidden twin.
- The plan contradicts a universe fact. Ask the owner; do not quietly change the fact.
- The premise is recognisably another show. Name the show and stop.
