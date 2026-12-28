---
name: drama-voice-production
description: Produces directed English and French character voices with Qwen3-TTS, lip sync with MuseTalk, and a phone-ready mix. Use when a script is approved and lines, sound or sync are needed.
---
## Steps
1. Take lines only from the approved script. Confirm `needs_native_check` is empty for the lines you will record.
2. For each character, load the saved voice description. If new, design a fictional voice; never clone a real one.
3. Write a direction per line: intention, listener, what is being hidden, pace.
4. Generate at least three readings. Choose against the picture, not in isolation.
5. Check every name and place by ear. Respell for the model if needed and note the respelling.
6. Run MuseTalk on frontal, mouth-visible shots only. View the mouth area full size, then in motion.
7. Lay room tone, effects and, if licensed, music. Leave one real silence before the reveal.
8. Mix, then measure with ffmpeg's `loudnorm` or `ebur128` filter. Aim near -14 LUFS, true peak under -1 dBTP.
9. Listen on a phone speaker at low volume. If you cannot, write "phone check not run".

## Output format
Files `<EPISODE-ID>-<lang>-L<NN>-<character-id>.wav`, stems and mix, plus
`studio/private/production/<EPISODE-ID>/audio.md`:

| Line | Lang | Direction | Take | Respelling | Synced | Native ear |
|---|---|---|---|---|---|---|

Then a licence table: item, source, licence, link, date checked.

## Quality bar
- Speakers interrupt and hesitate like people. No two lines in a row have the same tune.
- Each language keeps its own timing. No stretched or squeezed speech.

## Stop conditions
- A voice resembles a real person, or a sound has no licence on file.
- The model mispronounces a language it does not support. Rewrite the line or use a consenting human speaker.
- Sync still looks wrong after two tries. Play the line on the listener's face.
