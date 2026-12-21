# Angola PPH Study Analytics Portal — v13

This package updates the Apps Script dashboard using the latest reporting deck dated 2 December 2026 and the current ODK form structures.

## Package contents
- `src/Code.gs` — server-side data processing and indicator calculations.
- `src/Index.html` — dashboard interface, visualizations, search and presentation mode.
- `VALIDATION.md` — implementation checks and calculation definitions.

## Data connection retained
The dashboard continues to read the three existing tabs in the bound Google Spreadsheet:
- `PPH_Data`
- `Supervisor_Data`
- `Commodity_Data`

No sheet names or source columns need to be renamed. The dashboard does not introduce an ODK synchronization pipeline; it reports the rows currently in those tabs.

## Collection targets
The facility target configuration reflects the target distribution in the 2 December 2026 report:
- PPH Monitoring Form: 3,600 records (Luanda 2,540; Malanje 360; Namibe 360; Bengo 340).
- Supervisor Checklist: 68 completed Part A + Part B workflows (4 per target facility; Luanda 32; Malanje 12; Namibe 12; Bengo 12).
- Commodity Checklist: 17 assessments (1 per target facility; Luanda 8; Malanje 3; Namibe 3; Bengo 3).

The targets are configured in `CFG.targets` in `Code.gs`.

## Collection calculation rules
- Tool-level collection totals include all submitted records/assessments in the selected province/facility scope, including facilities without a facility-specific target.
- Tool-level progress is total submissions divided by the corresponding tool target. This aligns with the 2 December deck's 1 December reconciliation: 2,578 / 3,600 = 71.6%; 72 / 68 = 105.9%; and 17 / 17 = 100.0%.
- A facility without a facility-specific target remains visible in filters and facility tables. Its target, facility-level progress and gap are displayed as `—` rather than assigning a target or achievement.
- Facility target rows are retained even when no submissions have yet been recorded. Facilities appearing in any of the three data tabs are added dynamically.
- Facility-name normalization handles known spelling, accent and label variations (including Azancot de Menezes and Centro de Saúde 5 de Abril).

## Supervisor Checklist completion logic
- A completed submission is one Part A clinical observation plus its corresponding Part B haemorrhage-cart audit.
- If Part A and Part B are submitted as separate rows, the rows are paired by province, facility, observation date and supervisor. A pair counts once.
- If Part B is completed inside the same Part A submission, the row counts once when the Part B prompt is Yes and the calculated cart classification is present.
- A separate Part B row without a calculated cart classification is not counted as a completed workflow.
- Part A-only records remain incomplete and are excluded from completed submissions.
- Clinical practice compliance is the average of the source form's calculated `Overall score - Overall score (%)` across Part A observations with a numeric score.
- Cart readiness categories use the form's calculated classification field: ready for use, requires restocking, and not operational. Counts and percentages are shown.

## Clinical and health outcome indicators
The PPH Clinical Indicators page contains the requested indicators, grouped into Clinical Outcomes and Health Outcomes. Each proportion is accompanied by its numerator and denominator.
- Deliveries captured, vaginal deliveries, and caesarean deliveries are counts, with delivery-mode shares shown alongside.
- PPH rate = PPH-classified deliveries / all deliveries.
- Prophylactic uterotonics = deliveries with oxytocin, heat-stable carbetocin or misoprostol recorded as given / all deliveries.
- Calibrated drape / maternal tray = vaginal deliveries with use recorded / vaginal deliveries.
- Complete E-MOTIVE = PPH cases with the source field `Were all six bundle elements documented?` recorded as Yes / PPH cases.
- Transfusion / surgical intervention = PPH cases with transfusion needed or a recorded surgical intervention. The count and share of PPH cases are displayed.
- Maternal deaths are shown as a percentage of recorded deliveries.
- Maternal deaths due to PPH are shown as a percentage of maternal deaths.
- Neonatal deaths are shown as a percentage of recorded deliveries. The additional-baby free-text field is checked for explicit death wording, but no separate baby-level denominator is inferred.
- MMR and NMR are not labelled or calculated because the source does not provide the required live-birth denominator consistently. The agreed delivery-based death percentages are shown instead.

## Commodity availability
- The Commodity Checklist page shows availability by essential group and by item, plus a composite facility measure.
- The latest assessment per facility is used for stock availability to avoid counting repeat assessments of the same facility as separate facilities.
- The composite measure requires all four medicine stock checks, at least one listed blood product, a calibrated drape / maternal tray, bimanual compression support, Foley catheter, condom catheter kit, Bakri balloon / equivalent and refrigerator/cold-chain equipment to be recorded as available.
- Item-level percentages use the facilities with an assessment as the denominator. The four medicine stock fields are generically labelled in the source export, so the dashboard labels them neutrally rather than guessing their medicine names.

## Reporting deck indicators
The Data Quality page includes the 2 December deck's issue-tracker snapshot as at 29 November 2026: 321 issues identified from 2,132 records; 278 raised with data collectors; 0 pending; 43 confirmed resolutions; and the provincial issue counts. Live hospital-number and facility-field checks are shown separately from that dated snapshot.

## Interface and navigation changes
- Management-style collection cards use labels such as Deliveries captured, Completed submissions and Facility assessments; the word `Actual` has been removed from card labels.
- Sidebar uses the project green (`#2E5C34`) with a liquid-glass finish.
- PPH Monitoring Form has one subsection: Clinical Indicators, divided into Clinical Outcomes and Health Outcomes.
- Facility performance is included within each tool overview page; separate facility-performance subsections have been removed.
- Search indexes the content of all six dashboard pages, including non-active pages, and is accent-insensitive.
- Presentation mode navigates the six pages in sequence with previous/next controls, a slide counter, keyboard navigation and browser full-screen where supported.

## Deploy
1. Open the bound Google Apps Script project.
2. Replace the contents of `Code.gs` with `src/Code.gs`.
3. Replace the contents of the HTML file named `Index` with `src/Index.html`.
4. Save and reload the web app. If using a versioned deployment, create a new deployment version.
5. Confirm that the active spreadsheet still contains the three source tabs listed above.

The live Google Spreadsheet is not directly accessible from this packaging environment. Final validation should therefore be performed by opening the newly deployed app against the current Google Sheet and reconciling the three headline counts to the current reporting snapshot.
