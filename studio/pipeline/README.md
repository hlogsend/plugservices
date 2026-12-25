# Film pipeline (free route)

These scripts run inside the Higgsfield cloud sandbox (size `xl`, 4 CPUs), not in this repository. They use open
models only, so they spend no credits. They are kept here because the sandbox can be wiped.

| Order | Script | Does | Notes |
|---|---|---|---|
| 1 | (Canva stills) | One approved still per shot, 9:16 | Reject wrong anatomy here: animation never repairs it |
| 2 | Wan 2.2 TI2V-5B Turbo, 4 steps | Still to clip, 480x832, 24 fps | About 5 to 9 minutes for a 2.4 s shot. 704x1280 took over 6 minutes a step: not practical on CPU |
| 3 | `decode_tiny.py` | Latents to picture | Needs `taehv.py` and `taew2_2.pth` (TAEHV) beside it |
| 4 | `rank_voices.py` | Reads every voice take back and measures how alive it is | Pick the take with the right words, right length, then the widest pitch movement |
| 5 | `landmarks.py`, `lipsync.py`, `match_tone.py` | MuseTalk lip sync and skin match | Talking shots only, once per language |
| 6 | Real-ESRGAN | 1080x1920 | |
| 7 | per-episode edit and score | Kept with the episode in `studio/private/production/<EPISODE-ID>/` | Phone screens, titles, subtitles and logo are drawn here, never by the image model |
| 8 | `studio/tools/qa_film.py` | Measures the master | Then a person watches it |

Background jobs stop after 15 minutes. Every step skips work already done, so start the same command again.
If another project's job is running in the sandbox, wait for it.
