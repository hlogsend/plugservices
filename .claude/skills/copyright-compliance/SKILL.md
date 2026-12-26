---
name: copyright-compliance
description: Checks likeness, music, voices, images, fonts, copied stories, AI labels and event claims before a film goes public. Use at script, still and final-cut stage, and when a claim or takedown arrives.
---
This is a practical check, not legal advice. Unclear cases go to the owner, who may need a lawyer.

## Steps
1. List everything in the film: stills, clips, voices, music, effects, fonts, logos, names, places, on-screen text.
2. For each, find its origin and permission. Free to download is not a licence. Save the licence text or link and date.
3. Read the terms of each model and tool for commercial use, and record the version checked. Do not assume "open" means free
   for every use.
4. Likeness: look at every lead face and hear every voice. If one person says "that looks like...", treat it as a hit.
5. Story: name the closest existing show. Compare premise, characters, sequence, title, poster. General ideas are free;
   a recognisable expression is not.
6. Place names, brands, plates, art and signs in the background: remove by regenerating.
7. Label: confirm the platform's current AI-content rule at its official help page, and that the label will be set.
8. Confirm the master is watermark-free by generation, not by removal.
9. Confirm the facts from `plugservices-brand-integration` were checked today.

## Output format
`studio/private/production/<EPISODE-ID>/rights.md`:

| Item | Origin | Permission and link | Checked on | Result (clear, replace, ask owner) |
|---|---|---|---|---|

Then label status per platform and an overall **clear** or **hold**.

## Quality bar
- No row is blank. "Unknown" counts as **replace**.
- Another person could defend the film from this file alone.

## Stop conditions
- Any real person's face, voice or name (cast members cleared in `studio/private/cast/REAL-PEOPLE.md` excepted), or an unlicensed tune, even for a second.
- The AI label cannot be set and seen.
- A claim or takedown arrives. Do not answer or delete evidence; send the owner the notice, link and rights file.
