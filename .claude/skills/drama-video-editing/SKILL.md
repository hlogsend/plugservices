---
name: drama-video-editing
description: Assembles accepted clips and sound into watermark-free 9:16 masters with captions and cards, then runs film QA. Use for rough cuts, final cuts, language versions and fixes.
---
## Steps
1. Gather only clips marked accepted in `takes.md` and lines marked chosen in `audio.md`.
2. Probe each clip with ffprobe. Bring everything to 1080x1920 and one constant frame rate from 23 to 60 fps.
3. Cut muted. Then add dialogue, reactions, effects and silence. Move the reveal until it lands.
4. Add screens, messages and cards as edit layers, spelled exactly as in the script.
5. Add captions from the approved words. Keep them out of the bottom fifth and right edge and off mouths.
6. Export per language: captioned master and clean master, H.264 and AAC in MP4. Keep the ffmpeg script beside them.
7. Run QA. Use `studio/tools/qa_film.py` if it exists, after reading its `--help`. If it does not, do these by hand:
   - duration, size, fps and codecs from ffprobe; loudness and peak from ffmpeg
   - black or frozen stretches with `blackdetect` and `freezedetect`
   - a frame every half second, all inspected for watermark, bad hands, drift and spelling
   - one viewing muted, one with sound only, one complete
8. Hand it to `creative-director` and `executive-producer`, then ask the owner to approve that exact file.

## Output format
`<EPISODE-ID>-<lang>-v<N>.mp4`, a contact sheet, the edit script, and `studio/private/production/<EPISODE-ID>/qa.md`:

| Check | Measured | Limit | Result (pass, fail, not run) |
|---|---|---|---|

## Quality bar
- The first frame is already the hook. There is no fade in, logo or title before it.
- Every cut gives new information or a reaction.
- The last picture is worth remembering without the card.

## Stop conditions
- A watermark or generation fault is in a needed shot. Get a new take; do not crop or cover it.
- The edit cannot work without new shots: list them and stop.
- Any change after the owner's approval. It is a new version and needs a new approval.
