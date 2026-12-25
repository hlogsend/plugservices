# Integrations

Status reported on 25 December 2026. "Connected" means the sign-in exists. **No route has published a film yet.**

| Service | Status | Used for | Next proof needed |
|---|---|---|---|
| Instagram (Zapier) | Connected, publishing untested | Reels | One approved test post, read back, AI label visible |
| Facebook Pages (Zapier) | Connected, publishing untested | Reels, comments | Same |
| YouTube (Zapier) | Connected, publishing untested | Shorts | Same |
| TikTok (Higgsfield connector) | Connected, untested | Posts; the owner submits the form | Same, and confirm the post is public: TikTok keeps posts private until a posting app passes its audit |
| Canva | Working | Stills, end cards | None |
| Higgsfield sandbox | Working | Animation, voices, ffmpeg | None. It is shared: never stop another job |
| Buffer | Not connected | | |
| n8n | Not hosted; workflows tested on a temporary install | Schedules | A private always-on machine |
| HeyGen | Not connected | | |
| ElevenLabs | Not connected | | |
| Kling (direct) | Not connected | | |
| Runway | Not connected | | |
| DaVinci Resolve | Not connected | | |

Nothing in this kit needs the unconnected services. No paid plan or advertisement without the owner's written yes.

## Test one platform at a time
1. Approve one film for it and run `record-attempt`.
2. Post with the AI label on. The Zapier upload actions show no label field; if there is no way to set it, stop and post by hand in the app.
3. Open the post while signed out. Check that it is public, plays in full and shows the label.
4. `confirm` it, then change the status above.

## n8n
Files: `studio/n8n/*.json`. They contain no credentials, arrive inactive, and every publishing, reading and email step is disabled.

Needs:
- Node 24 or newer (n8n 2.50.20 requires it).
- `STUDIO_DIR=/path/to/this/repository`
- `NODES_EXCLUDE=[]`, because n8n switches off its Execute Command step by default. That step can run any command on the machine, so keep n8n private, behind a login, with no public address.
- Python 3.11 or newer on the same machine. The official Docker image may not include it.
- Current time-zone data. `node -p "new Date('2027-01-12T00:00Z').toLocaleString('en-CA',{timeZone:'America/Edmonton'})"` must show 6:00 p.m. on 11 January.

Import: `n8n import:workflow --input=studio/n8n/daily-production.json`, once per file.

To open publishing, all of these, in this order: connect the route and its credential inside n8n; make the publishing step answer `{permalink}` or `{definite_error, message}`; make "Read the post back" answer `{permalink, read_back_ok, ai_label_seen}`; enable those steps; set `publishing_enabled` to true; activate the workflow. The `example.invalid` addresses are placeholders. Zapier and Higgsfield connections made in Claude are not usable by n8n; each needs its own there.

Keep passwords and keys in n8n's credential store, never in these files.
