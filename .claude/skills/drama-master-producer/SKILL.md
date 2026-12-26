---
name: drama-master-producer
description: Runs a short-drama episode or series from idea to confirmed publication through every gate. Use for "make an episode", "start a series", "what is the state of production", or when several drama skills are needed together.
---
Load this first when a request covers more than one stage. For a single stage, use that stage's skill.

## Steps
1. Read `CLAUDE.md` and `studio/private/UNIVERSE.md`. If the universe file is absent (a fresh clone of the public
   repository), stop and ask the owner for the private folder.
2. Name the scope: which `<CODE>`, which episodes, which languages, which platforms, by when.
3. Build the state table from files, not memory: series folder, `studio/private/production/`, approvals, reports.
4. Take the earliest unfinished gate and run its skill:

| Gate | Skill | Passes when |
|---|---|---|
| Arc and cast | `drama-story-architect`, `drama-character-bible` | The answer to the central question is written down |
| Script | `drama-scriptwriter`, `drama-script-auditor` | Validator OK, reviewers pass, **owner approves** |
| Languages | `drama-multilingual-adaptation` | Nothing left in `needs_native_check` |
| Picture | `drama-cinematic-production`, `drama-video-generation` | Every shot accepted in the takes log |
| Sound | `drama-voice-production` | Lines, mix and licences recorded |
| Cut | `drama-video-editing` | QA passed, **owner approves this exact file** |
| Brand and rights | `plugservices-brand-integration`, `copyright-compliance` | No unverified fact, no unlicensed item |
| Release | `social-media-distribution` | Read-back confirms it live and labelled |

5. Give work to the matching agent and have a different one check it.
6. Collect owner decisions into one message. Record answers in the approval format from `CLAUDE.md`.
7. Close with the state table and the next gate for each episode.

## Output format
State table (episode, gate, state, evidence path, blocker), owner decisions needed, held items, next action.

## Quality bar
Each state has evidence. No gate is skipped because the date is near. Two failed retries at a gate lead to a
redesign or a hold, not to a lower standard.

## Stop conditions
- An owner approval is needed and not given.
- Something would cost money that has not been approved.
- A required tool or connector is missing: report which one and what still can be done.
