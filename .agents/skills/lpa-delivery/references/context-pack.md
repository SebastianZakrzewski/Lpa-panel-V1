# CONTEXT PACK — what a role loads

The load lists are `{project-root}/docs/engineering/implementation/context-packs.md`. Read that file and load only the named role. Do not paste another role's chat into the pack.

## Steps

1. Name the role: manager, coder, reviewer, or architect.
2. Read that role's section and the shared facts at the top of the doc.
3. For the coder, also read every path in the story's `context:` list, in the order written. Those paths are the pack. Do not add a file the list does not name, apart from the shared facts.
4. When a path is missing on disk, stop and report it. Do not substitute a nearby file.
5. Hand the other session the paths, the story ref, and the model in that section (`composer-2.5` with fast off for the coder, `grok-4.7` with model_params `{"fast": "false", "reasoning_effort": "medium"}` for the reviewer). When the host cannot select the model or apply those model_params, stop. Do not substitute.
6. Every coding and review prompt must include this line verbatim: "Subagents only on grok-4.7 medium fast off; if the model can't be set, run lenses sequentially yourself." Review sessions also load the LPA model rule from `_bmad/custom/bmad-code-review.toml`.
7. The reviewer session does not receive the coder's chat. The architect session does not receive a request to write the story's code.

The manager pack stays in the delivery session. It is not copied into the coding session beyond the coder section.
