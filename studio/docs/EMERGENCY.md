# Emergency

**Stop everything:** `python3 studio/tools/post_log.py pause --reason "why"`
This blocks new attempts through the log. It does not remove live posts, and it does not stop posts already scheduled inside a platform. Cancel those there.
**Start again:** `resume --by "Name"`

| What happened | Do this |
|---|---|
| Timeout; the post may be live | Look at the profile first. Live: `confirm`. Not live: `not-live POST --by "Name"`, which allows a retry. **Never post again to be safe.** |
| Three failures | A buffer episode is queued by itself. Check with `attention`. |
| The buffer episode failed too | The account or platform is the problem. Stop, sign in by hand, read the notices. No more episodes are used up. |
| No buffer left | Post nothing. A missed day is better than an unapproved film. |
| Live without an AI label | Add the label in the app. If you cannot, delete the post. |
| Wrong film, wrong fact or a real person recognisable | `pause`, take it down on **every** platform and in both languages, save a screenshot and the URL, tell the owner. |
| Copyright or music claim | Take the film down everywhere. Check the music licence before any reply. |
| Account locked or hacked | Change the password, sign out other sessions, reconnect the connector, `pause` until done. |
| Hurtful comments or a public complaint | Hide threats and slurs. Do not argue. The owner answers within one working day. |
| An event in a post was cancelled | Edit the caption or take the post down the same day. |
| Database damaged | Stop. Copy `studio/private/studio.db` away, restore the last copy, then compare with the live profiles before posting. |

A post you deleted stays `published` in the log, so it cannot go out twice. Write the removal in the weekly report.

**Back up** `studio/private/` every week to a private drive. Git does not hold it.

Before you resume: cause known, live profiles checked against the log, owner has said yes.
