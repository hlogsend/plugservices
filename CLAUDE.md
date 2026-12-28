# Project instructions

This repository holds two unrelated things.

1. **A backup of the plugservices.ca static site**: `public/`, `netlify/`, the `_redirects.*` and
   `netlify.toml.RECONSTRUCTED` files, `README.md`, `BACKUP-STATUS.md`, `RECOVERY-NOTES.md`, `RESTORE.md`.
   It is not a deployable copy; read `BACKUP-STATUS.md` before any site task.
2. **The operating layer of an AI short-drama studio**: `studio/`, `.claude/` and this file.

**Studio work never touches `public/`, `netlify/` or any other site file.** If a studio task seems to need
a site change, stop and tell the owner.

## This repository is PUBLIC
- Unreleased stories, character names, business numbers, account ids, emails, personal names, media and
  reports live only in `studio/private/`, which git ignores. Never quote them in a tracked file, commit
  message, branch name or pull request.
- In tracked files write `<CODE>` for a series and `<CODE>-001` for an episode.
- Do not send story content to outside services beyond the ones listed under Production.

## Where things are
| Path | What |
|---|---|
| `studio/private/UNIVERSE.md` | Shared facts and the writing contract. Read it before any story work. |
| `studio/private/series/<CODE>/bible.md`, `episodes.json` | One folder per series |
| `studio/private/production/<EPISODE-ID>/` | Shot list, prompts, takes log, voice and QA notes |
| `studio/private/approvals/` | Owner approval records |
| `studio/private/reports/` | Post log exports, analytics, weekly reviews |
| `studio/tools/validate_series.py` | `python3 studio/tools/validate_series.py studio/private/series/<CODE>` |
| `studio/tools/check_studio.py` | `python3 studio/tools/check_studio.py`; run after editing agents, skills or this file |
| `studio/tools/make_calendar.py`, `post_log.py`, `qa_film.py`, `dashboard_data.py` | Calendar, production log, film checks, dashboard data |

The tools in the last row are maintained separately. Read `--help` before first use. If one is missing,
say so and do its job by hand in writing; never report a check as run when it was not.

## Rules that are not negotiable
1. The owner approves every script, every final film and the first publishing test on each platform.
   Silence, an earlier yes for something else, or an agent's opinion is not approval.
2. No purchase, credit top-up, subscription, paid upgrade or ad spend without the owner's approval of that amount.
3. Every AI film carries the platform's own AI label. If the label cannot be set and seen, hold the film.
4. Nothing is "published" until a read-back from the platform shows it live: right account, right film,
   right caption, label visible. An accepted upload is not a read-back.
5. Never state an event date, price, venue or link that was not checked at its source that day.
6. No real person's face or voice, except adults the owner has cleared in `studio/private/cast/REAL-PEOPLE.md`,
   under the conditions there. No celebrities, unlicensed music, or copied shows, characters or posters.
7. Masters are watermark-free. A watermark is a reason to regenerate, never to crop, blur or paint over.
8. Reject a poor generation. A missed day is better than a bad film. The fallback is an approved buffer
   episode; if there is none, skip the day and say so.

## Approval records
Only the owner's own words create one. Quote them. Never write a record from inference.
`studio/private/approvals/<EPISODE-ID>-<gate>.json`, with gate `script`, `film` or `publish`:

```json
{"id": "<EPISODE-ID>", "gate": "publish", "status": "approved", "approved_by": "owner",
 "approved_on": "YYYY-MM-DD", "owner_words": "exact quote",
 "platforms": ["youtube"], "media": ["https://exact-url-of-the-approved-master.mp4"]}
```

- Also enter it in the log with `post_log.py approve`. The hook reads only the JSON file; the log tracks state.
- `platforms` uses `instagram`, `facebook`, `youtube`, `tiktok`. `media` holds the exact URL or file sent to
  the platform; for a text-only post, the exact text. A new render is new media and needs a new approval.
- After a platform's first test is confirmed live, an owner's film approval that names the platforms may be
  recorded as the publish record too, with the same quote.
- `.claude/hooks/studio_guard.py` blocks publish calls that no record covers, and git adds or commits that
  would carry `studio/private/`. It catches mistakes, not intent. If it blocks you, fix the cause; do not
  rephrase the command to get past it.

