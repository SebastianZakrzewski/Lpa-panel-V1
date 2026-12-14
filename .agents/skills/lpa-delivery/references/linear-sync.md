# SYNC — one-way Linear mirror

Read `{project-root}/docs/engineering/integrations/linear-policy.md`, including **Story implementation cards**. Do not edit that file. The repository is the source of truth. Implementing agents do not use Linear to learn what a story requires, and this procedure does not write Linear's text back into a story file.

## 1. Read repo state

Run `tickets.py status` on the active container. The sentence you may mirror is one of: not started, in progress, in PR, blocked, merged. Take it from `tickets.py` and from the pull request, not from Linear.

## 2. Find the card

The implementation cards are SEL-200 through SEL-211, and any later id the policy names. Match a card by the link to the story file or by the `[Exx.n]` title prefix. Search without `includeArchived: true`.

When no card matches, do not create one. Report the story ref and stop that card.

## 3. Write only links and repo status

Update the card's links (the story file on `main`, and the pull request URL when one exists) and the repo-status sentence in the description. Keep the description inside the policy's shape: two or three sentences, the epic name, the repo status, the dependencies, the links.

Do not paste requirements, acceptance text, email addresses, amounts, rates, or hostnames.

Do not change workflow status, priority, or assignee. The policy leaves workflow status on Backlog until the owner or the team moves it, and it forbids automated priority and assignee edits. When the owner has already moved a card, leave that status as they set it.

## 4. Stop

Report which cards changed and which stories had no card. Do not mark a ticket `done` from a Linear status.
