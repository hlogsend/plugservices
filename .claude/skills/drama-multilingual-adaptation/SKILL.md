---
name: drama-multilingual-adaptation
description: Adapts scripts, captions and cards between Canadian English and Canadian French, and controls lines in other languages. Use for French versions, subtitles, or any word needing a native check.
---
## Steps
1. For each line, write what the speaker is trying to do and what they hide. Translate that, not the words.
2. Draft the French aloud. Choose `tu` or `vous` for each pair of characters, record it, and change it only as a story event.
3. Replace jokes, sayings and insults that do not travel with ones that do the same job.
4. Compare word counts with the limit of 52 for French, and spoken time with the beat. Cut meaning before speed.
5. Adapt the title and card separately. A good English title is often a flat French one.
6. Keep a series glossary in the bible: names, forms of address, repeated phrases, what stays untranslated.
7. Send it to `culture-language-advisor`. List each word from a language nobody here can vouch for.
8. Get a native speaker's answer for those words through the owner. Then clear `needs_native_check`, with who by role and when.
9. Run `python3 studio/tools/validate_series.py studio/private/series/<CODE>`.

## Output format
Updated `fr`, `title_fr` and `card_fr` fields, plus notes:

| Line | Intention | English | French | What changed and why | Native check |
|---|---|---|---|---|---|

## Quality bar
- A French-speaking viewer would believe the scene was written in French.
- Typography is right for Canada: accents on capitals, « guillemets » with spaces, a space before the colon, and none
  before `?`, `!` or `;`.
- Characters from different places do not share one French.

## Stop conditions
- No native speaker is available for a word that matters: rewrite the line without it.
- The adaptation changes a story fact: return it to the writer.
- The chosen voice cannot say it properly in that accent.
