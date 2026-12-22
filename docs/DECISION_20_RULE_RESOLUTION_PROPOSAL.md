# Decision 20 — Rule Resolution Proposal

**Status: PROPOSAL — AWAITING USER APPROVAL.** Nothing here is approved or finalized. No specification, decision, Artifact, production file or test was modified. Companion: `DECISION_20_APPROVAL_CHECKLIST.md`.
Evidence labels: **[C]** finalized canonical rule (SYS text/finalized decision) · **[P]** printed table/example · **[M]** mathematical calculation (recomputed this session) · **[O]** Artifact behavior (prototype only, not evidence) · **[A]** unresolved assumption · **[R]** recommendation.
Sources read (targeted): Decision 19; Decision 18C; SYS §2, §4–§7, §13 (advisor row), §14, §16, §18, §5; UI §22 steps 3–5; Decision 14 §13 and D14 body (order list, cap evidence); PHASE_1A Decision 1 section; D3 §1. GAME_BIBLE not needed. Uncertainty is stated per item.

## A. Bahay-Hari building costs
**[C]** SYS §2: `Cost_L = Base × 1.6^(L−2)`, base Kahoy 150 / Bakal 30 / Ginto 100. **[P]** The printed table matches the formula's nearest integer for 23 of 27 cost cells (all of L2–L8, L9 Bakal, L10 Ginto). **[M]** The four exceptions (tested earlier: no round/ceil/floor chain explains them) are +1 above the formula:
| Level | Resource | Printed | Exact formula | Proposed (nearest integer) |
|---|---|---:|---:|---:|
| L9 | Kahoy | 4,028 | 4,026.53 | **4,027** |
| L9 | Ginto | 2,685 | 2,684.36 | **2,684** |
| L10 | Kahoy | 6,443 | 6,442.45 | **6,442** |
| L10 | Bakal | 1,289 | 1,288.49 | **1,288** |
Times (L2–L10) are unaffected. **Rounding convention needed to state the above [R]:** costs are rounded to the nearest integer (halves up); this is consistent with every printed example (76.8→77, 304.9→305, 121.9→122, 6,442.45→6,442) and is documentation of existing practice, proposed as its own approvable item. **Proposal:** the formula governs; correct the four cells. **Impact:** ≤ 1 unit (≤ 0.08%) at KL9–KL10; no intended balance change. **Missing evidence:** why the four cells differ (not identified). **Files (later alignment):** SYSTEMS_SPECIFICATION.md §2 (two table rows). No other document prints these values (searched).

## B. Population cap
**[C]** SYS §7: `Pop cap = HariHousing + TahananHousing; Hari = 40+10L; Tahanan = 80×1.22^(L−1)`. **[M]** L1: 50 + 80 = 130; L5: 90 + 177.23 = 267.23; L10: 140 + 478.99 = **618.99 → 619**. **[P]** Printed L10 "617" (SYS §7) would need Tahanan ≈ 477; it also appears in D14A/D14B simulation tables (historical, not canon).
**Dependent example, SYS §7 (KL10):** printed "Pop 617, 1,000 troops → 373 vs production 399×(1+≈0.3) ≈ 519". **[M]** `0.2×617 + 0.25×1,000 = 373.4` (the printed 373 is correct for 617); with 619: `123.8 + 250 = 373.8 → 374`. Production side: `399.19 × 1.3 = 518.9 ≈ 519` unchanged (the "≈0.3" bonus total is itself an unstated illustrative figure — not changed here). **Proposed replacement text:** "KL10: Pop 619, 1,000 troops → 374 vs production 399×(1+≈0.3) ≈ 519." **Impact:** 2 people (0.3%), 0.4 Palay/h; D14's finalized rules unaffected. **Files:** SYSTEMS_SPECIFICATION.md §7 (table row and KL10 example). D14A/D14B left unchanged as historical records.

