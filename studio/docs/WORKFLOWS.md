# Workflows

## Making a film
```mermaid
flowchart LR
  S[Script] --> A1{Owner approves script}
  A1 -- no --> S
  A1 -- yes --> F[Stills, motion, voices, edit EN and FR]
  F --> Q{Film checklist}
  Q -- fail --> F
  Q -- pass --> A2{Owner approves film}
  A2 -- no --> F
  A2 -- yes --> A3{Owner approves posting}
  A3 -- yes --> B[(Buffer: 14 days)]
  F -. new file cancels approvals .-> A2
```

## Publishing one post
```mermaid
flowchart TD
  D[Due and approved] --> R[Record attempt]
  R --> P[Send with AI label]
  P --> X{Answer}
  X -- post link --> RB[Read the live post back]
  RB -- seen --> OK[Published: URL and time]
  RB -- not seen --> U
  X -- refused --> N{Attempts used}
  X -- timeout --> U[Unknown: a person looks]
  U -- live --> OK
  U -- not live --> N
  N -- 1 --> W1[Wait 5 min] --> R
  N -- 2 --> W2[Wait 20 min] --> R
  N -- 3 --> FB{Approved buffer episode?}
  FB -- yes --> D
  FB -- no --> O[Tell the owner, post nothing]
```
A buffer episode that also fails three times goes straight to the owner.

## States of a post
```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> in_flight: record-attempt
  retry_wait --> in_flight: record-attempt
  in_flight --> published: confirm
  in_flight --> retry_wait: fail (1 or 2)
  in_flight --> failed: fail (3)
  in_flight --> needs_check: fail --unknown
  needs_check --> published: confirm
  needs_check --> retry_wait: not-live
  needs_check --> failed: not-live (3)
  failed --> queued: requeue
  published --> [*]
```

## From pilots to daily
```mermaid
flowchart LR
  P[5 pilot films] --> M[Waiting period, then measure] --> G{Private rule met?}
  G -- yes --> C[make_calendar --resume-date] --> D[Daily]
  G -- no --> T[Change one thing] --> P
```

## The week, Calgary time
```mermaid
flowchart LR
  A[07:00 daily: open work and buffer] --> B[09:00 daily: numbers]
  B --> C[Every 5 min: due posts, locked]
  C --> D[Every 30 min: problems and fallback]
  D --> E[Monday 08:00: weekly report]
```
Files, in the same order: `daily-production`, `daily-metrics`, `publish-with-retry`, `emergency-fallback`, `weekly-report` in `studio/n8n/`.
