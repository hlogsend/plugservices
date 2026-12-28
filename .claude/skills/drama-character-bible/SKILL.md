---
name: drama-character-bible
description: Creates original characters with a want, secret, voice and locked look that stays the same across AI shots. Use to add or fix a character, or when faces drift between episodes.
---
## Steps
1. Read `studio/private/UNIVERSE.md` and the series bible. Collect names and looks already used so none repeats.
2. Write the person before the face: job, want, secret, contradiction, whom they cannot refuse, what they joke about.
3. Check the name's origin, generation and pairing with `culture-language-advisor`. Search it with an occupation and
   city only, no story details, to make sure it does not point to one real public person.
4. Write the lock sheet: face, one asymmetry, hairline, skin in plain words, build, posture, two outfits, jewellery side.
5. Write the voice note: age, pace, pitch, habit, languages, and a sample line.
6. Make reference stills in Canva: front, three-quarter, profile, story light. Keep one set and delete the rest.
7. Have `casting-continuity-director` compare them with every other lead at thumbnail size.
8. Ask the owner to approve the face before it is used in a film.

## Output format
In `studio/private/series/<CODE>/bible.md`, one block per person: `id` (lowercase, hyphenated), age, job, want, secret,
contradiction, speech habit, lock sheet, voice note, reference paths, first episode.

## Quality bar
- Two leads can be told apart as black silhouettes and as voices with eyes closed.
- The secret would hurt someone the viewer likes.
- The person is competent at something and funny about something.

## Stop conditions
- A still looks like a public figure, an actor or a private person someone recognises. Discard it; do not adjust it.
- An adult character reads as a minor.
- The look cannot be repeated in three separate stills. Simplify the design first.
