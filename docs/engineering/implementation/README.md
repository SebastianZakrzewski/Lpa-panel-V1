# Implementation engineering

Story-level implementation for Panel LPA v1 is orchestrated by the Product Owner agent (Sofia) using the repo skill **`lpa-delivery`**:

- Skill: [`.agents/skills/lpa-delivery/SKILL.md`](../../../.agents/skills/lpa-delivery/SKILL.md)
- Sofia override: [`_bmad/custom/bmad-agent-po.toml`](../../../_bmad/custom/bmad-agent-po.toml)

Tickets live under `_bmad-output/initiative-panel-lpa-v1/tickets/`. Quality gates and testing rules are in the [architecture spine](../../../_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v1.md).

Implementation does not start until the delivery extension and CI harness are on `main` (see skill **Before you start**).