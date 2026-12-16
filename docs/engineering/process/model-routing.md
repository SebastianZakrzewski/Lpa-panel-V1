# Model routing

Owner-approved model choices for LPA Panel agent sessions. Detail stays in workflow docs; this file is the single routing table agents load at session start.

| Activity | Model | Parameters |
| --- | --- | --- |
| Planning, discovery, audits, architecture authoring, PM/PO/UX analysis | `grok-4.7` | Reasoning **medium**, **fast off** |
| Implementation (coding stories) | `composer-2.5` | **`fast=false`** |
| Every code review (`bmad-code-review`, independent reviewer) | `composer-2.5` | **`fast=false`** |

Do not substitute other models for implementation or review without owner approval.

Related: [`implementation-workflow.md`](implementation-workflow.md) §2, [`feature-development`](../../../.agents/skills/feature-development/SKILL.md) implementation rules.