# Revision verification — updated December 19, 2026

## Latest: estimator research add-on

Added `estimator-plan.html`, linked from the estimator idea and resource list on the homepage. The independent research report uses 19 primary sources and proposes a bounded paid discovery/estimator-assistance pilot. Company discovery, software selection and savings remain unverified. The fictional source packet, scope worksheet, four blank CSV templates and source register are bundled with the report and README in a nine-file downloadable ZIP.

The original opening/contact sections, inbox behavior, saved evaluation results, office kit and prior summary PDFs are unchanged. The optional estimator assignment fits the existing AI-task phase; it does not replace the original first assignment. Compensation, AI subscriptions and specialist estimating tools remain separate decisions.

Verification on December 19, 2026: 34/34 Node tests passed; content checks passed for 10 HTML pages and existing document/office-kit integrity; the estimator builder verified blank CSV structures and exact ZIP contents. Browser checks passed at all five existing viewport sizes after Chromium required execution outside the sandbox. Desktop and narrow-screen estimator screenshots and all six print-preview pages were inspected. The print preview is a QA artifact, not a new downloadable PDF. Manual screen-reader coverage is not established.

A research synthesis review led to clearer required-field credit (unnecessary abstentions do not count as correct) and separate final-source verification fields in the scorecard. No live company data, model calls, vendor accounts or procurement subscriptions were used. The release preserves the newer interactive estimate helper and the main proposal's $22.50/hour pay and $100–$200 monthly tool-budget framing. GitHub Pages publishes the merged `main` branch; deployment history records the currently published revision.

Integration validation against the updated `main`: 54/54 Node tests passed; content checks passed for 11 HTML pages and existing document/office-kit integrity; the rebuilt estimator ZIP passed its content checks; and browser checks passed at all five viewports with both estimator pages included.

Published on December 19, 2026, through pull request #6 (merge commit `c2f7b6f`). The GitHub Pages deployment succeeded, and `estimator-plan.html`, `estimate.html` and `downloads/sspros-estimator-kit.zip` return HTTP 200 on the live site; their rendering was not rechecked after deployment. Still open: a content review of the report and kit, plus manual keyboard and screen-reader checks.

## Earlier: pay shown with costs, and the estimate helper (December 19, 2026, branch `worktree-pay-in-costs`)

- "What it costs" now leads with Adam's pay, $22.50 an hour, with example monthly totals. The AI tools (now $100–$200 a month) are described as on top of pay. The In short box (hero hash updated on purpose), brief, role summary, and details note match. PDFs were rebuilt and inspected: the brief is still 3 pages and the role summary 2.
- New `estimate.html` example: notes, AI-noticed flags, an editable draft with the original kept, prices entered only by a person, checks, approval that sends nothing (and is cleared by any later change), and print. Three jobs link back to inbox requests C26, C01, and E1; the fourth links forward to E2. Section 03, the inbox sidebar, the brief, and the role summary point to it.
- Verification: 54/54 Node tests; content checks pass except the ZIP comparison in this worktree, which fails only because Git checked out the office-kit files with CRLF line endings (the repository copies are LF); `npm run test:browser` passed at five viewports, including the new page; a scripted Chromium run approved and printed an estimate with no console errors, and screenshots were reviewed at 1440px and 390px. The estimate drafts are not formally tested.

## Earlier: inbox redesign

Section 02 and the actual standalone dashboard now implement the approved light, Google-inspired direction. The changes were published on December 19, 2026, through pull request #1. The implementation preserves the saved test answers and existing case links; the separate initial concept remains under `docs/redesign/`.

- Replaced department boards with a priority inbox, actionable counts, channel/department/owner filters, ordering, completed and waiting views, a split detail view on wide screens, and a native modal on smaller screens.
- Added persistent working drafts, approval invalidation after editing, owner/date/action follow-ups, urgent acknowledgements and contact outcomes, explicit closure outcomes, reopening, and retained notes/activity.
- Added versioned browser state, conservative migration, stable fixture timestamps, missing/partial-source recovery, and visible storage failure notices. Real connectors remain a clearly labeled roadmap.
- Scoped homepage changes to Section 02 and its preview styles; preserved the newer growth-area copy and protected opening/contact material.

