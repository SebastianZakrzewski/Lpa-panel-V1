# Brief templates

Keep briefs short. Point to standards instead of copying them:

- [`implementation-workflow.md`](implementation-workflow.md) — pre-push gate, review tiers, sizing, parallel work
- [`db-and-test-pitfalls.md`](db-and-test-pitfalls.md)
- [`quality-gates.md`](../implementation/quality-gates.md)
- [`context-packs.md`](../implementation/context-packs.md)
- Story leaf file and paths in its `context:` list

Use `@example.com` only in examples. No real names, production hostnames, amounts, or contract details.

---

## Implementation brief (coder)

**Story:** `<id>` — `<title>`  
**Branch:** `cursor/<story-slug>`  
**Base:** `integration/panel-v1`  
**Risk:** `<high|medium|low>`

### Scope (this PR only)

- …

### Acceptance criteria

- [ ] …

### Risks and seams

- …

### Out of scope

- …

### Agent instructions (verbatim line)

Subagents only on grok-4.7 medium fast off; if the model can't be set, run lenses sequentially yourself.

**Before push:** `bash scripts/prepush-gate.sh` (report summary in PR body).

---

## Review brief — full (`risk: high`)

**Story:** `<id>`  
**PR:** `<url>`  
**Reviewed head:** `<sha>` (first round) or `<previous-reviewed-sha>..<new-head>` (follow-up)

**Model:** grok-4.7, `{"fast":"false","reasoning_effort":"medium"}`, `bmad-code-review` thorough. No fast mode, no high reasoning, no Composer.

Load: story leaf, plan, full PR diff, `INV-*` ids from the story, [`context-packs.md`](../implementation/context-packs.md) reviewer section.

Deliver: blocking vs non-blocking findings; public-repo leak check; invariant coverage.

---

## Review brief — diff-only (`risk: medium` / `low`)

**Story:** `<id>`  
**PR:** `<url>`  
**Diff since last review:** `<base-sha>..<head-sha>`  
**CI:** eleven jobs green on `<head-sha>`

**Model:** grok-4.7, `{"fast":"false","reasoning_effort":"medium"}`. Review only the diff hunk(s) above; do not re-audit unchanged code.

Round **2** maximum; otherwise REPLAN by user journey.

**Fix routing:** same coding agent as the PR author.