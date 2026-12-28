---
name: drama-cinematic-production
description: Turns an approved script into a 9:16 shot list with stills, lighting, motion prompts and fallbacks suited to image-to-video. Use after script approval and before rendering.
---
## Steps
1. Confirm the script's approval record in `studio/private/approvals/`. Without it, plan nothing.
2. Read the lock sheets, location notes and the takes logs of earlier episodes for what failed.
3. Split the 30 seconds into about 8 to 12 shots. Give each one a job in the story, and drop any without one.
4. Choose size, angle and depth for the tall frame. Eyes in the upper third; bottom fifth and right edge clear.
5. Write the still prompt (person by lock sheet, place, frame, light source, expression in physical terms) and the
   motion prompt (one movement, one speed).
6. Rate risk, and write a simpler fallback for each high-risk shot.
7. Mark which shots carry speech with a visible mouth. Keep them few, frontal and medium.
8. Have `creative-director` review the stills before anything is animated.

## Output format
`studio/private/production/<EPISODE-ID>/shots.md`:

| Shot | Beat | Sec | Size and angle | Still prompt | Motion prompt | Mouth visible | Risk | Fallback |
|---|---|---|---|---|---|---|---|---|

Then the light plan, colour owner, poster frame and first shot to test.

## Quality bar
- The contact sheet alone tells the story in order.
- At most three high-risk shots. Any object passing between hands is cut around, not shown.
- Phone screens, signs and messages are added in the edit, never generated.

## Stop conditions
- The story needs an image the renderer has repeatedly failed at, and no fallback keeps the meaning. Return to the writer.
- A still carries a watermark, a logo, a copied composition or a likeness.
- The plan would need a paid model.
