# Section 02 and dashboard redesign

Prepared November 3, 2026. Design and execution plan for the existing SSPros hiring proposal. The initial pass produced this plan and a separate interactive design concept.

**Implementation update:** Section 02 and `dashboard.html` now implement the inbox redesign locally, including persistent drafts, explicit approval/contact/closure states, ownership and follow-ups, filters, modal details, and migration. The maintained behavior suite has 34 passing tests. Browser rendering remains blocked by `spawn EPERM`, so the visual finish gate is still open. Real integrations remain future work; nothing has been published. See [current verification](../REVISION-STATUS.md).

**Recommendation:** make Section 02 a concise introduction to a useful work inbox. Give the standalone dashboard its own light, Google Workspace–inspired visual system and organize it around the next human action. Build reliable ownership, follow-up, and review behavior before connecting real channels.

Open [the dashboard concept](redesign/index.html), [the Section 02 concept](redesign/proposal-preview.html), or [the current dashboard](../dashboard.html) to compare. The concept uses illustrative, session-only records. Its Connections view is a roadmap, with no active connections.

## 1. Scope and evidence

The user identified Section 02, “Sorting what comes in,” and the standalone dashboard as the primary scope. They explicitly requested a departure from the proposal's conventional styling toward a more inviting Google-like palette. The proposal's opening, contact material, and other sections are not part of this design exercise.

This is a hiring demonstration today. There are two audiences: the owner deciding whether this is useful and a future office employee doing repeated daily work. The first needs a comprehensible demonstration in under a minute. The second needs dependable actions and accurate state. The design must support both without implying a live company system.

Inspection covered `index.html`, `styles.css`, `dashboard.html`, `dashboard.css`, `dashboard.js`, `dashboard-data.js`, `sorter.js`, current tests, documentation, and integration documentation. The working repository is `github-pages/`; its parent directory is not a Git repository. The pre-existing untracked `package-lock.json` is unrelated to this plan.

**Verified baseline:** all 23 existing Node tests passed: 16 dashboard tests and 7 proposal/worksheet tests. DOM probes reproduced draft loss on reassignment, approval changing status to `waiting_customer`, and callback changing status to `done`. These are behavioral observations, not a rendered visual audit.

**Visual verification limitation:** Chrome DevTools could not find its configured Chrome executable. Playwright is installed, but launching Chromium returned `spawn EPERM`. No baseline screenshots were captured. Layout findings below are based on source structure; proposed screen dimensions require rendered testing. The capture script is retained at `artifacts/redesign-audit/capture.cjs`.

| Existing strength or issue | Evidence | Design response |
|---|---|---|
| Working scenario foundation | Saved website answers, authored channel examples, notes, reassignment, search, deep links, and local persistence | Reuse the fixtures and workflows; retain exact recorded answers and provenance |
| Work organized primarily by department | Full-width urgent lane plus Electrical, Communications, Website lanes | Default to a prioritized inbox; department becomes a filter; preserve an optional board if user trials justify it |
| Summary has no drill-down | `.stat` elements are informational `div`s | Make summary counts filter the queue; label whether counts are global or filtered |
| No next-action deadline | No due-date field in current data/UI | Add owner, next action, due date, and accepted ownership as explicit workflow fields |
| Approval implies a customer response | Approve handler immediately sets `waiting_customer` | Separate draft approval, actual send, and waiting for a reply |
| Callback implies completion | Callback handler immediately sets `done` | Record callback outcome and an explicit next action; keep unresolved work open |
| An edit can disappear | Reassigning rerenders the detail form and loses unapproved reply text | Save working draft independently from approval; preserve it across filtering, selection, reassignment, and reload |
| Stored base ages are recreated | `Date.now()` and `minutesAgo` rebuild fixture timestamps on load | Persist a demo anchor timestamp; use immutable source timestamps in production |
| Overlaid panel lacks modal behavior | CSS makes the aside fixed below 1200px without a matching modal contract | Use a genuine modal at constrained widths, with focus containment and restoration |
| Storage failures are silent | `save()` catches errors without UI feedback | Show “Changes last for this visit” and preserve in-memory work |
| Provenance appears late | Saved/written/browser-rule distinction is chiefly in details | Show a compact, accurate provenance label in the request view and full explanation on demand |
| Browser checks target an older page | `tools/browser-qa.cjs` still queries `#scenario` and `#prepare` on the homepage; neither exists there | Replace outdated interaction paths and add dashboard coverage before calling the redesign verified |
| Documentation trails the current app | README/status describe the older homepage demo and test counts | Update only after checks reflect the implemented revision |

