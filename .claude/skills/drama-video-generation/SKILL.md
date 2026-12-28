---
name: drama-video-generation
description: Renders approved shots with Wan 2.2 image-to-video in the Higgsfield sandbox, logs every take and rejects weak ones. Use when a shot list and approved stills exist.
---
Route: `sandbox_exec` on the Higgsfield connector, with open models. Its hosted generators and GPU rental can spend
credits; they are not part of this route without the owner's approval of the amount.

## Steps
1. In the sandbox, check what is there before planning: GPU, free disk, model files, ffmpeg. Record what you find.
   If Wan 2.2 cannot run there, stop and report. Do not switch to a paid model.
2. Bring in stills and confirm each opened at the expected size. Check them again for watermark and hands.
3. Render the riskiest shot small and short. Measure how long it took and use that to estimate the rest.
4. Render the others. Log model variant, seed, steps, size, frames, fps, prompt, time taken and file per take.
5. For each clip, extract first, middle and last frames and look at them full size beside the reference.
6. Accept or reject with a reason. Retry changing one thing at a time, three takes at most of the same failure.
7. Trim the unstable tail. Copy accepted clips out of the sandbox and confirm the copies open.

## Output format
`studio/private/production/<EPISODE-ID>/takes.md`:

| Shot | Take | Model | Seed | Settings | Seconds to render | Verdict | Reason | File |
|---|---|---|---|---|---|---|---|---|

Then accepted, rejected and redesign lists.

## Quality bar
- Identity, clothing and light hold to the last frame used.
- Nothing melts, multiplies or slides. A viewer pausing anywhere sees a possible photograph.
- No watermark in any still, clip or model output.

## Stop conditions
- Three takes fail the same way: return the shot for redesign.
- The time left cannot cover the remaining shots: offer the approved buffer episode or a missed day.
- Any step asks for payment, credits or an upgrade.