## C. Starting population cap
**[M]** Start Bahay-Hari L1 housing 50 + Tahanan L1 housing 80 = **130**; D14B independently uses 130 ("50→130 takes 32 h"). Decision 18A's "start cap = 50 + 130 = 180" misread the printed L1 total as the Tahanan term alone; no other Decision 18 file uses 180 as a cap (searched). **Proposal:** a concise correction note recorded in the future Decision 20 approval record; Decision 18A stays unchanged. **Impact:** none (the Artifact used 130). **Files:** the new Decision 20 approval record only.

## D. Tahanan tax multiplier
**Source text [P/C]:** SYS §6: "`Production/h = Base × 1.18^(L−1) × (1 + A + F + R + D)`"; table row "Tahanan (tax) | `0.08 × Pop` Ginto | A ✔ | F — | R ✔ | D —". The separate "Base production per hour" table lists Palay, Kahoy, Bakal, Ginto (Pantalan), Dangal only (no Tahanan). SYS §7: "Tax | `0.08 × Pop` Ginto/h". SYS §4: Ginto "Pantalan (+Tahanan tax)". SYS §13 (advisor row): Tahanan advisor affects "Production / pop growth & tax". PHASE_1A E2: tax "≈ 8–10/h" before Pantalan (L1). D2's production comparator excludes tax. D14B: tax falls with Pop. No document applies or excludes a Tahanan level multiplier at L ≥ 2.
| | I1: no level multiplier | I2: multiplier applies |
|---|---|---|
| Formula | `0.08 × Pop × (1 + A + R)` | `0.08 × Pop × 1.18^(L−1) × (1 + A + R)` |
| L1 (Pop 100/130) [M] | 8.0 / 10.4 Ginto/h | same |
| L5, Pop 267 [M] | 21.4 | 41.4 |
| L10, Pop 619 [M] | 49.5 | 219.6 |
**Economic context [M]:** Pantalan L10 yields 133 Ginto/h; under I2 Tahanan L10 would out-produce it 1.65× (219.6 vs 133). Pop itself already rises with Tahanan level (housing 80→479), so tax under I1 already grows ≈ 6.2× from L1 to L10 (8→49.5); I2 adds another ×4.4 on top (≈ 27× total). SYS §6 states a design target of ≈ 55,000 Ginto passive over 30 days (vs ≈ 43,000 needed); a sustained-month upper bound at L10 would be 35,600 (I1) or 158,000 (I2) from tax alone — but it is **not documented whether the 55,000 includes tax**, so this comparison is inconclusive.
**Missing evidence:** no economy simulation includes tax at L ≥ 2 (checked D2 and the analysis scripts). **Recommendation [R]: I1** (tax already scales with population; avoids double scaling and a Tahanan that exceeds Pantalan), with A and R bonuses still applying as the §6 row shows. **Impact if I2 is chosen instead:** much larger late-game Ginto income; the SYS §6 income-vs-spending targets would need re-validation. **Optional investigation:** an economy simulation of both interpretations before approval. **Files:** SYS §6 (tax row note) and §7 (tax row).