## 2. Product contract

The first screen must answer: **What needs attention, what is my next action, who owns it, and when should it happen?** Every visible control must perform a real local action or clearly explain a future capability.

| Surface / user | Primary job | Primary action | Evidence behind the choice |
|---|---|---|---|
| Section 02 / prospective owner | Understand the practical benefit and enter the example | Open the example inbox | Current section already links to a standalone app; a second embedded app would duplicate work |
| Inbox / office coordinator | Find the next actionable request | Open, review, assign, set follow-up | Existing lane and status model lacks explicit deadlines and a unified priority order |
| Request / estimator | See scope, location, timing, source, missing details | Accept ownership and record next action | Existing saved examples contain useful source material worth retaining |
| Urgent request / qualified person | Acknowledge and handle a possible urgent concern | Record acknowledgement/callback outcome | Current single callback action closes the request too early |
| Connections / owner or administrator | Understand data flow and operational health | Inspect connection, resolve a failure, or pause ingestion | Current channel labels are fictional; production health is a separate requirement |

Proposed usability targets, to validate with representative users rather than present as achieved: locate the oldest urgent request within 10 seconds; identify owner and next action without opening multiple panels; complete a review and follow-up assignment in under 60 seconds on an ordinary fictional case; return from detail to the same filtered list without lost work.

## 3. Visual direction

Aim for the familiarity of Gmail and Google Workspace: a quiet canvas, a single white work surface, blue selection and action treatments, readable rows, rounded navigation, and compact toolbars. Use SSPros identity and original layout details. The user asked for a Google-like feel, not Google branding.

| Token | Initial value | Use |
|---|---|---|
| Canvas | `#F6F8FC` | App background and navigation |
| Surface | `#FFFFFF` | Inbox and detail surfaces |
| Primary text | `#202124` | Headings and body |
| Secondary text | `#5F6368` | Metadata with sufficient contrast |
| Primary | `#0B57D0` | Main action, selected text, focus |
| Selected container | `#D3E3FD` | Active navigation / selected request |
| Subtle blue | `#EAF1FB` | Hover and light grouping |
| Urgent | `#B3261E` on `#FCE8E6` | Explicit urgent icon and label |
| Follow-up | `#7A4F01` on `#FEF3D5` | Due/overdue labels |
| Complete | `#137333` on `#E6F4EA` | Completion and verified success |
| Outline | `#DADCE0` | Dividers; stronger borders where an input needs definition |

Use a local system sans stack (`Segoe UI`, Roboto if installed, Arial). A future self-hosted open font is optional; the interface must be complete without a font download. Body 16px, dense metadata at least 13–14px, 24–30px page titles. Use 4/8px spacing increments, 12–20px surface radii, pill navigation, restrained elevation, consistent inline SVG icons, and visible focus. Buttons target 44px or greater for comfortable touch use. Avoid colored departmental backgrounds competing with urgency.

