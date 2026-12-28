---
name: social-media-distribution
description: Prepares and publishes an approved film on Instagram, Facebook, YouTube or TikTok, then proves it is live by reading it back. Use for release packages, first publishing tests and posting. Routes are untested.
---
| Platform | Route | State |
|---|---|---|
| Instagram, Facebook, YouTube | Zapier connector | Untested for this studio; no AI-label field seen on the upload actions |
| TikTok | Higgsfield TikTok connector; the owner submits the form | Untested for this studio |
| Buffer, n8n | none | Not connected |

## Steps
1. Get captions, cover and label step from `social-media-manager` in the episode's `captions.md`.
2. Confirm same-day results of `plugservices-brand-integration` and `copyright-compliance`.
3. Probe the final file: opens, right version, right language, inside the platform's limits, no watermark.
4. Agree the label method with the owner for this platform. If there is none that can be seen on the post, hold.
5. Obtain the owner's publish approval for this file on this platform. Record it in the format in `CLAUDE.md`.
   `.claude/hooks/studio_guard.py` blocks the call without it.
6. Read the destination account from the platform and compare it with the one the owner named.
7. Run `python3 studio/tools/post_log.py due` and `post_log.py record-attempt`. Then publish once, on one platform. For a first test, use private or unlisted where offered, if the owner agrees.
8. Read back from the platform: account, link, film, language, caption, cover, visibility, label. For TikTok, follow
   the publish status first, then look at the post.
9. Log with `post_log.py confirm` (link, read-back time, label yes or no) or `fail`. For a timeout use `fail --unknown`,
   which blocks any retry until someone has looked at the account.
10. Only after a confirmed result, go to the next platform.

## Output format
| Platform | State (confirmed live, held, unknown) | Link | Read back at | Label seen | Evidence |
|---|---|---|---|---|---|

## Quality bar
- "Live" is written only after the read-back.
- One film gives one post per platform and language. No duplicates.

## Stop conditions
- The result is a timeout or unclear. Do not resend; check the account until it is known.
- The post is live but wrong or unlabelled. Tell the owner at once with the fix or removal you propose.
- The hook blocks the call, the account differs, or the connector asks for payment.