## E. Five-minute settlement edge behavior
No change to Decision 14 §13: fixed 5-minute steps, carried remainder, production then consumption (net), starvation, decline, growth, credited window. These three details are *unspecified* by §13.
### E1. Palay storage clamp vs consumption
**Wording [C]:** D14 §13.1 B: `P' = max(0, P + p·dt − c·dt)` (no cap term). SYS §4: storage `Cap`; "Overflow is lost (production stops at cap)". D14 B's "overshoot" evidence concerns the *population* cap, not Palay. 
**Example [M]** (Pop 130, Palayan L1, p·dt = 7.5, c·dt = 2.17 per step; P = 1,499; cap 1,500): (a) clamp production, then consume → min(1,500, 1,506.5) − 2.17 = **1,497.83**; (b) net, then clamp → min(1,500, 1,504.33) = **1,500**.
**Interpretations:** (a) Artifact [O]; (b) literal D14 formula with the cap applied to the stored result. **Consequences:** under (a) a surplus kingdom never shows "full" (steady state `cap − c·dt` ≈ cap − 2.2; the UI "Storage full" cue would not trigger at exactly cap); starvation unaffected (P > 0); other resources have no consumption (no difference). **Recommendation [R]: (b)** — it follows D14's finalized net formula and applies the cap once to the stored result. **Files:** SYS §4 or §7 clarification.
### E2. Rates basis (start-of-step vs updated values)
**Wording [C]:** D14 §13 B/C/D describe order but not which Pop/troops values feed `p` and `c`. Per-hour consumption is `0.2×Pop + 0.25×Troops` (SYS §7).
**Example [M]:** Pop 100, step h = 1/12: start-of-step consumption 1.6667; if Pop is first grown (+0.25) consumption is 1.6708 (Δ 0.004 Palay per step).
**Interpretations:** start-of-step values (the Pop/troop/building state carried into the step); end-of-step values; mean of both. **Consequences:** differences are ~0.25% of one step's consumption; but the choice fixes exact values for deterministic golden tests and keeps growth/decline *after* consumption as D14 lists them. **Recommendation [R]:** start-of-step values for Pop and troops (consumption, tax and production computed before that step's decline/growth). **Files:** SYS §7 clarification.
### E3. Completion inside a step
**Wording [C]:** SYS §7: "Construction, expeditions, training, wounded recovery… keep their existing real-time behaviour"; steps are fixed 5-minute.
**Example [M]:** Palayan L1→L2 completes 1 minute into a step: whole-step credit gives 90×1.18/12 = 8.85 Palay vs 7.5 (+1.35); counting from the next step gives 7.5.
**Interpretations:** (i) completions with timestamp ≤ step end are applied before the step's rates (Artifact [O]) — whole-step credit, state visible immediately; (ii) completions take effect for production/consumption only from the first step starting at or after completion — needs a saved or recomputed snapshot, or delays on-screen completion up to 5 minutes; (iii) prorate within the step — splits the fixed step (conflicts with the finalized fixed-step design). **Consequences:** (i) generous by at most one step of one level's gain; consumption of newly trained troops also counted for the whole step; split-independence holds because it depends only on absolute timestamps. **Recommendation [R]: (i)** (no extra state, immediate visibility, bounded effect); the choice is nevertheless a trade-off the user may reverse in favor of (ii). **Files:** SYS §7 clarification.

## F. Tutorial training batch
**Wording:** SYS §5: "the first Sanayan build and the first training batch (80 troops) complete instantly; this is the only instant-completion in the MVP." SYS §4: salvage granted at first Sanayan completion "whether or not the tutorial is skipped". PHASE_1A Decision 1: tutorial army 40 Bantay + 40 Talim, cost 480/120/200/40. UI §22 step 5: one action "Train 40 Bantay + 40 Talim (completes instantly — tutorial only)". SYS §14: training time `n × t …` per type, **one queue**; mixed-type batches are not defined.
| Option | Reading | Fit |
|---|---|---|
| F1 first training order only (one type) | 40 Bantay instant; 40 Talim then takes 40×8 s = 5.3 min | contradicts UI step 5 ("completes instantly") |
| F2 first 80 troops cumulatively (Artifact [O]) | any orders until 80 troops have been trained instantly | consistent with SYS §5 total, UI step 5, Decision 1; slightly broader (e.g. 10 + 70) |
| F3 first order may contain two types totaling ≤ 80 | matches UI wording literally | requires defining multi-type orders (new structure, not in SYS §14) |
**Recommendation [R]: F2** — it needs no new training structure and satisfies every source; the broader reading only lets the player choose the 80 instant troops freely, bounded by cost (SYS-documented 480–520 Palay for the tutorial mix). **Open question needing separate evidence:** whether instant training applies when the tutorial is skipped (SYS §4 states skip-proof only for the salvage). **Files:** SYS §5; UI §22 (wording).