## Production and publishing routes
| Step | Route | State |
|---|---|---|
| Stills | Canva | In use for stills; check each one for a watermark and usage rights |
| Rendering | Higgsfield sandbox: Wan 2.2 image-to-video, Qwen3-TTS, MuseTalk, ffmpeg | Chosen; judge each output |
| Talking shots | Hugging Face free tools (LTX-2.5), then voice matching in the Higgsfield sandbox | Tested on one episode. Free daily limit; never work around it. The owner approves sending material **per episode** (`studio/private/approvals/<EPISODE-ID>-huggingface.json`) |
| Instagram | Zapier API request: create a `REELS` container with `is_ai_generated=true`, wait for `FINISHED`, publish, read the field back | **Works**: label read back on one live film |
| Facebook | Composio `FACEBOOK_PUBLISH_PAGE_REEL` with `file_url` and `is_ai_generated: true`; read back with `FACEBOOK_LIST_PAGE_REELS` (`fields`, never `access_token`). Not Zapier: its video action has no label | **Works** for posting. The label cannot be read back through the API or seen on the logged-out page, and editing it later was refused for lack of permission: someone signed in must look at the Reel |
| YouTube | Composio `YOUTUBE_MULTIPART_UPLOAD_VIDEO` as private, set `status.containsSyntheticMedia` through the API, read it back, then make it public | **Untested**: connected on 2026-12-26, but the daily quota was used up. It resets at midnight Pacific |
| Website | Pull request in `hlogsend/plugservices-web` (read its `CLAUDE.md`), test the Deploy Preview, merge, run its AFTER checks. Never from this repository | **Works**: `/watch` |
| TikTok | Higgsfield TikTok form (`tiktok_prepare_publish`, `is_aigc: true`); the owner submits it. Composio is connected and can list videos and stats, but TikTok lets it post privately only, and neither route can edit the profile | **Untested** for a public post |
| Buffer, n8n | none | **Not connected**; do not plan around them |

- Use the sandbox's open models. Higgsfield's hosted generators spend credits: rule 2 applies.
- The plain Zapier upload actions show no field for an AI label; use the routes above. Until a test proves how
  the label is set on a platform, films for that platform are held.
- `/watch` must always show "AI-generated fiction" beside the player.
- **Look for a known route before asking the owner.** Check this table, the owner's skills and earlier sessions
  first. If a route is blocked, try the next approved one, then ask for one small action. Never get around a
  login, quota or approval.
- **Chrome** works only where the Claude in Chrome extension is connected (tools `mcp__claude-in-chrome__*`),
  usually a session on the owner's computer. Look for those tools first. A cloud session started from a phone
  has not had them; there, use Composio sign-in links, which expire after 10 minutes.
- Connector tool names can differ between sessions. If a named tool is absent, report it; do not improvise.

## How work flows
script -> validator and reviews -> **owner** -> shot list and stills -> video and voice -> edit -> QA ->
**owner** -> captions and label -> publish -> read-back -> log -> comments and analytics

- `drama-orchestrator` runs the line. Start it as the main agent with `claude --agent drama-orchestrator`,
  because a subagent may not be able to start other agents. Otherwise the main session does its job by
  following the `drama-master-producer` skill.
- The agent that made something never signs it off. Reviewers have read-only tools and return findings.
- **Owner's quality gate (standing rule, 2026-12-27).** Before any film is shown as finished or published, run a loop
  (`/loop` with the superpowers skills): an improver agent fixes, then independent reviewer agents check the **entire** film
  and score it out of 100. Repeat until every reviewer gives 100. Scores must be honest: never tell a reviewer what
  score is wanted, never average, and never raise a score without a fix. Below 100, the film is **held** and the owner gets the real
  scores and what is left. This does not replace the owner's own approval.
- Every episode has a PlugServices ticket scene with a clear reason to open PlugServices, a clear reason to need the
  ticket, and smooth cuts in and out. It must never feel like an advert dropped into the story.
- Daily work: `daily-drama-production`. Weekly: `weekly-growth-review`.

## Reporting
Lead with the result, then evidence: file, command and output, or live link. Use the words **done**,
**held**, **rejected**, **untested** and **not run** exactly. Give small numbers as counts, not percentages.