Current verification: **34 maintained Node tests passed**, JavaScript syntax checks passed, and `python tests/content_checks.py` passed for nine HTML pages, protected sections, 11 PDF pages, links, workbook, CSVs, and ZIP integrity. The model evaluation logic and saved outputs were unchanged, so the Python evaluation suite was not rerun for this UI change.

December 19, 2026, after a fresh reinstall: 34/34 Node tests, content checks, 39/39 evaluation tests and the evaluation dry run passed. The browser runner (`npm run test:browser`) passed for the first time at all five target viewports, covering the inbox journeys, modal focus, and horizontal overflow. Its screenshots were reviewed: the desktop inbox renders cleanly; at 320px the department filter and search placeholder are truncated (minor). In full-page phone screenshots with a request open, the panel and a "Skip to inbox" link appear partway down the page; this is likely a screenshot artifact and should be confirmed on a real phone.

Still open: manual keyboard traversal, screen-reader behavior, 200% zoom and rendered contrast, plus a content review. The record at `docs/inbox-redesign-verification.json` reflects this.

## Earlier proposal revision record

The following preserves the prior revision's evidence and scope; its test counts and page counts are historical.

The proposal revision is implemented locally and has not been published. It is ready for content review. A functioning-browser review remains necessary before calling it ready to send.

## Changes

- Preserved the original opening and entire contact/conversation section; captured hashes verify exact text and markup.
- Defined one first paid assignment, its deliverables, company inputs, and acceptance criteria.
- Connected the commercial page concept to original saved C01 output, an explicitly illustrative reviewer edit, and office record EX-101.
- Separated current evidence, employee responsibilities, and future integrations. Moved detailed value assumptions into an optional worksheet that retains losses and includes review, maintenance, and setup.
- Clarified the $400 ceiling including tax, account ownership, outages, and approval of additional services.
- Added grading regressions, cross-field checks, explicit timing patterns, selected content checks, and a known unsupported-claim check. Regrading preserved all 40 answers and changed the reported pass count to 39/40.
- Made evaluation output private by default and restricted explicit public exports to allowlisted fictional inputs. Added external input-path support for future approved private evaluation.
- Synchronized the three-page brief, two-page role summary, and six-page research appendix through a shared content source. Kept the existing office kit intact.

## Completed verification

- 13 calculator and DOM tests passed using `node --test --test-isolation=none tests/proposal.test.cjs`. In-process test execution avoids this environment's intermittent denial of child process creation.
- 39 evaluation tests passed using `eval/.venv/Scripts/python.exe -m pytest eval -q -p no:cacheprovider` from the repository root. This includes recomputing the regrade, checking provenance hashes, preserving original answers, and rejecting unsuitable public exports.
- Dataset validation passed for all 40 fictional cases without model calls.
- `python tests/content_checks.py` passed: seven HTML pages, local links and cross-file anchors, unique IDs, label references, protected sections, generated-document source consistency, PDF counts/bounds, workbook structure, typed dates, formulas, dropdowns, CSV schemas, and exact ZIP contents.
- All 11 downloadable PDF pages were rendered and visually inspected. Page breaks, body type, margins, numbered lists, contact text, and footers were checked. The brief is three pages and the role summary two, matching their links.

These checks do not substitute for actual browser layout/accessibility testing or operation in Excel. The workbook was unchanged; automated checks opened its contents and compared the entire archive with the individual downloads.

## Still open

Chromium launch failed with `spawn EPERM`; computer-use reported that the native pipe and browser host are unavailable. Desktop/phone rendering, browser printing, full keyboard traversal, focus visibility, and a visual check of expanded content have therefore not been completed for this revision. The maintained `tools/browser-qa.cjs` script is ready for a machine where Chromium can launch; its own browser execution remains unverified. See README setup commands.

After browser checks and content review, prepare the release and verify the published links/downloads. Company approval of facts, paid terms, data handling, held-out validation, and operational controls belongs to the later assignment/pilot process; the proposal describes those as future work.