Color and typography roles follow the general structure of [Material color roles](https://m3.material.io/styles/color/the-color-system) and [Material typography](https://m3.material.io/styles/typography/applying-type). The palette above is a proposed SSPros implementation, not a claim of formal Material conformance. Contrast and actual text wrapping are release checks.

## 4. Section 02 composition

Keep the surrounding proposal style; introduce the lighter application palette inside the preview and its primary action. This provides a clear transition into the standalone tool without restyling unrelated proposal sections.

Suggested hierarchy:

1. Existing section marker: **02 / SORTING WHAT COMES IN**.
2. Headline: **Every request. A clear next step.**
3. Two-sentence explanation: “See what needs attention, who is handling it, and what happens next. A person reviews every reply and takes over urgent concerns.”
4. A readable preview of three representative inbox rows: urgent callback, estimate review, and scheduled follow-up. Match the real app's eventual labels and colors; do not depict controls or charts that the app lacks.
5. Three short outcomes: “See what needs attention”; “Review before replying”; “Keep follow-ups visible.”
6. Primary link: **Open the example inbox**. Optional secondary scenario link: **Walk through one request**, deep-linking to C01 once the new app retains that case.
7. Nearby, concise disclosure: “Fictional messages. Nothing is sent.”

The preview should be a single accessible link, not dozens of tiny interactive controls. On mobile, stack copy, preview, then CTA; retain legible rows rather than scaling a desktop screenshot down. Preserve `#work-sample` and existing navigation links. Avoid unqualified claims that keyword rules catch all emergencies or that software guarantees nothing will be forgotten.

## 5. Dashboard information architecture

Desktop, approximately 1440px wide:

```text
SSPros / Office inbox       Search requests                     Demo information
┌──────────────────┬──────────────────────────────────────┬────────────────────────┐
│ + Add example    │ Inbox                                │ Request + source        │
│                  │ Attention | Review | Follow-ups      │ Owner / next action     │
│ Inbox            │ Filter: channel, owner, department   │ Original message        │
│ Needs attention  │                                      │ Prepared details        │
│ Ready for review │ Request / owner / status / due date  │ Editable draft          │
│ Follow-ups       │ Request / owner / status / due date  │ Review action           │
│ Completed        │ Request / owner / status / due date  │ Notes + activity        │
│                  │                                      │                        │
│ Connections      │ Empty/error recovery in this surface │                        │
│ Team & settings  │                                      │                        │
└──────────────────┴──────────────────────────────────────┴────────────────────────┘
```

The concept exercises navigation, search, channel filtering, selection, draft editing, assignment, scheduling, and review. It is intentionally smaller than the complete implementation specification. The concept's scenarios and times are illustrative, not imported company data.

**Navigation:** Inbox includes all open requests. Needs attention includes urgent, unassigned, and overdue work with explicit reason labels. Ready for review contains drafts requiring a decision. Follow-ups contains scheduled next actions, including waiting-on-customer requests that have become due. Completed is a separate destination, replacing the buried checkbox. Connections and Team/Settings are secondary tools. “Assigned to me” requires an actual signed-in identity in production; the public demo must use a clearly labeled role preview if it offers this filter.

**Queue order:** unresolved urgent concerns first; overdue actions second; unassigned and newly received requests next; due-soon work after that. Tie-break by oldest source receipt, then stable ID. A reviewer can change ordering explicitly; the selected ordering is visible. Never use an invented urgency score or an uncalibrated AI confidence percentage as the queue's authority.

**Rows:** title, customer/source, short next action, named owner, status, due time, and provenance where useful. Strong text indicates unread/unreviewed, not merely arbitrary decoration. Row selection has both a visible background and an accessible selected state. Counts and list filters must agree. A persistent urgent count can remain global, but it must say it covers all open requests and offer a way to clear filters.

**Detail:** keep the next action and owner near the top. Show the customer's original message, then prepared fields, then the draft and decision controls. Put routing explanation and technical provenance behind disclosures. Separate original AI output from the working draft. Preserve edit state during navigation. Show notes and history lower down. Customer-provided timing is distinct from an employee's internal follow-up deadline.

**Small screens:** below approximately 1100px, switch from a split panel to a modal request view; below approximately 700px, show compact navigation and single-column rows. Preserve access to search, channel filters, and connections without horizontal page scrolling. A sticky action footer is allowed only if it does not hide content or the software keyboard. Escape/Back returns to the previous list and scroll position. Breakpoints are provisional until rendered tests.

## 6. Workflow semantics

Department, urgency, lifecycle, ownership, and delivery are separate fields. “Urgent” is a priority flag, not a department. A request can be urgent and belong to Electrical; moving departments must not silently clear urgency.

Suggested request lifecycle:

```mermaid
stateDiagram-v2
    [*] --> New
    New --> InReview: accepted by owner
    InReview --> ReadyToSend: draft approved
    ReadyToSend --> WaitingCustomer: confirmed send
    ReadyToSend --> InReview: draft edited / approval invalidated
    WaitingCustomer --> InReview: reply arrives / follow-up due
    InReview --> WaitingInternal: needs staff decision
    WaitingInternal --> InReview: staff responds
    InReview --> Closed: outcome and closure recorded
    WaitingCustomer --> Closed: reviewer records outcome
    Closed --> InReview: reopen with reason
```

Internal website tasks can skip the customer-reply stages. A request with no usable contact method remains actionable with a “Contact information needed” reason. Successful approval is not delivery. In the public demo, show “Approved · not sent”; simulate sending only through an explicitly labeled demonstration control, if needed at all.

Urgent handling has its own state: flagged → acknowledged → contacted or contact attempted → next action/qualified disposition → resolved. Calling does not establish resolution. Record no answer, callback requested, connected, and invalid number as distinct outcomes. A flagged item remains visible until a qualified person records the disposition. Operational timing and after-hours coverage must come from company policy; do not invent a response commitment.

Follow-ups require an owner, next-action text, and due timestamp with business timezone. Waiting for a customer never means “stop watching.” Offer a daily due list and a clear reschedule action with activity history. Use “Due date not set” instead of a fictional deadline when information is absent. Store UTC instants and display the configured company timezone; the workstation's timezone is not a reliable business default.

Draft changes persist as a working copy. Approval records the exact draft revision. Editing an approved reply invalidates approval. If saving fails, retain the draft and explain what is unsaved. Before closing a request, unresolved required actions should prompt a meaningful resolution choice; routine reversible changes should not be buried under confirmation dialogs. Destructive demo reset should offer undo or a clear confirmation.

## 7. Content states and accessibility contract

| State | Trigger | Visible response | Safe next step |
|---|---|---|---|
| Loading | Initial provider load or slow request | Stable row/detail skeleton; label loading; keep selected draft | Continue local work; retry/cancel where supported |
| Empty | No records yet | “No requests yet” with add-example or source setup | Add a fictional example or configure a source |
| No matches | Search/filter excludes records | Show active filters and count; “No matching requests” | Clear filters in one action |
| Error | Fetch/save/sort failure | Specific inline message; retain original input/draft | Retry or place in manual review |
| Partial | Saved fixtures or one source unavailable | Show usable records, affected source, last successful sync | Review available work and inspect connection |
| Success | Assignment, review, follow-up, closure | Immediate row/detail update and polite announcement | Continue; undo reversible changes when practical |
| Permission | Operator lacks action or connector access | Explain required role without pretending an action ran | Return to work or request access through company process |
| Storage unavailable | Browser blocks persistence | “Changes last for this visit” | Continue safely; restore/export only if deliberately supported |
| Stale/conflict | Another reviewer updates same request | Show changed fields and retain local draft | Compare and reload/merge; never overwrite silently |

The static concept has no asynchronous source or authentication; loading, provider error, partial sync, and permission handling are specified future states, not tested implementations. The current source-data fallback must remain covered when the redesigned app is implemented.

Required accessibility work: semantic landmarks and headings; actual buttons/links; visible labels; text alternatives for icons; keyboard-operable filters; announced result counts; no action distinguished by color alone; focus restoration after detail/dialog close; no background tabbing behind a mobile modal; 200% zoom and long-content checks; reduced motion; readable light-theme contrast; screen-reader review of the list and detail flow. Test at 320×740, 390×844, 768×1024, 1024×768, and 1440×1000. Source inspection cannot establish these visual outcomes.

## 8. Automation opportunities, ranked by business value

An experienced automation engineer would first make each request reliably arrive, obtain an owner, and retain a next action. The useful investment is a dependable workflow around AI preparation. Do not add a general-purpose chat box unless a specific repeated task benefits from it.

| Priority | Capability | Why it earns its place | Automation boundary | Measurement |
|---|---|---|---|---|
| P0 | Ownership and follow-up engine | Prevents accepted work and customer questions from disappearing | Deterministic due dates, reminders, acknowledgements | Open items without owner/action; overdue count |
| P0 | Reliable intake and duplicate handling | One customer may email, call, and submit a form about the same job | Exact provider IDs deduplicate; possible cross-channel matches require review | Missed intake and duplicate creation rate |
| P1 | Source-linked summary and draft | Reduces rereading and initial writing | AI prepares; reviewer sees supporting message and edits | Review time including corrections; factual errors |
| P1 | Job/customer context | Avoids asking for already-known information | Read existing system; link request to job after verification | Repeated questions; linking corrections |
| P1 | Missing-information checklist | Makes handoffs useful to the estimator | Extract candidate fields; never invent unknown values | Completeness at accepted handoff |
| P1 | Daily exception digest | Brings overdue work and failed connectors to a responsible person | Group actionable exceptions; avoid a notification for every routine event | Time to resolve exceptions; alert volume |
| P2 | Bid invitation and attachment checklist | Captures due dates, scope, documents, and revisions | Extract with source references; estimator confirms deadline/scope | Missed bid dates; review effort |
| P2 | Voice note to job note | Helps field staff document work | Transcribe and propose a note; staff confirms before job-file write | Correction rate; documentation delay |
| P2 | Approved-facts library | Keeps hours, coverage, service wording, and templates consistent | Versioned company-approved facts with owner and review date | Unsupported claims; stale fact usage |
| P2 | Website inquiry monitoring | Detects broken form delivery and mismatched public facts | Test with designated synthetic traffic and controlled destinations | Detection time; failed deliveries |
| Later | Estimate/proposal formatting | Reuses estimator notes and approved templates | Prices, quantities, scope commitments remain staff-owned | Editing effort and review defects |
| Later | Maintenance reminders | May help an existing service workflow | Use verified asset/service records and communication preferences | Useful responses, errors, opt-outs |

Avoid autonomous pricing, dispatch, diagnostic advice, customer promises, or broad access to every company file. These are poor first-pilot choices for this project's demonstrated capabilities. Urgent routing rules are a conservative aid, not proof that every urgent situation can be detected. A production pilot needs qualified policy review and independent evaluation beyond the existing 40 development fixtures.

## 9. Connector shortlist and implementation order

The actual SSPros software inventory is unknown. A Google-inspired interface does not imply the company uses Google Workspace. Identify the existing inbox, phone provider, job system, calendar, and document store before choosing adapters. Prefer a provider's existing automation where it covers the workflow adequately.

| Order | Connection | First useful scope | Dependency / limitation | UI requirement |
|---|---|---|---|---|
| 1 | Existing website form | Capture receipt, original text, source ID, permitted contact fields | Identify current hosting/form delivery; retain an independent receipt record | Last received event; failed submissions; retry/manual review |
| 1 | Gmail **or** Microsoft 365 | Read one agreed inbox or folder; create reviewable work | Company authorization, mailbox ownership, suitable scopes; choose one provider first | Scope description, last successful sync, reconnect state |
| 2 | Existing job-management/CRM system | Read client/job/estimate context and link to the authoritative record | Product and API entitlement unknown; Jobber is an example, not a chosen vendor | Source link, freshness, mismatch warning; approved write-back later |
| 2 | Existing SMS/phone provider | Ingest texts and permitted voicemail transcript metadata | Existing provider may already suffice; Twilio is an option if justified | Original channel, transcription provenance, delivery status where available |
| 3 | Existing calendar | Read relevant availability; propose a follow-up or booking request | Crew availability, travel, skills, and job duration require business rules | Proposed vs confirmed booking; explicit final decision |
| 3 | Drive **or** SharePoint | Link permitted plans/photos and approved fact documents | Access must mirror user permissions; attachment processing is separate | Source/file version; access failure; no copied public customer files |
| Later | Accounting and reporting | Read verified invoice/payment status for authorized office staff | Separate financial data permissions; use existing software workflow | Source record and freshness; no AI refund/payment actions |

Technical details verified against primary documentation on November 3, 2026:

- Gmail push uses Cloud Pub/Sub; mailbox watches expire and need renewal. Renew at least every seven days; Google's guide recommends daily renewal. Track history and reconcile missed changes rather than treating every notification as a complete message. [Gmail push documentation](https://developers.google.com/workspace/gmail/api/guides/push).
- Microsoft Graph supports Outlook message notifications. Shared/delegated mailbox notification access has specific permission requirements; shared-mail permissions alone do not support these subscriptions. Validate the company's mailbox topology before estimating the connector. Use delta synchronization to reconcile changes. [Outlook notifications](https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview), [message delta queries](https://learn.microsoft.com/en-us/graph/delta-query-messages).
- Jobber webhooks identify the changed object; retrieve details through its API. Verify signatures and acknowledge within its documented one-second window before asynchronous processing. Account access and app scopes still need verification. [Jobber webhooks](https://developer.getjobber.com/docs/using_jobbers_api/setting_up_webhooks/).
- Twilio supports webhook validation and outbound delivery callbacks. Callbacks may arrive out of order; keep approval, sending, and delivery distinct. Use existing business communication preferences and have the company establish applicable consent requirements before real messaging. [Webhook security](https://www.twilio.com/docs/usage/webhooks/webhooks-security), [delivery callbacks](https://www.twilio.com/docs/messaging/guides/track-outbound-message-status).
- Google Calendar supports change notifications, but a notification is not a scheduling decision. [Calendar push](https://developers.google.com/workspace/calendar/api/guides/push).

The shortlist is an engineering recommendation based on workflow fit, not confirmation of company subscriptions, access, prices, or supported business processes. Do not purchase or activate any service from the public demo.

## 10. Production architecture and operational ownership

Keep the proposal and synthetic demonstration static. A real operational system needs a separate authenticated application, server-side authorization, durable data storage, a job queue, and server-held connector credentials. Browser localStorage is appropriate for fictional demo preferences, not a shared company record.

```mermaid
flowchart LR
    A[Form / inbox / phone] --> B[Verify event and record receipt]
    B --> C[Durable queue and deduplication]
    C --> D[Normalize original message]
    D --> E[Rules and manual-review routing]
    D --> F[AI prepares typed fields and draft]
    E --> G[Request with source and next action]
    F --> G
    G --> H[Human review and approval]
    H --> I[Authorized outbox or job-system update]
    I --> J[Provider receipt and delivery state]
    G --> K[Follow-up scheduler and exception queue]
    B --> L[Connection health and activity log]
    J --> L
```

A lost AI response must not lose the inquiry: persist the original receipt first. Invalid or timed-out model output goes to manual review. Schema checks constrain fields; business rules control action permissions. Model text is untrusted data and never gains authority from an instruction embedded in a customer message or attachment. Missing facts stay unknown. Prompts and model versions are recorded with generated output; reviewer edits remain separate from the original answer.

Minimum conceptual data model:

- `Request`: stable ID, source thread/contact reference, department, urgency/disposition, lifecycle, owner, accepted-at, next action, due-at, created/updated timestamps, version.
- `Message`: provider/account/source ID, direction, received-at, original text, attachment references, provenance. Avoid storing full sensitive payloads in routine logs.
- `DraftRevision`: source message IDs, generated text, working copy, model/prompt version, reviewer, approved revision/time.
- `Activity`: actor, action, previous/new fields, timestamp, request version; production records are server-authored.
- `FollowUp`: request, owner, due time, reason, resolution; reminders deduplicated and cancelled when no longer relevant.
- `Connection`: provider, permitted scope, status, last success, cursor, subscription expiry, last failure, assigned maintainer. Secrets are separate encrypted server configuration.
- `DeliveryAttempt`: approved revision, recipient/channel, idempotency key, provider ID, accepted/sent/delivered/failed state. A retry must not send a second customer message unknowingly.

The existing CRM/job system remains authoritative for customer and job facts; the dashboard owns triage/review/follow-up state unless discovery establishes a different source of truth. Write-back starts as an explicit reviewed operation. Use version checks for concurrent edits. Do not silently merge customers because their names or addresses resemble one another.

Connection health should distinguish not configured, connected, syncing, delayed, authentication expired, temporarily failing, and paused. Show last successful sync and whether older work remains available. A failed source creates an owned exception; retry uses backoff and respects provider limits. Repeated failures enter a reviewable queue. A reconciliation job repairs missed notifications. Operations must have a documented manual fallback, a backup owner, bounded retry behavior, and a rollback/disable switch.

Use least-privilege company-owned accounts, tenant isolation and role checks, retention/deletion rules, encrypted transport/storage, server-side event validation, secret rotation, and backups appropriate to the company's selected platform. These are implementation requirements for the proposed real connectors, not claims about the current static demo. Report volume, AI usage, failed runs, and recurring maintenance cost. The proposal's employee tool subscription ceiling does not automatically fund runtime services or integration labor.

## 11. Execution sequence

Deliver small, reviewable increments. Each phase has a working result and an exit condition. Timing below is a planning allowance for one engineer, not a commitment; access and company feedback can change calendar time.

| Phase | Work and files | Exit condition | Rough effort |
|---|---|---|---|
| 0 — Baseline and design | This plan, concept, baseline checks; confirm task vocabulary | Scope, example journey, and new palette are concrete; known behavior issues recorded | 0.5–1.5 days |
| 1 — State foundation | Extract storage/state transitions from `dashboard.js`; extend `dashboard-data.js`; preserve fixture provenance; version stored state | Draft survives reassignment/reload; approval and callback semantics corrected; v1 state handled explicitly | 1–2 days |
| 2 — Inbox and detail | Rework `dashboard.html`, `dashboard.css`, focused rendering modules | Navigation, queue filters, actionable counts, owner, next step, due date, and detail flow work across screen sizes | 2–3 days |
| 3 — Section 02 and demo journey | Update only `#work-sample` and scoped teaser CSS; keep deep links | Preview matches the actual dashboard; ordinary and urgent journeys are understandable | 0.5–1 day |
| 4 — Exception UX and verification | Storage/errors, modal behavior, keyboard paths, meaningful tests, update `tools/browser-qa.cjs`, README/status | Required automated checks pass; screenshots and manual browser checks recorded; no untested state called passed | 1–2 days |
| 5 — First real connector, separate project phase | Inventory company stack; implement one source, auth, durable receipt, queue, health, approved pilot | Real events reconcile; failures are visible; manual fallback and ownership proven | 3–6 days after access and scope |
| 6 — Job context and measured assistance | Add approved CRM context, evaluated extraction/drafting, follow-up rules | Useful time reduction including review; error/cost metrics support continuation | Estimate after phase 5 |

The redesigned local demo is roughly 5–9.5 engineering days including the initial design work. Treat these as coarse allowances, not price quotations. Company onboarding, production security, data migration, provider review, and pilot operation are separate. Avoid rewriting the site in a new frontend framework solely for this visual overhaul; the existing vanilla JavaScript and CSS are adequate for a synthetic demo. Split state, rendering, and event wiring into small coherent modules if that improves maintenance. Revisit framework choice only when authenticated multi-user scope makes the tradeoff concrete.

State migration requires care: existing `waiting_customer` entries do not prove delivery because earlier approval used that status. Do not invent a sent event during migration. Preserve the original record, mark delivery unknown where necessary, and let the user inspect/reset fictional demo data. Preserve stable scenario IDs, `?case=C01` links, source distinctions, and existing public anchor destinations.

## 12. Acceptance and rollout

Behavioral tests should protect meaningful outcomes:

1. Preserve the exact saved AI answer while editing a separate draft; untrusted strings remain text.
2. Draft changes survive reassignment, filter changes, selection changes, and reload; saving failure is visible.
3. Approving a revision does not mark it sent; editing invalidates the approval; a delivery failure returns an owned action.
4. Recording a callback does not close unresolved urgent work; manual escalation cannot be silently cleared by a department change.
5. Follow-up due dates respect configured timezone; overdue sorting is deterministic; absent dates stay visibly absent.
6. Queue counts match their stated scope; combined filters, no-match recovery, and completed requests work.
7. Missing saved results, blocked/corrupt storage, invalid state, and unknown deep links leave a usable recovery path.
8. Keyboard focus survives rendering; desktop split view and mobile modal use correct focus behavior; long content and zoom do not hide actions.
9. Duplicate/out-of-order connector events are handled idempotently in production; a missed event is recovered by reconciliation.

Run the current Node suite after meaningful changes; extend it for the corrected state transitions. Repair the existing browser runner and add screenshots of the actual final pages at all target viewports. Test the proposal navigation, scenario links, downloads, and protected opening/contact checks with `python tests/content_checks.py`. Do not weaken assertions to hide a regression. Only rerun the Python evaluation suite when extraction/grading fixtures or logic change; a layout-only patch does not establish improved model reliability.

Rendered review must inspect default inbox, selected ordinary request, urgent handling, empty/filter state, connections, missing data, and mobile overlays. Include keyboard-only review, screen-reader spot checks, contrast, 200% zoom, reduced motion, long customer names, long subjects, and long/foreign-language text. Record artifacts and honest status for every required state. The present environment's browser launch failure remains an open verification dependency.

Ship the eventual redesign through a reviewable repository change with a static preview and rollback commit. Synchronize docs with actual tests and completed behavior. Publication is a separate action. Real integrations enter a private, limited pilot with one mailbox and a named owner; expand only after observing source reliability, review effort, error handling, and costs.

## 13. Decisions still needed before production integration

These questions do not block the visual design: which email and phone providers are used; which CRM/job system owns the record; approximate daily volume; actual office roles; who handles urgent/after-hours work; company timezone and follow-up expectations; permitted customer data and retention; who administers integrations; and the budget for runtime services and ongoing support.

The strongest first deliverable is a polished, truthful inbox demonstration with a complete review-to-follow-up journey. The strongest next operational deliverable is one reliably connected source with owned exceptions. Those two increments establish a useful foundation for the more ambitious automation ideas.