## G. Enemy tier scaling
**[C/P]** SYS §18: `S(s)` multiplies enemy ATK/DEF/HP. SYS §16 worked example (Stage 3): enemy HP pool `73×120×1.1 + 73×90×1.1 + 36×70×1.1 = 19,635` — T1 base HP × S **[M confirmed: 19,635.0]**. DEFavg line prints `(73×15.4 + 73×9.9 + 36×5.5)/182 × 1.051 = 11.35`. **[M]** Talim DEF is 8 (SYS §14): 8×1.1 = **8.8**; with 8.8 the result is 11.345 = **11.35** (as printed); with 9.9 it would be 11.81. So "9.9" is a typo; the printed result and the final damage are consistent with 8.8. (9.9 = Sagwan DEF 9×1.1.)
**Specified:** Stages 1–4 (Chapter 1; mix 40/40/20/0; S, N, commander attributes by formula) use T1 × S. **Not specified:** enemy tier for Chapters 2–4 (D3 §1 "Not defined… enemy tiers", held to zero; PHASE_1A K10/M5 lists it open); enemy lieutenants and skills; boss Active skill. **Proposal:** (1) Release 1 remains Stages 1–4 with T1 × S; (2) no assumption that T1 × S applies to Chapters 2–4 — it needs a separate design decision supported by balance evidence; (3) correct "9.9"→"8.8" in SYS §16 in a future alignment. **Impact:** none for Stages 1–4. **Files:** SYS §16 (one token).

## H. Test-quality validation checklist (no test code modified)
1. Replace the ArmyCap "605" literal-expression test with a call to the real `armyCap()` using a fixture with Pamumuno 41 and Sanayan L5 (requires making Pamumuno injectable in a test fixture).
2. Replace the Kamalig L1 tautology with an implementation test: `storageCap()` and `offlineCapMs()` with Kamalig L1 and L5 against SYS §4 literals (2,500 / 8.5 h; printed 3,323 flagged as approximation).
3. Label each expected value as **spec literal**, **formula-derived**, or **hand arithmetic**; show the label in the test table.
4. Recheck Bahay-Hari L7–L10 time expectations: use SYS literals (2.1 h, 3.9 h, 7.5 h, 14.2 h ±0.05 h) and the formula values separately.
5. Add golden tests for every rule approved in Decision 20 (rounding convention, corrected cost cells, pop cap L10 = 619, tax interpretation, Palay clamp order, rates basis, completion timing, tutorial allowance).
6. Add missing behavior tests: build requirements/KL gating and Bahay-Hari 2-building rule; builder queue and 80% cancel refund; tier unlock by Sanayan level; training completion; wounded creation (75%) and 20-minute restoration; formation modifiers; Sugod in rounds 2 and 6; round-10 and tie outcomes; defeat handling; overflow with Kamalig ≥ 1; population growth and cap clamp; events inside away jumps; import validation of troop/wounded entries.
7. Keep the Kamalig L0 storage-cap test skipped until the specification is resolved.
Disposition: test and Artifact changes would need separate authorization.

## I. Deferred (unchanged by this proposal)
Wounded troop deployability; boss active skill; Kamalig L0 storage cap; PRNG draw order; battle loss rounding; Founding Tradition; repeat-clear drops; Ruler/advisor/decree bonuses; enemy tier for Chapters 2–4; instant training when the tutorial is skipped; hosted-Artifact verification results.

## J. Uncertainty summary
Cause of the four table deviations is unknown (does not affect the formula-governs proposal). Tax interpretation I1 vs I2 is a judgment without direct evidence. E3 is a genuine trade-off. Whether the SYS §6 55,000-Ginto target includes tax is unknown. Hosted-environment behavior of the Artifact remains unverified (Decision 19).
