# Decision 19 — Artifact Validation and Specification Discrepancy Investigation

Investigation/report only. Artifact not modified or republished; no specification, decision or production file changed. Status: **FINDINGS — AWAITING USER REVIEW** (nothing here is approved).
Labels: **[V]** verified fact (document read) · **[M]** mathematical calculation (recomputed independently with Python this session) · **[O]** prototype observation · **[A]** assumption · **[R]** recommendation · **[U]** user-executable test.
Sources read: SYS §2, §4–§7, §14–§18; PHASE_1A_VALIDATION_REPORT (Decision 1 section); DECISION_3, 12, 14 (§13), 14A, 14B; UI_UX_BLUEPRINT §22; Decision 18A/18C; the Artifact source in the scratchpad (`index.html`, `logic.js`, `tests.js`). Not re-read in this task: GAME_BIBLE, UI_UX_BLUEPRINT (except §22) and the Decision 4–11 reports.

## 1. Investigation scope and honest status
- **Hosted behavior: NOT VERIFIED.** No evidence exists from inside the hosted Artifact frame. All prior runs were a local file in headless Chromium **[O]**.
- In this task I re-executed the Artifact's logic and tests in Node from the local source: 154 tests, 148 PASS / 5 SPEC-DISCREPANCY / 1 SKIPPED / 0 FAIL **[O]**, the same counts as the completion report. This is **not** a hosted run, and I did not diff the published page against the local file.

