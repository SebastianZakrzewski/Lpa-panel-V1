---
name: feature-development
description: >
  Orchestrates the development of new features and modules
  within an existing software system.
  Use when the user requests a new module, feature,
  business capability, integration, or functional extension.
---

# Feature Development Skill

Answer the owner in **Polish** when communicating status or asking for approvals.

## Objective

Guide the controlled development of new capabilities
within an existing software system while preserving
architectural integrity and business requirements.

## Activation

Activate when the user requests:

- A new module
- A new feature
- A business process extension
- A new integration
- A significant functional change

For status-only questions (“co dalej”, “jaki etap”, “where are we”), use skill [`lpa-workflow`](../lpa-workflow/SKILL.md) instead of starting execution here.

## Initialization

1. Read [`AGENTS.md`](../../../AGENTS.md).
2. Load applicable governance policies: [`AGENTS.md`](../../../AGENTS.md), [`docs/engineering/implementation/implementation-management.md`](../../../docs/engineering/implementation/implementation-management.md), [`docs/engineering/implementation/quality-gates.md`](../../../docs/engineering/implementation/quality-gates.md), [`docs/engineering/process/implementation-workflow.md`](../../../docs/engineering/process/implementation-workflow.md).
3. Identify the current project state.
4. Read [`workflows/feature-development/workflow.md`](../../../workflows/feature-development/workflow.md).
5. Check for an existing active change request (see [`state-template.md`](../../../workflows/feature-development/state-template.md)).
6. Initialize or resume persistent workflow state at [`_bmad-output/change-requests/<YYYY-MM-DD-slug>/state.md`](../../../_bmad-output/change-requests/).

## Workflow Routing

Perform impact analysis before selecting a track:

- QUICK: Small, isolated changes.
- FEATURE: Extensions to existing capabilities.
- MODULE: New business domains or complex capabilities.

Load [`workflows/feature-development/routing-policy.md`](../../../workflows/feature-development/routing-policy.md) for classification rules.

## Agent Orchestration

Delegate responsibilities to specialized agents (one role per chat; open the listed skill in a **new** chat):

- Mary: Business discovery — skill `bmad-agent-analyst`.
- Sofia: Product and requirements — skill `bmad-agent-po` (implementation delivery extends Sofia via [`lpa-delivery`](../lpa-delivery/SKILL.md)).
- Sally: User experience — skill `bmad-agent-ux-designer`.
- Winston: Architecture and system design — skill `bmad-agent-architect`.
- Developer: Implementation — skill `bmad-agent-dev` (Amelia).
- Reviewer: Independent verification — skill `bmad-code-review`.

Activate only agents required by the selected track.

## Execution Rules

- Apply progressive disclosure.
- Load only task-relevant context.
- Preserve existing architectural decisions.
- Reuse established implementation patterns.
- Execute one workflow phase at a time.
- Maintain persistent workflow state.
- Require explicit approval at mandatory gates.
- Never implement unapproved requirements.
- Never bypass blocking quality gates.
- Do not silently expand the approved scope.

## Owner gates

Stop and ask the owner before: live DB reads/writes, production deploys, merge to `main`, new paid services, secrets or dashboard settings, grants/RLS or security changes, new stories outside an approved epic, Linear changes.

## Implementation Rules

- Use isolated implementation sessions per story.
- Apply the repository model-routing policy ([`docs/engineering/process/model-routing.md`](../../../docs/engineering/process/model-routing.md)).
- Run deterministic checks before AI review.
- Use an independent reviewer session per the tiered review rule in [`docs/engineering/process/implementation-workflow.md`](../../../docs/engineering/process/implementation-workflow.md) §2 (`risk:high` only; `medium`/`low` = green prepush gate + CI 11/11).
- Follow the repository iteration-control policy ([`docs/engineering/process/iteration-control.md`](../../../docs/engineering/process/iteration-control.md)).

## Linear Integration

Create epics and stories in Linear only after
the required planning artifacts are approved.

Repository artifacts remain the source of truth
for requirements and architecture. See [`docs/engineering/integrations/linear-policy.md`](../../../docs/engineering/integrations/linear-policy.md).

## Completion

A workflow is complete only when:

- Acceptance criteria are satisfied.
- Required quality gates pass.
- Independent review is completed per the tiered review rule in [`docs/engineering/process/implementation-workflow.md`](../../../docs/engineering/process/implementation-workflow.md) §2 (`risk:high` only; `medium`/`low` = green prepush gate + CI 11/11).
- Required merge approvals are obtained.
- Documentation is updated.
- Workflow state is persisted.