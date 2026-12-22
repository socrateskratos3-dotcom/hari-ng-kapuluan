# Decision 23 — Specification Alignment Report

## Alignment summary
Decision 23 (`docs/DECISION_23_BATTLE_CORE_RULES.md`) records the four approved rules. `SYSTEMS_SPECIFICATION.md` now cites them at the point of use:
- §15 wounded paragraph: the casualty formula (23.3) and the deployment restriction (23.4). The ArmyCap question is stated as open.
- §16 End: resolution, defender and tie (23.2), and the HP% basis for stars (23.4).
- §17 open items: wounded deployability is removed from the open list and ArmyCap-with-wounded added.
- §29 pure battle function: the public API (23.1).

`UI_UX_BLUEPRINT.md` was inspected (wounded timer, casualty summary, prep warnings, results) and needs no change. Its wording does not contradict the new rules, and no UI text assumes wounded troops may fight.

## Files changed
- `docs/DECISION_23_BATTLE_CORE_RULES.md` (new)
- `docs/DECISION_23_SPEC_ALIGNMENT_REPORT.md` (new)
- `docs/SYSTEMS_SPECIFICATION.md` (four edits, listed above)

Unchanged by me: `docs/BATTLE_CORE_PRODUCT_DECISIONS_PROPOSAL.md`, Decisions 1–22, the UI/UX Blueprint, production source and tests.

## Verification
- Searched `SYSTEMS_SPECIFICATION.md` and `UI_UX_BLUEPRINT.md` for "wounded", "tie", "defender" and "simulate(". No contradictory wording remains.
- The §16 worked examples (22 lost → ≈17 wounded and 5 dead; ≈53 lost → ≈40 wounded and 13 dead) are consistent with the total-based rule (22 × 0.75 = 16.5 → 17; 53 × 0.75 = 39.75 → 40).
- The four rules are worded identically in Decision 23 and the spec.
- References checked: "Decision 23.x" labels, the §17 → §18 stage-table reference, and the SYS §29 reference to the §18 table.

## Remaining gaps (explicitly unresolved)
ArmyCap and wounded; PRNG algorithm, seed normalization and draw-order versioning; the other provisional items listed in Decision 23. Production behavior still differs from these rules until a separate implementation authorization.

## Boundaries
No production source or tests were changed. No simulator API change, casualty allocation, tie resolution or validation was implemented. No dependencies were added and nothing was committed.
