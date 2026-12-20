# SSPros proposal

An independent hiring proposal by Adam Skoog for discussion with System Solutions Pros. This is not the company's website. The revised offer starts with one approved website improvement and one follow-up routine, with agreed paid hours, compensation, access, approver, and completion criteria.

Open `index.html`, or serve this directory with `python -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/`. The site is static and uses relative links. No messages are sent and no company systems are connected. The original opening and contact section remain unchanged.

## What to review

- `index.html`: the proposal, revised Section 02 inbox preview, responsibilities, 90-day decisions, and budget.
- `estimate.html`: the estimate helper example. Four made-up jobs go from site-visit notes to an AI-written proposal draft (saved ahead of time), with flagged questions, person-entered prices, a three-item check, approval that sends nothing, and a print view. Saves under `sspros-estimates-v1`.
- `dashboard.html`: the interactive fictional inbox, with priority views, filters, saved drafts, ownership, follow-ups, contact outcomes, and a clearly planned Connections view.
- `details.html`: testing notes, additional examples, and the value worksheet.
- `service-concept.html`: a labeled commercial service-page concept leading to fictional inquiry C01.
- `evaluation.html`: what the development checks establish, known failures, and requirements before a trial.
- `brief.html` and its PDF: the three-page decision brief.
- `role-summary.html` and its PDF: the two-page role summary.
- `website-review.html` and its PDF: the six-page research appendix with 38 ideas.
- `downloads/office-kit/START-HERE.html`: three routines, workbook, fictional examples, CSV alternatives, and four editable message drafts.
- `estimator-plan.html`: the December 19 research add-on, proposed 30-day estimator-assistance pilot, fictional worked example, and downloadable kit. It is an optional next assignment, not an approved company workflow. The full report is [docs/estimator-research.md](docs/estimator-research.md); all 19 sources and limitations are in `downloads/estimator-kit/source-register.csv`.

The estimator add-on separates public evidence from proposed targets and unknown company inputs. Rebuild its nine-file ZIP with `python tools/build-estimator-kit.py`; this checks CSV structure, blank templates and exact archive contents. Completed company records must stay in approved private storage outside this public repository. The standalone page has its own print layout. The earlier summary PDFs remain summaries of the original starting assignment and do not include this optional add-on.

The dashboard keeps original saved AI answers separate from editable working drafts. Other channel records are written examples; newly typed messages use local keyword rules rather than a new AI call. Approval does not send a reply, and a callback does not close an unresolved request. The revised automatic checks pass 39/40 fictional cases; one unsupported form-metadata claim fails. A passing pattern check is not a semantic or safety certification. See [evaluation instructions](eval/README.md).

Dashboard changes persist under `sspros-dashboard-v2` when browser storage is available. Legacy edits are imported without removing the old copy. Earlier waiting states are marked for review because they do not prove delivery; earlier urgent callback closures reopen when no resolution was recorded. Corrupt or unsupported saved data is preserved while the app works in memory, with a visible notice. Reset requires confirmation. This remains a single-browser demonstration, with no shared identity or live connections.

The [redesign plan](docs/dashboard-redesign-plan.md) describes the design and future integration architecture. [Initial design studies](docs/redesign/README.md) remain available separately.

## Maintained checks

The tested versions are declared in `package.json` and `requirements-docs.txt`. Use Node 22 or newer and Python 3.10 or newer. Install dependencies in your development environment:

```powershell
npm install
python -m pip install -r requirements-docs.txt
python -m pip install -r eval/requirements.txt
npm test
python tests/content_checks.py
python -m pytest eval -q -p no:cacheprovider
python eval/run_eval.py --dry-run
```

`npm test` runs 54 calculator and DOM interaction tests without launching a browser: 27 dashboard/sorting checks, 7 proposal/worksheet checks, and 20 estimate helper checks. They cover saved-answer preservation, draft recovery, approval invalidation, urgent contact outcomes, follow-up dates, migration, corrupt storage, filtering, deep links, modal placement/focus restoration, safe text insertion, sharing, and worksheet behavior. The separate evaluation suite has 39 offline tests; its extraction/grading code was not changed or rerun for this UI revision. Structural checks currently cover 11 HTML pages, local destinations, label references, protected content, PDF page counts/bounds, and workbook/CSV/ZIP contents. These checks do not establish layout or full accessibility.

For browser verification on a machine that can launch Chromium:

```powershell
npx playwright install chromium
npm run test:browser
```

The updated browser script targets 1440×1000, 1024×768, 768×1024, 390×844, and 320×740. It covers the inbox journeys, source-data fallback, blocked storage, native modal focus, proposal links, and overflow. It writes screenshots to `artifacts/inbox-redesign/` (ignored by git). **It passed on December 19, 2026, at all five sizes.** Still inspect keyboard traversal, focus, screen-reader behavior, 200% zoom, long text, and contrast by hand; the script does not establish those. See [REVISION-STATUS.md](REVISION-STATUS.md).

## Build the summaries

`toolkit/proposal-documents.json` is the shared content source for the three HTML documents and their PDFs. Edit it, then run:

```powershell
python tools/build-summaries.py
python tests/content_checks.py
```

The PyMuPDF builder rejects overflowing authored sheets instead of silently clipping them. PDFs use 12.5pt body text. Review every rendered page after changing the source or layout. Browser printing of the HTML uses separate print CSS and still needs a browser check; the downloadable PDFs are the verified print artifacts.

Office kit source and its separate generator are documented in [toolkit/README.md](toolkit/README.md). This revision preserves the existing workbook and archive; checks confirm that the ZIP matches all ten individual files.

## Public and private data

The tracked inquiries and outputs are fictional development fixtures. New evaluation outputs default to `../private-eval-results/`, outside this public repository. An explicit `--publish` and a fixture-hash allowlist are required to export into `eval-results.js`. The CLI supports an external `--dataset` path for future approved private evaluation. Never place real messages, working customer records, secrets, or private results in this static website directory. `noindex` metadata is not access control.

## Publication

The inbox redesign was published on December 19, 2026 (pull request #1), followed the same day by the estimate helper (#3), cost framing (#4, #5) and the estimator research plan and kit (#6). Manual accessibility checks and a content review remain open for both the inbox and the estimator pages; make any fixes as follow-up changes. GitHub Pages is configured to serve the repository's `main` branch root; committing and pushing affects the published copy. Keep the unchanged historical run in `eval/results/` as evidence, and keep `regraded.json` distinct from newly generated runs.
