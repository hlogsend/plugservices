# Video templates

## Shot grammar, 30 seconds
| Time | Beat | Shots | Rule |
|---|---|---|---|
| 0-3 | Hook | 1, close or medium | Something is wrong and visible by second 2. No logo, no establishing shot. |
| 3-10 | Conflict | 2, about 3.5 s each | Settle the last cliffhanger. Put two people in opposition. |
| 10-20 | Escalation | 3, about 3.3 s each | Each shot is tighter than the one before. |
| 20-26 | Revelation | 2: the thing, then the face that sees it | Hold the face for at least 2 s. |
| 26-30 | Cliffhanger | 1, then the card | Cut before the answer. The end card sits here. |

Nine or ten shots, 5 to 8 of them generated. Reuse a still with a slow push for the others.

- Keep eyes in the upper third and leave the bottom fifth clear for captions and buttons. Check real safe areas on a phone.
- One move per shot: slow push, slow pull or locked. Never a push and a pan.
- Stay on one side of the two characters so they keep facing each other.
- Wan 2.2 makes no lip sync: generate with the mouth closed. Put most speech over the listener, a back, hands or an object. Use MuseTalk only on a nearly frontal face with a clear mouth, then check the mouth in motion.
- Subtitles: at most two lines and about 32 characters a line, on screen for at least one second.
- Sound: one room tone, one music bed, one accent at the revelation. The film must still work muted.

## Order of work
Reference stills, shot stills, motion, voices, edit, subtitles, end card, export, QA. Do not animate a still that has the wrong face.

## Still prompt
```
Vertical 9:16 film still. [Character, exactly as in the reference: age, face, hair, outfit, jewellery].
[One action, caught mid-movement]. [Place, with two concrete details].
[Shot size], [lens, e.g. 50mm], eye level. [Main light and its direction], [palette from the series bible].
Mouth closed. Natural skin texture. Empty space in the lower fifth.
No text, no logo, no watermark, no extra people.
```
Attach the character's reference image every time. Copy the description word for word from the bible; never paraphrase it.

## Motion prompt
```
[Camera: locked / slow push in]. [Subject] [one small physical action]. [One moving detail: fabric, steam, light].
Mouth stays closed. Face, clothes and background do not change. Natural speed.
```
One action per clip. Two actions in one clip usually break hands or faces.

## Repairs
| Fault | Fix |
|---|---|
| Face drifts | Shorter clip, wider shot, regenerate from the still |
| Bad hands | Crop, hide behind an object, or hold the still |
| Lips move without speech | Cut to the listener |
| Garbled text on a screen | Generate a blank screen, add the text in the edit |
| Outfit changes | Return to the reference image; do not fix it with words |

Three failed tries on one shot: rewrite the shot.

## End card, last 2 to 4 seconds
Story card first ("NEXT: ..." / "À SUIVRE : ..."), then the logo, `plugservices.ca` and **one** action:
- user: `Find your next event` / `Trouvez votre prochain événement`
- organizer: `List your event` / `Publiez votre événement`
- none: logo and address only

Add all lettering in the edit, never in a prompt.

## Export
```
ffmpeg -i edit.mov -t 30 -r 30 -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 -movflags +faststart out.mp4
```
