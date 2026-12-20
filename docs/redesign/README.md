# SSPros redesign concept

Open `index.html` directly in a browser for the dashboard concept. Open `proposal-preview.html` for the proposed Section 02. These pages use local assets and do not need a server, an account, or a network connection.

The [execution plan](../dashboard-redesign-plan.md) documents the current audit, visual direction, information architecture, state transitions, proposed connectors, production architecture, implementation phases, and acceptance criteria.

This remains a separate, interactive design study. The subsequent implementation is now in the actual [dashboard](../../dashboard.html) and [Section 02](../../index.html#work-sample); see [current verification](../../REVISION-STATUS.md). Nothing has been published. All records in this initial concept are illustrative, including prepared replies. Concept changes last only for the current visit. No AI calls, messages, source connections, or customer-data writes occur.

Try these paths:

1. Open the Tampa build-out request, edit the reply, then change the owner. The working draft stays intact.
2. Approve the draft. Its status says “Approved · not sent.” Edit it again to see approval cleared.
3. Save a follow-up date and action, then open Follow-ups to find it.
4. Open the urgent dental-office example and record a contact outcome. The request remains open for further action.
5. Search or filter until no rows match, then clear the filters.
6. Open Connections to inspect the staged integration roadmap. All connections are planned.

Verified November 3, 2026:

- All 23 existing behavior tests and 8 new concept tests pass.
- JavaScript syntax passes. Both concept HTML pages have unique IDs, valid label references, and existing local link/asset targets.
- Seven primary foreground/background combinations have calculated contrast ratios above 4.5:1. This is a token-level check, not a complete rendered accessibility audit.
- The original implementation's draft loss on reassignment, approval-to-waiting transition, and callback-to-done transition were reproduced with DOM probes and documented in the plan.

Run the behavior checks from the `github-pages` repository root:

```powershell
node --test --test-isolation=none tests/proposal.test.cjs tests/dashboard.test.cjs docs/redesign/concept.test.cjs
```

The browser finish gate remains unpassed. Chrome DevTools could not find its configured browser, and Playwright Chromium launch returned `spawn EPERM`. No screenshots or rendered layout observations were produced. Responsive behavior, focus containment, touch interactions, screen readers, zoom, and full accessibility still require a functioning browser. `verification.json` records this limitation; the design evidence checker correctly rejects it as incomplete.

The interactive concept covers a subset of the plan: inbox navigation, summary filters, search, channel filters, request details, working reply drafts, ownership, approval, callback outcomes, follow-up scheduling, activity, manually added fictional examples, and the connection roadmap. Durable persistence, real intake, multi-user identity, delivery, closure/reopening controls, notes, complete filter options, a board view, connector health states, and authenticated operations remain implementation work.

The current production-like dashboard's saved AI fixtures are not reused as purported live answers in the concept. During the eventual app implementation, preserve their exact content, scenario IDs, and provenance as specified in the plan.