## 2. Hosted Artifact verification procedure
**What Claude can inspect:** published source text (`read_artifact`), publish metadata (private/owner-only), the logic under Node/headless Chromium. **What Claude cannot observe:** the sandbox's storage permissions, the clipboard, reload/republish behavior as a viewer, real devices, console of the hosted frame. Those are **[U]** only.
**Setup:** open the Artifact link while signed in; open browser DevTools (F12) → Console and Network; keep them visible. Record each step as expected / observed / pass-fail. Tick "Preserve log".
| # | [U] Step | Expected |
|---|---|---|
| 1 | Open the link. | Red banner "PROTOTYPE — NOT CANON"; Day 1 clock; resources 500/300/100/200/20; **no console errors**; no failed requests. |
| 2 | Tools & Tests → **Pause**, then **Reset prototype → Yes**. Pause again if the reset restarted the clock. | Clock ≈ Day 1 00:00:0x, paused. |
| 3 | Tools → **Run self-tests**. | PASS 148 · SPEC-DISCREPANCY 5 · SKIPPED 1 · no FAIL. (This tests the hosted JS engine's arithmetic.) |
| 4 | Buildings → build **Sanayan** (first Sanayan is instant). | Kahoy 228, Bakal 232 (100 − 18 + 150 Founders' Salvage), Ginto 164; Sanayan L1 appears at once. |
| 5 | Army → train **40 Bantay**, then **40 Talim**. | Both complete at once (first 80 troops instant). Resources ≈ Palay 20 / Kahoy 108 / Bakal 32 / Ginto 124 (paused clock; ≤ a few seconds of production). |
| 6 | Campaign → Stage 1 → **Deploy max** → Hanay → **Fight**. | Local run of the same inputs: **Victory, 10 rounds, 50% HP, ★☆☆, 20 Bantay + 20 Talim survive, 15+15 wounded, 5+5 dead**, rewards Ginto 110 / Palay 85 / Kahoy 85 / Aral 2 / Token 1. A different result in the hosted run would indicate environment-dependent arithmetic. |
| 7 | Army: wounded timers show ≈20 min; Tools → **+1 h** online. | Wounded return to healthy troops: 20 + 15 = 35 Bantay and 35 Talim (70 total; the 10 dead are gone). |
| 8 | Stage 2 unlocks; Stage 5 never appears (only a note that the campaign ends at Stage 4). | As stated. |
| 9 | Fresh reset + Pause; Tools → **Away 12 h** (no Kamalig ⇒ cap 8 h). | Clock +12 h; Kahoy = 300 + 70×8 = **860**; Bakal unchanged at 100 (no Minahan). |
| 10 | Tools → **Clock −1 h**. | "clock moved backward" flag; no resources credited afterwards until the clock passes the old saved time. |
| 11 | Tools → **Export save**; copy text. Edit `"palay"` to `-5`; paste into Import. | Import rejected with a clear message. |
| 12 | Import `{bad`, then `{"format":"X"}`. | Rejected: "Not valid JSON…" / format mismatch. |
| 13 | Import the unedited export. | "Import successful"; state matches. |
| 14 | Press the **Copy** button. | Either copied or the text is selected; no crash (clipboard may be refused in the frame). |
| 15 | **Local storage:** play a few actions, then reload the Artifact tab. | If storage works: progress restored. If blocked: progress resets and the Tools warning may show "currently FAILING" after a save attempt. Record which. |
| 16 | **Republish/reload behavior:** only Claude can republish; ask separately. The reload test = reload tab only. | Record whether state survives. (Hot-snapshot restore across a republish is unverified.) |
| 17 | **Rendering:** at ~1280 px, ~1024 px, and a real phone (or DevTools 390×844): no horizontal scroll, tabs reachable, buttons tappable, text readable, resource bar legible. | Record screenshots. |
Acceptance: steps 1, 3, 4–6, 9, 11–13 are the core; 15–16 define the persistence reality of the hosting environment.

## 3. Five discrepancy findings
Recomputed in Python **[M]**: `Cost_L = round(Base × 1.6^(L−2))`, Base 150/30/100.
| Item | Printed (SYS) | Exact formula | Rounded | Δ |
|---|---:|---:|---:|---:|
| L9 Kahoy | 4,028 | 4,026.53 | 4,027 | +1 |
| L9 Ginto | 2,685 | 2,684.36 | 2,684 | +1 |
| L10 Kahoy | 6,443 | 6,442.45 | 6,442 | +1 |
| L10 Bakal | 1,289 | 1,288.49 | 1,288 | +1 |
| Pop cap L10 | 617 | 140 + 478.99 = 618.99 | 619 | +2 |
**Evidence [V]:** SYS §2 states the formula `Cost_L = Base × 1.6^(L−2)` and prints a table. For L2–L8 (all cells) and L9 Bakal, L10 Ginto the table equals the formula's nearest-integer value (23 of 27 cells). The four differing cells are each +1 high. No chained-rounding variant (round, ceil or floor applied level by level) reproduces the table (I tested all three) **[M]**; the cause is not identified. The printed values 4,028/2,685/6,443/1,289 appear **only in SYS §2**; no decision report cites them. Prototype source uses the formula with `Math.round` **[O]**.
**Classification:** Bahay-Hari cells — **Specification conflict** (printed table vs the specification's own formula; not a prototype implementation error). Formula verified for 23/27 cells; the four table cells are unsupported by any other evidence → *insufficient evidence for the table values*.
**Gameplay impact:** ±1 on costs of 805–6,443 (≤ 0.08%), only at KL9–KL10; no balance effect.
**Recommendation [R]:** treat the formula as authoritative with an explicit "round to nearest, half up" statement; correct the four printed cells in a future, separately authorized spec-alignment task; production tests must be written from the formula, not from the table.
**Population cap L10:** `Hari = 40+10×10 = 140`; `Tahanan = 80×1.22⁹ = 478.99` → **618.99**. Printed 617 would need Tahanan = 477 (growth ≈1.2194, not 1.22). The same formula reproduces the printed L1 (50+80 = **130**) and L5 (90 + 177.23 = **267.23**) values **[M]**. Classification: **Specification conflict** — printed L10 example inconsistent with the formula; formula verified at L1/L5. Evidence of propagation: D14A/D14B use "617" as the KL10 population (their tables), and SYS §7 "KL10" example uses 617 → consumption 373 Palay/h **[V]**. With 619: 0.2×619 + 0.25×1,000 = **373.8**. Impact: 0.3% on a late-game number; D14 conclusions unchanged **[A]**. Recommendation: formula governs; correct 617→619 (and 373→374) in a future alignment task; D14A/B are historical simulations and need no change.

### Additional rounding-level differences not counted as discrepancies (hidden by test tolerance)
| Item | Printed | Formula | Δ |
|---|---:|---:|---:|
| Palayan base/h L5 | 175 | 174.49 | +0.51 (SYS example itself says 174.5) |
| Kamalig bonus L5 | 3,323 | 3,321.51 | +1.49 |
| Kamalig bonus L10 | 14,900 | 14,893.75 | +6.25 (3 significant figures) |
Disposition: printed as approximations; the Artifact's tests accept them with tolerance. Report them in any future alignment.

## 4. Starting population correction
**[V]** SYS §7: `Pop cap = HariHousing + TahananHousing; Hari = 40 + 10×L; Tahanan = 80×1.22^(L−1)`, printed totals "L1 130 · L5 267 · L10 617". At start (Bahay-Hari L1, Tahanan L1): 50 + 80 = **130** **[M]**. D14B independently uses 130 ("50→130 takes 32 h") **[V]**.
**Decision 18A error:** its inventory row states "start cap = 50 + 130 = 180, derived". That misreads "L1 130" as the Tahanan term alone (it is the total). The correct starting cap is **130**; the Artifact's 130 is right. No other Decision 18 document contains "180" as a cap (checked) **[V]**.
**Recommendation [R]:** do not edit 18A; add a one-line correction note to the next decision record (the resolution record for this investigation).

## 5. Four assumption investigations
### A. Five-minute step order
**Evidence [V]:** D14 §13.1 B: per step production first, then consumption as net `P' = max(0, P + p·dt − c·dt)`; starvation begins when Palay reaches zero **and** production < consumption (and ends as soon as Palay > 0); C: decline `Pop × 0.95^(dt_h)`, floor 50; D: growth blocked at Palay 0, clamped to the cap. D14 §7 (superseded by §13 where different) lists the order "production → consumption → starvation check → population change". D14A §6: the net order matches a 1-minute reference; "consume-first" starves forever at p = c, P = 0.
**Artifact [O]:** production (cap-clamped) → consumption (≥ 0) → `starving = P==0 ∧ p<c` → decline if starving → growth if `P>0` and below cap.
**Assessment:** the ordering of the four named operations matches D14. **Not specified in D14/SYS and chosen by the prototype:** (i) clamping Palay to storage cap *between* production and consumption — SYS §4 says only "production stops at cap"; at the cap this keeps Palay at `cap − c·dt` after each step instead of `cap` (effect ≤ c·dt ≈ a few Palay); (ii) rates (Pop, troops) read at step start; (iii) a building/training completion inside a step counts for the whole step (SYS §7 says only that these timers are real-time).
**Consequences:** negligible numerically (< one step), but they decide exact values that production golden tests will assert. **Disposition [R]:** correct for Release 1 as disclosed; **a design clarification is required before production** (items i–iii).
### B. Tahanan tax
**Evidence [V]:** SYS §6 states `Production/h = Base × 1.18^(L−1) × (1 + A + F + R + D)` and lists Tahanan in the same table with Base "`0.08 × Pop` Ginto"; SYS §7 states "Tax | `0.08 × Pop` Ginto/h" with no level term; the "Base production per hour" table omits Tahanan; PHASE_1A E2 quotes tax "≈ 8–10/h" at KL1 (L1 — multiplier 1, uninformative); Decision 2's production comparator excludes tax; D14B notes only that tax falls with Pop. No document shows the multiplier applied or not applied at L ≥ 2.
**Artifact [O]:** no level multiplier.
**Assessment:** **Insufficient evidence.** Structural reading of §6 favors the multiplier; §7 favors none. **Impact [M]:** Tahanan L5, Pop 267: 21.4 vs 41.4 Ginto/h; L10, Pop 619: 49.5 vs 219.9 Ginto/h (Pantalan L10 produces 133/h) — a large late-game economy difference; at L1 (most of Release 1) identical.
**Disposition [R]:** keep the prototype behavior (disclosed); a **separate design decision is required** before production, because it changes Ginto income and the SYS §6 spending-vs-income target.
### C. Tutorial training (first 80 troops instant)
**Evidence [V]:** SYS §5: "Tutorial only: the first Sanayan build and the first training batch (80 troops) complete instantly; this is the only instant-completion in the MVP." PHASE_1A Decision 1: tutorial army 40 Bantay + 40 Talim, cost 480/120/200/40; UI §22 steps 3 and 5 ("Build Sanayan (completes instantly — tutorial only)"; "Train 40 Bantay + 40 Talim (completes instantly…)"). Founders' Salvage +150 Bakal on the first Sanayan completion (SYS §4).
**Artifact [O]:** the first 80 troops *trained* (any type mix, any number of batches while the remaining allowance covers the batch) are instant; the first Sanayan build is instant.
**Assessment:** the Artifact's reading is a **superset** of the specification. The spec says "first training batch (80 troops)"; whether a batch may mix types is not stated (SYS §14 gives per-type `n × t` time and one queue). UI step 5 shows one action training two types. The Artifact allows, e.g., 80 of one type instantly; the spec's intended 40 + 40 works.
**Impact:** small; the instant allowance is bounded at 80 troops (cost ≈ 480–520 Palay).
**Disposition [R]:** acceptable for Release 1, disclosed (#12); **clarify the batch definition** (mixed batch vs two batches) before production.
### D. Enemy tier
**Evidence [V]:** SYS §18: `S(s)` "multiplies enemy ATK/DEF/HP"; SYS §16 worked example: enemy HP pool `73×120×1.1 + 73×90×1.1 + 36×70×1.1` and DEF `15.4, 8.8, 5.5` (i.e. T1 base × S) **[M]** — note the printed "9.9" for Talim in that example is a typo: with 8.8 the average is 11.35 as printed; with 9.9 it would be 11.81 **[M]**. D3 §1: "Not defined in docs (held to zero): enemy lieutenants, enemy skills, boss Active skill, **enemy tiers**." PHASE_1A K10/M5 list enemy tiers as unspecified.
**Artifact [O]:** enemy troops = T1 base × S, no lieutenants, no enemy skills.
**Assessment:** **Correct for Stages 1–4** (and exactly the Stage 3 worked example); for later chapters unspecified (T2/T3 tiers exist at Sanayan L4/L7, SYS §14). **Additional finding:** the SYS §16 worked example contains the Talim-DEF typo above (no impact on its stated result).
**Disposition [R]:** keep for Release 1; production needs an explicit enemy-tier decision for Chapters 2–4.

## 6. Remaining placeholder review
| Area | Class |
|---|---|
| Wounded troop deployability | Prototype restriction for now; **separate design decision** (SYS §17 "Open"); required before production |
| Boss active skill | Safe to leave (bosses excluded); **required before extending past Stage 4**; separate decision |
| Kamalig L0 storage cap | Safe as a disclosed fallback (1,500 base); **spec clarification before production** |
| PRNG draw order | Safe in prototype; **required before production golden tests**; separate technical decision |
| Battle loss rounding | Safe in prototype; required before production |
| Founding Tradition | Safe to omit; required before extending the tutorial/start flow (UI step 1) |
| Repeat-clear drops | Safe (repeat rewards excluded); separate decision with Sweep/allowance |
| Ruler/advisor/decree bonuses | Safe disabled; required when those systems are built |
| Population/consumption ordering not covered by D14 | Items i–iii in §5A: safe now; required before production |
Do not resolve unrelated deferred systems.

## 7. Test coverage assessment (154 tests)
By group **[O]:** Building costs 41, Production 19, Caps 7, Population 4, Army 7, Settlement 9, Offline 7, Starvation 6, Campaign 17, Battle 8, Counter cycle 7, Determinism 2, Three-star 5, Rewards 9, Founders 2, Save 4.
- **Backed by exact authoritative vectors:** Bahay-Hari table (27 cost cells; 4 conflict), Palayan L4→L5 example, level multipliers, Pop 267/400 consumption, 100-Bantay training cost/time (552 s), Stage 3 enemy counts and S, the SYS §16 worked example (damage ≈ 5,523 / 2,160, 4 rounds, ≈ 86.7%, ≈ 347 survivors — with ±1% / ±1 pt tolerances because the spec figures are continuous), counter-cycle Adv values, first-clear reward formulas (hand-evaluated from SYS §17).
- **Only internal consistency:** determinism tests, save round-trip/validation, three-star boundary tests (derived from the stated rule), repeat-clear-zero (prototype placeholder), split-session equivalence, Morale ratio 0.9, Founders' test (assumption: instant Sanayan), the "tutorial army wins Stage 1" test (an expectation from D3, not a numeric spec value), settlement/offline hand-arithmetic tests (derived from SYS formulas with Pop at cap, so insensitive to step-order choices).
- **Test-quality defects found [V from reading `tests.js`]:**
  1. "ArmyCap 605" evaluates the literal expression `150+5*41+50*5`; it **does not call** `armyCap()` (hollow). The function is only tested through the derived H01 value 240.
  2. "Kamalig bonus L1 = 1000" evaluates `1000*1.35^0` (tautology).
  3. Bahay-Hari **time** expectations for L7–L10 (124.2, 235.2, 447, 849.6 min) are not spec literals (spec: 2.1 h, 3.9 h, 7.5 h, 14.2 h); they are my formula values — internal consistency only (spec literals ±0.05 h would also pass).
  4. Tolerances hide the three rounding-level differences in §3.
  5. Tax and step-order tests are insensitive to the ambiguities (L1 multiplier = 1; Pop at cap).
- **Important behaviors without tests:** build requirements/KL gating and the Bahay-Hari "2 other buildings" rule; builder queue and 80% cancel refund; tier unlock by Sanayan level; training queue completion; wounded creation (75%) and 20-minute restoration; formation modifiers; Sugod in rounds 2/6; round-10 and tie rules; defeat handling; storage-cap overflow with Kamalig ≥ 1; population growth formula and cap clamp; events during away jumps; import validation for troop/wounded entries.
- **Discrepancy isolation:** the five are reported separately as SPEC-DISCREPANCY with source citations; correct. **Skipped Kamalig L0:** handled safely (not asserted, disclosed), but the runtime fallback (bonus 0) is exercised in every default game without a test **[O]**; the default offline cap of 8 h at Kamalig L0 is the formula evaluated at L0, also unasserted.

## 8. Gameplay impact analysis
No finding changes Release 1 playability. Numerical effects: ±1 resource at KL9–KL10 (not reachable in Release 1 gameplay with its Stage 1–4 scope); 2 population at L10 (unreachable); tax multiplier changes Ginto only after Tahanan L2+ (reachable but modest within Release 1); tutorial reading and enemy tier unaffected for Stages 1–4.

## 9. Recommended resolutions
1. Formula governs for Bahay-Hari and Tahanan; add an explicit nearest/half-up rounding rule; correct the four table cells and 617→619, 373→374 and the Talim-DEF "9.9" typo in the next authorized spec-alignment task.
2. Add the Decision 18A correction note (start cap 130) to the next record.
3. Decide Tahanan tax multiplier, tutorial batch definition, enemy tiers for Chapters 2–4, Palay-cap-vs-consumption order, Kamalig L0 cap, wounded deployability (separate design decisions).
4. Strengthen the Artifact's tests only if further Artifact releases are authorized (fix defects 1–3, add the missing tests).
5. Execute the hosted procedure (§2) and record results.

## 10. Remaining blockers before production implementation
No technical blocker from this investigation. Decisions needed before core code asserts golden values: items in §9.3; hosted-environment results do not block production (production is not hosted in an Artifact). Authorization C is not granted.

## 11. Recommended next decision
**Decision 20 — Specification discrepancy and clarification resolution:** the user rules on §9 items 1–3 (what governs, which clarifications are needed), producing an approved resolution record before any spec-alignment edits. Run the hosted procedure in parallel.
