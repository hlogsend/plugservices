# QA checklists

One "no" stops the film. Check English and French separately.

## 1. Script
- [ ] `validate_series.py` passes for the series
- [ ] With the sound off, something is visibly wrong within two seconds
- [ ] It answers the last cliffhanger in the first 10 seconds and opens a different question
- [ ] At most 45 English and 52 French words; at most 3 speakers and 2 locations
- [ ] A native speaker has read the French; every `needs_native_check` item is cleared
- [ ] No joke about an accent, nationality, religion or poverty
- [ ] No real person (cast members cleared in `studio/private/cast/REAL-PEOPLE.md` excepted), brand, song or venue
- [ ] It agrees with the series bible and the earlier episodes
- [ ] The closing card is true for the calendar ("TOMORROW" or "NEXT")

## 2. Film
Automatic check: `ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration FILE`
- [ ] 1080 x 1920, H.264, AAC, 30 frames a second, 30.0 seconds
- [ ] Watched once with sound, once muted, once on a phone
- [ ] One frame from every shot checked: face, hands, outfit, jewellery, background
- [ ] The same person looks the same in every shot and matches the reference
- [ ] No moving lips where there is no matching speech
- [ ] No invented text, logo or screen made by the video model
- [ ] Subtitles match the words, are spelled correctly and stay clear of app buttons
- [ ] Voices are clear over the music; the licence for the music and voices is on file
- [ ] The end card shows the logo, plugservices.ca and one call to action
- [ ] It cannot be mistaken for a real testimonial; organizer stories say "Dramatization / Fiction"

## 3. Publish
- [ ] Script, film and publish approvals are logged with a name, for this exact file
- [ ] Right language, right episode, right account
- [ ] The AI label is on
- [ ] The caption fits the limit; the link has the right platform, episode and language
- [ ] Any real event shown is still upcoming and matches its listing
- [ ] `record-attempt` was accepted before sending
- [ ] After posting: opened the live post, it plays, the label shows, the link or bio link opens
- [ ] `confirm` was run with the URL and the time
