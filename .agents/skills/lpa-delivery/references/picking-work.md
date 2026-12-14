# Picking work and status

## Commands

```bash
uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}" next [_bmad-output/initiative-panel-lpa-v1/tickets]

uv run "{project-root}/_bmad/method/scripts/tickets.py" --project-root "{project-root}" status [_bmad-output/initiative-panel-lpa-v1/tickets]
```

- **`next`** — groups open tickets by next step (`ready_to_refine`, `ready_to_start`, `in_progress`, `blocked`, …). Use the first `ready_to_start` row in **build order** (epic order in `tickets/tickets.toml`, then entry order in each epic's `tickets.toml`).
- **`status`** — full tree, `ready_entries`, blockers, drift, `order_conflict`, `unpinned_after`, etc. Clear any reported problems before starting delivery.

## Resolve a story

```bash
uv run .../tickets.py find _bmad-output/initiative-panel-lpa-v1/tickets <ref>
```

`<ref>` is `<epic-id>.<story-id>`, slug path, or title phrase per `board.md`.

## Approved story criteria

A story is delivery-ready when:

- It appears under `ready_to_start` in `next` (prerequisites satisfied).
- `refined: true` in frontmatter / entry metadata.
- Leaf story file exists (`tickets.py pull` already run).
- No unresolved `Open question:` / `unknown` keys blocking implementation (see PO validate flows if not).

## Status transitions (repo store)

Sofia uses board rules from `bmad-agent-po` / `references/board.md`:

- Start: recommend fresh chats for builders; for delivery, set `in-progress` via `tickets.py mark` when the owner or autonomous `hitl` policy allows.
- After merge **owner approval only**: owner may ask Sofia to `mark` toward `done`; Sofia does not self-close.

```bash
uv run .../tickets.py mark _bmad-output/initiative-panel-lpa-v1/tickets <ref> <status>
```

Valid statuses include `draft`, `ready-for-dev`, `in-progress`, `in-review`, `built`, `done`, `blocked`, `dropped` (see `tickets.py`).

## Dependency note

This flow assumes BMAD Method `tickets.py` as shipped in `_bmad/method/scripts/tickets.py` (BMAD v7.2.1). If a future harness adds wrapper scripts, align commands with that interface; the semantic contract remains **`next`**, **`status`**, **`find`**, **`mark`**.