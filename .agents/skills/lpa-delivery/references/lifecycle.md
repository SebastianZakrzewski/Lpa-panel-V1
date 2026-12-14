# Delivery lifecycle (end-to-end)

```mermaid
flowchart TD
  gate[Prerequisites merged?] -->|no| halt[Halt and report]
  gate -->|yes| pick[tickets.py next / status]
  pick --> hitl{hitl true?}
  hitl -->|yes| owner[Owner approval]
  hitl -->|no| start[mark in-progress]
  owner --> start
  start --> code[Cloud agent: branch + PR]
  code --> review[Independent grok-4.7 bmad-code-review thorough]
  review --> leak[Leak grep on diff]
  leak -->|fail| fix1[One coder fix pass]
  fix1 --> review
  leak -->|pass| ci[Watch 10 quality gates]
  ci -->|fail once| fix1
  ci -->|fail again| esc[Escalate owner with diagnosis]
  ci -->|pass| linear[Update Linear SEL card]
  linear --> wait[Owner merge squash explicit only]
  wait --> done[Owner may ask mark done]
```

## Phase notes

### 1. Prerequisites

See SKILL.md hard gate: `lpa-delivery` extension + harness PR #14 + branch protection.

### 2. Pick and authorize

Follow `picking-work.md`. Resolve blockers in `status` before coding.

### 3. Code

Follow `coding-agent.md`. Exactly one PR per story.

### 4. Review

Follow `review.md`. Reviewer is isolated from coder chat.

### 5. CI

Follow `ci-and-gates.md`. Maximum one autonomous fix loop for CI/review failures before escalation.

### 6. Linear

Follow `linear-sync.md`. Update the mapped SEL-200…211 issue.

### 7. Merge and done

- Merge: **owner explicit word only**, squash, title includes `(#N)`.
- `done` in repo store: **owner explicit word only** via Sofia `mark`.

### Mid-flight changes

If implementation reveals plan errors, dependency shifts, or AD/INV tension → Sofia **`REPLAN`** on `bmad-agent-po`, coordinate Winston when architecture companions are stale, then resume delivery.