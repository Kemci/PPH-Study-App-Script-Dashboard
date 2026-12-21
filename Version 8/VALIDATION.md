# v13 validation notes

## Passed checks
- `Code.gs` passed Node.js syntax validation.
- The JavaScript in `Index.html` passed Node.js syntax validation.
- The 17 facility targets sum to 3,600.
- The 2 December deck arithmetic was checked: 2,578 / 3,600 = 71.6%; 72 / 68 = 105.9%; 17 / 17 = 100.0%.
- The earlier workbook's source schema was exercised with 492 PPH records, 10 Supervisor rows and 7 Commodity assessments.
- The earlier Supervisor workbook's four separate Part A/Part B pairs plus one same-row combined workflow were counted as 5 completed submissions.
- A synthetic Supervisor reconciliation fixture with 81 Part A records, 72 matching Part B audits and 9 unmatched Part A records returned exactly 72 completed submissions and 9 Part A-only records.
- Filter checks confirmed that a facility without a facility-specific target remains visible and receives no target or target percentage, while a target facility receives its configured target.
- The UI no longer contains the old `Actual` card label or `approved facilities` / `approved target` terminology.
- Navigation contains six pages: Study Overview, PPH Monitoring Form, Clinical Indicators, Supervisor Checklist, Commodity Checklist and Data Quality.

## Live validation still required
The current Google Spreadsheet cannot be queried from this packaging environment. After deployment, compare the dashboard against the 2 December reporting deck's 1 December snapshot and confirm the three headline counts are 2,578 PPH records, 72 completed Supervisor workflows and 17 Commodity assessments. If the live sheet has moved beyond that snapshot, use its current totals as the reconciliation point.
