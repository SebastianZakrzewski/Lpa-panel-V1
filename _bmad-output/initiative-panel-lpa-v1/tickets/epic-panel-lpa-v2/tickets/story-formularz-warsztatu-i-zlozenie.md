---
id: 6
type: story
title: "Formularz warsztatu v2 i złożenie"
parent: epic-panel-lpa-v2
covers: [FR-19, FR-78, FR-79, FR-81, FR-82, FR-83, FR-84, FR-85, FR-86, FR-87, FR-88, FR-89, FR-90, FR-91, FR-92, FR-93, FR-94, FR-95, FR-96, FR-109, FR-110, FR-111, FR-114, INV-12, INV-13]
invariants: [INV-2, INV-4, INV-11, INV-12, INV-13]
context: [_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2.html, _bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-przeslij-dialog.html]
after: [5]
refined: false
hitl: true
risk: high
---

# Formularz warsztatu v2 i złożenie

## Description

The month editor collects the v2 workshop fields. Submit requires them and the truth checkbox. The database function rejects a submit that does not declare.

## User path

A trainer saves a draft with v2 fields empty and dates omitted, then cannot submit until the gaps and the checkbox are satisfied.

## Requirements

- **E08-06-REQ-01:** The workshop form shall show the sections in EXPERIENCE: dates and facility, model and funding, participants, and course text.
- **E08-06-REQ-02:** A draft shall save while a required v2 field is empty, when any dates that are present are inside the report month and the end is not before the start.
- **E08-06-REQ-03:** An out-of-month date or an end before the start shall fail the save.
- **E08-06-REQ-04:** Submit shall require lesson hours `>= 1` on every model, one funding source, a 1–200 description only when the source is „Inne”, groups `>= 1`, non-empty classes, ages 1–99 with age-from not above age-to, and course text of 1–2000 characters.
- **E08-06-REQ-05:** „Numer zlecenia Fundacji” shall show only for „Zlecenie KF” and may be empty. Other models shall hide it and shall not require it.
- **E08-06-REQ-06:** Co-trainer text shall be optional free text with no account picker. It shall not grant access.
- **E08-06-REQ-07:** The gap list shall name each missing required v2 field, the truth checkbox, and an incomplete facility.
- **E08-06-REQ-08:** Month submission, including a zero report, shall stay blocked until the trainer sets the checkbox inside the SCR-21 dialog. The draft page shall have no truth checkbox. The checkbox label shall be „Oświadczam, że dane w tym raporcie są zgodne z prawdą.”
- **E08-06-REQ-09:** A draft save shall write no declaration. A successful submit shall store the signed-in trainer and the submit time.
- **E08-06-REQ-10:** `submit_monthly_report` shall require `p_declared = true`. The two-argument function shall fail. A direct update of the declaration columns outside submit context shall fail.
- **E08-06-REQ-11:** Own delivery shall still require the file. The form shall not offer „Posiadam” or „Do dostarczenia”. KF shall not ask for the file.
- **E08-06-REQ-12:** The form shall store no participant name. The FR-49 hour sum shall still include only „Zlecenie KF”.
- **E08-06-REQ-13:** The migration shall replace `lpa.submit_monthly_report` with a 3-argument function `(p_report_id uuid, p_version integer, p_declared boolean)` and shall give `p_declared` no default. The 2-argument overload shall remain and shall always fail. The revision snapshot shall add the new workshop fields and the declaration pair (`declaration_at`, `declaration_by`). The file comment shall say rollback drops the 3-argument function and restores the previous 2-argument body.
- **E08-06-REQ-14:** Workshop stack labels on SCR-07 shall be „Warsztat N”. The word „realizacja” shall appear only inside the model names „Realizacja własna nieodpłatna” and „Realizacja własna odpłatna”.
- **E08-06-REQ-15:** Submit shall succeed when the workshop facility has the five required fields and RSPO, website, street, and county are null (FR-78, FR-79, FR-110, INV-13).

## Dependencies

Stories 1, 3, and 5. Completeness SQL from story 2. Declaration columns from story 2.

## Out of scope

Moje warsztaty chrome, Pulpit, export columns, county seed.

## Invariants & Boundaries

- Binding invariants: `INV-2`, `INV-4`, `INV-11`, `INV-12`, `INV-13`
- Governing decisions: AD-94, AD-96, AD-93, AD-92
- High because authenticated RPC must not submit without the declaration. One story so the form and the SQL gate ship together.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E08-06-REQ-02, E08-06-REQ-03 | Draft with empty v2 fields and omitted dates, then an end before the start | The empty draft saves. The ordered-date violation does not. | Vitest unit and integration |
| E08-06-REQ-04, E08-06-REQ-05, E08-06-REQ-06, E08-06-REQ-12 | Each model at submit | Hours are required on all three. Order number is hidden off KF. KF hours alone enter the FR-49 sum. No participant name. | Vitest unit |
| E08-06-REQ-08 | Draft page, then SCR-21 with the checkbox clear, then with it set | The draft page has no truth checkbox. „Prześlij raport” stays blocked until the dialog checkbox is set. The label is the placeholder sentence. | Playwright against raport-przeslij-dialog.html |
| E08-06-REQ-09, E08-06-REQ-10, E08-06-REQ-13 | Submit with the checkbox clear, then with it set, including a zero report. A 2-argument RPC and a 3-argument call with `p_declared` false. | The clear checkbox leaves the draft and writes no declaration. The set checkbox stores the trainer and the time. Both the 2-argument overload and `p_declared` false fail. The snapshot contains the new workshop fields and the declaration pair. Rollback comment names restoring the previous 2-argument body. | pgTAP |
| E08-06-REQ-07, E08-06-REQ-11 | A mobile draft missing one field and missing the file on own delivery | The gap names the field. Submit stays off. Neither „Posiadam” nor „Do dostarczenia” is on the form. | Playwright, mobile, against raport-szkic-v2.html |
| E08-06-REQ-14 | SCR-07 v2 with two workshops and both own-delivery models | Stack labels are „Warsztat 1” and „Warsztat 2”. „realizacja” appears only in „Realizacja własna nieodpłatna” and „Realizacja własna odpłatna”. | Playwright against raport-szkic-v2.html |
| E08-06-REQ-15 | Facility with the five required fields set and RSPO, website, street, and county null | Submit succeeds. | pgTAP |

Verify: A trainer saves an incomplete v2 draft, then submits only after the gaps are closed and the truth checkbox is set.

## References

- parent — `_bmad-output/initiative-panel-lpa-v1/tickets/epic-panel-lpa-v2/epic-panel-lpa-v2.md`
- prd — `_bmad-output/initiative-panel-lpa-v1/prd-panel-lpa-v1/prd-panel-lpa-v2-delta.md`
- architecture — `_bmad-output/initiative-panel-lpa-v1/architecture-panel-lpa-v1/architecture-panel-lpa-v2-delta.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/EXPERIENCE.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/DESIGN.md`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-szkic-v2.html`
- design — `_bmad-output/initiative-panel-lpa-v1/ux-system-panel-lpa-v1/mockups/raport-przeslij-dialog.html`

## Notes

- Decision: 2026-12-16 — Drafted from the owner-accepted architecture package. `refined: false` until Sally, Winston, and the owner accept the epic.
- Risk: high. High because authenticated RPC must not submit without the declaration. One story so the form and the SQL gate ship together.
