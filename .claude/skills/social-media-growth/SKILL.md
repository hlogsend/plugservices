---
name: social-media-growth
description: Designs small, honest experiments that raise completion and returning viewers for the series. Use for "how do we grow", weak hooks, falling results, or choosing the next test.
---
## Steps
1. Gather the post log and exports from `studio/private/reports/`. If there are none, say growth cannot be read yet and
   help publish well first.
2. Find the weakest step, comparing posts at the same age:

| Step | Question | Usual cause when weak |
|---|---|---|
| Stopped | Did they stay past two seconds? | The first frame has no visible problem |
| Held | Did they reach the reveal? | The conflict is explained, not played |
| Returned | Did the next episode start stronger? | The cliffhanger is vague or repeated |
| Found | Can a new viewer reach episode 1? | Numbering, playlist or pinned post missing |
| Acted | Did they visit or list? | The card asks the wrong person |

3. Write one hypothesis: "If we change X, Y moves, because Z." Name the measure, evidence needed and decision date.
4. Change one thing. Leave the story order and approved content alone; a new cut needs the owner's approval.
5. On the decision date, write **keep**, **stop** or **no conclusion**, with counts.
6. Turn a keep into a rule for one named agent or skill, and propose the edit.

## Output format
Test register in `studio/private/reports/tests.md`:

| Test | Step | Change | Measure | Needed evidence | Decide on | Result | Decision |
|---|---|---|---|---|---|---|---|

## Quality bar
- No more than two live tests. Losing and empty tests stay in the register.
- Results in counts first. Below a hundred, no percentages alone.
- A single hit is reported as a hit, not a method.

## Stop conditions
- The idea needs bought followers, fake comments, engagement groups, scraping or bulk messages.
- It needs ad spend. Prepare the case with an amount and wait for the owner.
- The content is weak. Fix the episode; do not promote it.
