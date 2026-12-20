# SSPros estimator research kit

Prepared December 19, 2026. Independent hiring proposal by Adam Skoog.

Start with the estimator plan page in the proposal, then read `estimator-research.md` in the ZIP. The page is a decision summary; the report contains the research method, conditional software comparison, measurement definitions and limits.

## Contents

- `estimator-research.md`: full cited report (included in the ZIP; source lives in `docs/estimator-research.md`).
- `discovery-and-scope.md`: interview questions and a scope sheet to complete with the company.
- `worked-example.md`: manually authored fictional source packet and reviewed bid brief; not an AI benchmark.
- `bid-register.csv`: blank opportunity/deadline/ownership register.
- `evidence-ledger.csv`: blank facts, sources, conflicts and reviewer decisions.
- `supplier-comparison.csv`: blank scope and quotation comparison.
- `pilot-scorecard.csv`: blank record with one row per attempt/method/reviewer.
- `source-register.csv`: public sources used in the report, checked December 19, 2026.

CSV templates contain column headers only, apart from the public source register. Import into a company-approved spreadsheet tool and save a private working copy. Dates should use ISO 8601 with the time zone captured separately; blank means unknown, not zero. Do not put real completed copies back into this public site repository.

## Using the scorecard

Use a project/case ID and comparison-group ID; assign `development` or `heldout` before development. Method is `manual` or `assisted`. Record all attempted cases, including blocked or failed outputs. Record model/template versions for assisted attempts. Time columns contain active human minutes across preparation, review and correction; track non-overlapping work once. Wait time is elapsed time and is not added to active labor.

Quality columns score the raw draft except `residual_critical_errors`, the `final_` fields and `accepted_after_review`. Count material assertions before correction, including unsupported extras. Reference fields and critical issues come from the estimator's independent answer key. A missing/conflicting flag counts toward coverage only when it matches the reference answer. Record correctly supplied fields and correctly flagged missing/conflicting fields separately. Also count fields unnecessarily flagged unknown despite an available answer; those do not earn coverage credit.

Compute factual accuracy = correct assertions / assertions. Coverage = (correctly supplied reference fields + correctly flagged missing/conflicting reference fields) / required fields. These two credited counts must not overlap. Traceability = assertions with valid supporting locators / assertions. Critical issue detection = critical issues flagged / reference critical issues. Flag precision = useful flags / all flags. Case completion = accepted cases / all attempted cases. A zero denominator means not tested. Keep raw and reviewed defects distinct.

Before acceptance, record `final_material_assertions`, `final_assertions_with_valid_sources`, `final_reviewer`, `final_reviewed_at` and `final_source_review_evidence` (a private document/review-record locator). Every final material assertion must have verified support. Retain the raw counts even when the reviewer fixes the draft. If the final output has no material assertions, the traceability ratio is not tested and the reviewer must explain whether the output fulfills the task; an empty output is not automatically accepted.

Compare manual and assisted active minutes only within appropriately matched groups. A single case with two methods and different reviewers can have reviewer effects; one reviewer repeating a case can have memory effects. Report those limits, actual sample sizes and the spread of times. The report defines the proposed quality gates and cost accounting. No formulas or measured outcomes are prefilled.

## Status and ownership

All templates are proposals. No company workflow, rate, savings, tool selection or purchase has been approved. SSPros' estimator owns technical/commercial decisions and external release. The kit is for discussion and later use in an approved private environment.

Rebuild the ZIP from the repository with `python tools/build-estimator-kit.py`. The builder packages these files and the report, and validates CSV widths and exact ZIP contents.
