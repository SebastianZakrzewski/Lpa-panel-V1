# Coding phase (cloud agent)

**One approved story → one git branch → one pull request.**

## Branch naming

Match repository policy: `cursor/<short-story-slug>-528a` (lowercase, hyphenated). Branch from current `main` after fetching.

## Cloud coding agent

Launch a **Cursor Cloud Agent** (not Sofia's chat) with:

| Setting | Value |
| --- | --- |
| Model | `composer-2.5` |
| Fast mode | `false` (do not enable Fast) |

The coding agent implements **only** the scoped story. It opens the PR against `main`; Sofia does not commit application code herself.

## Context pack

Build the agent prompt context from the story's **`context`** list in frontmatter (and the story body):

1. Story markdown file (full).
2. Every path in `context:` — read in full where feasible; at minimum include paths in the kickoff prompt as required reading.
3. Epic architecture companion when present: `arch-epic-*/arch-epic-*.md`.
4. Spine pointers: `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md` (implementation patterns + testing standard sections only, not the whole spine unless needed).
5. `AGENTS.md` engineering rules.

Include in the kickoff:

- Story id, title, file path, and `covers` requirements.
- Explicit out-of-scope list from the story's **Invariants & Boundaries**.
- Verification matrix rows the story owns.
- Instruction to follow layering (Server Action → domain → repository) and quality gates.
- Instruction **not** to merge, **not** to touch production Supabase, **not** to commit secrets or real personal data (use `@example.com`, fake fixtures).

## During coding

- Sofia tracks PR URL and branch name on the story plan file or in Linear (operational field only).
- If the coder hits AD/INV conflict → stop coding path and escalate per `limits.md`.

## PR title and description

- Title: short story title + tracker/story ref when helpful.
- Body: what changed, how verified locally, link to story file; list quality gates expected to run.