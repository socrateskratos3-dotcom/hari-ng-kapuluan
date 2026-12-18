# DECISION 9 — ARMY ECONOMY AND CASUAL PLAYER PACING (INVESTIGATION ONLY)

Status: **Investigation complete, awaiting review.** No economy value, rule, formula or design document was changed. Decisions 1–8 remain finalized. All options are **proposals, not approved changes**.
Labels: **[F]** documented rule · **[M]** measured by the scratchpad model (`eco9_TEMP.py`, `d9_TEMP.py`, `d9run_TEMP.py`, `d9sens_TEMP.py`; outputs `d9_base.json`, `d9_sens.json`) · **[A]** assumption · **[S]** sensitivity scenario · **[U]** undefined in the documents · **[P]** proposal. The S0 run reproduces Decision 8's clear days exactly (normal 5/16/26/36, optimal 5/10/17/22, casual S5 d49), so Decision 8 and Decision 9 share one model.

## 1. Executive summary
- **[M] For normal players the army economy does bind campaign pace.** Single-change scenarios that relieve Palay pressure move Stage 20 from day 36 to day 24–25 (Palay production ×1.5, training cost ×0.5, upkeep ×0.5, dead share 0%). Optimal players gain only 1–2 days (22 → 20–21) and hit the model's 1-stage-per-day processing limit [A], not a game rule.
- **[M] The sink is mostly upkeep and sweep casualties, not training cost.** Normal, 69 days: Palay produced 511k; troop upkeep 268k (52% of production), population food 154k; training only 104k. About 80% of troops trained (10.5k) replace troops that died in sweeps/first clears (8.5k dead). A troop held for one day costs 6 Palay of upkeep, equal to the 6-Palay price of a T1 Talim. Upkeep is per troop and independent of tier.
- **[M] Casual (1 session/day) is a different problem and the largest one.** Under the rule as the model reads it, production is credited only for the offline cap (mean 10.0 h/day, 8.0–16.2 range) while food and upkeep run 24 h/day. The Palay-sustainable army is then 24 troops at KL1, 92 at KL5, 370 at KL10, against stage needs of 182 (Stage 3, KL-agnostic) to 900+ (Stage 20). The simulated casual army sits at 48–128 troops for 60+ days; Stage 2 clears on day 29, Stage 5 on day 49, Stage 10 is not reached by day 69.
- **[M] That casual result depends on an unspecified rule [U].** If upkeep and food also pause beyond the offline cap (symmetric accounting), casual Stage 5 moves from day 49 to day 8 and Stage 10 to day 45; normal and optimal are unchanged. SYS §4/§7/§27 do not say which accounting applies. This is the single most consequential open item.
- **[M] Decision 8 correction: casual KL pace is not caused by Palay.** With no army at all, casual KL5/KL7 fall on day 29.5/49.6 — the same as with the army (29.5/48.6). Casual KL pace comes from one build start per session with a single builder queue [F §3]; this is separate from army supply.
- **[M] Training time and wounded recovery are not bottlenecks.** Peak training time is ≈ 1.0 h/day (normal), 0.8 h (optimal), 0.3 h (casual); wounded return in 20 min [F]. The attrition that matters is the 25% of losses that die permanently.
- **No absolute softlock was found.** Casual progress continues but is slow enough to look like one (§9). Whether this is "intentional constraint or unintended softlock" is a design question this report frames but does not decide.

## 2. Current documented army economy [F]
| Item | Rule (source) |
|---|---|
| Palay production | `90 × 1.18^(L−1)` /h at Palayan L (SYS §6), bonuses additive (advisor, Hagdanan +8%, ruler 0.5%/RL, Pista ng Ani +25%). L1 90 · L5 174.5 · L10 399/h. |
| Storage | `1,500 + 1,000×1.35^(KamaligL−1)`; overflow lost (§4). |
| Offline cap | `8 h + 0.5 h × KamaligL` (13 h at L10); offline gain `= rate × min(elapsed, cap)` (§4, §27). |
| Consumption | `0.2 × Pop + 0.25 × Troops` Palay/h; wounded still eat (§7). Pop cap `40+10×KL+80×1.22^(TahananL−1)`. Starvation: Pop −5%/h, troops −10% ATK/DEF. |
| Troop cost | Talim 6P/0K/3B/1G, Bantay 6/3/2/0, Mamamana 5/4/1/0, Sagwan 6/5/1/2; T2 ×2, T3 ×3.5; no refund (§14). |
| Training time | `n × t × (1 − 0.04×(SanayanL−1))`, t = 6–10 s (T2 ×1.5, T3 ×2); single queue (§14). |
| Casualties | 75% of lost troops wounded and restored after 20 min (+10 pp with Pagpapala); 25% die (§15). |
| Palay sources besides production | Daily chest 40 pts: 100 Palay; first-clear Palay `60+25s`; sweeps 40% of first-clear rewards, 10 attempts/day (Decision 2). |
| Builder | Single queue, second at RL10 (§3). |
**[U]:** whether upkeep/food and starvation continue beyond the offline cap; whether wounded may fight during recovery; T1→T2 upgrade/promotion path; whether the builder queue can hold more than one order; whether decrees/advisors/ruler perks are available to a given profile (the model uses none: **bonus = 0 [A]**, which understates production for all profiles).

## 3. Verified Palay production and consumption [M]
| Profile (69 days, S0) | Palay produced | Consumed (food+upkeep) | of which troop upkeep | Training spend | Lost to storage cap | Starvation h | Credited prod. h/day | Troops trained | Troops dead |
|---|---|---|---|---|---|---|---|---|---|
| casual | 116,194 | 121,780 | 47,253 | 17,472 | 0 | 5.6 | 10.0 | 2,912 | 3,255 |
| normal | 511,339 | 421,746 | 267,699 | 104,427 | 36,822 | 0 | 23.6 | 10,504 | 8,472 |
| optimal | 570,305 | 481,815 | 308,204 | 88,278 | 54,568 | 0 | 23.8 | 8,665 | 7,500 |
Reading: for normal/optimal, production exceeds consumption on average but the surplus is consumed by training and building reserves; 7–10% of production overflows the storage cap (36.8k and 54.6k Palay) — spendable Palay is not always the binding issue day to day. For casual, consumption (121.8k) exceeds production (116.2k) and 5.6 h of starvation occur; all 2.9k troops trained over 69 days are matched by 3.3k deaths.
**Analytic sustainable army** (Palayan L = KL, Tahanan L = KL, Kamalig L = KL, no bonuses [A]; `(P/h × credited h − 0.2×Pop×24) / (0.25×24)`):
| KL | Palay/h | Pop cap | Credited h (1 session) | Sustainable troops, 1 session, asymmetric | Same, upkeep paused offline | 24 h credited |
|---|---|---|---|---|---|---|
| 1 | 90.0 | 130 | 8.5 | 24 | 256 | 256 |
| 3 | 125.3 | 189 | 9.5 | 47 | 350 | 350 |
| 5 | 174.5 | 267 | 10.5 | 92 | 484 | 484 |
| 7 | 243.0 | 374 | 11.5 | 167 | 673 | 673 |
| 10 | 399.2 | 619 | 13.0 | 370 | 1,102 | 1,102 |
The tutorial army (80 troops, Decision 1) already exceeds the asymmetric-sustainable level at KL1–KL3. ArmyCap (435–1,000 at KL5–KL10) is never reachable by a 1-session player under the asymmetric reading.

## 4. Training and recovery analysis [M]
- **Training time:** maximum daily training hours: casual 0.29, normal 0.99, optimal 0.83 (single queue, Sanayan time reduction applied). Not a bottleneck under these assumptions; batch size is not limited in the documents [U].
- **Wounded recovery:** 20 min. Ten sweep attempts need ≥ 3.3 h of recovery if wounded cannot fight [U]; within a normal session pattern this is not binding.
- **Dead replacement:** sweeps (net-value policy [A]) kill ≈ 120 troops/day (normal) and are the largest single troop drain; first-clear battles add a smaller amount. Replacing them costs 6–12 Palay each plus upkeep while rebuilt.
- **Tier switching:** the model resets the army when moving T1→T2→T3 (retrain, no documented upgrade [U]); a free-promotion upper bound saves 7 days at Stage 20 for normal (36 → 29).
- **Overlap:** no overlap bottleneck between training queue, recovery and Palay stock was observed; shortage is by stock.

## 5. Casual, normal and optimal comparison [M]
Assumptions [A], reused from Decision 8: casual 1 session/day (12:00), 60 mission points; normal 3 sessions (08/13/21), 80 points; optimal 5 sessions, 100 points; sweeps use the net-value policy; army composition all-Talim Mandirigma Bihira commander; no Palay bonuses; hero supply as in Decision 8.
| Profile | KL5 / KL7 / KL10 (day) | Stage 5 / 10 / 15 / 20 (day) | Army at the Stage 15/20 clear | Time waiting for Palay (model) |
|---|---|---|---|---|
| Casual | 29.5 / 48.6 / — | 49 / — / — / — | n/a | Army below stage need on 69 of 69 days; Palay stock mean 832 |
| Normal | 9.9 / 16.6 / 27.5 | 5 / 16 / 26 / 36 | 500/774 (S15), 921/996 (S20) | Army below stage need on 68 of 69 days |
| Optimal | 5.9 / 10.0 / 16.9 | 5 / 10 / 17 / 22 | 517/762, 935/966 | 69 of 69 |
"Below need" is true almost every day because the army is rebuilt each day after casualties; it is not by itself a bottleneck measure (see §7).

## 6. Verified and corrected Decision 8 findings
| Decision 8 claim | Result |
|---|---|
| Palay limiting in "14 of 15 shortfalls" | **Count not reproduced.** Recomputed over every day with a training shortfall: Palay limits training on 66 of 68 (normal), 66 of 67 (casual), 66 of 68 (optimal); the other days are Ginto or Bakal. The qualitative claim is verified (Palay is the limiting *training* resource, ≈ 97% of shortfall days). That training is Palay-limited does not alone prove that campaign pace is Palay-bound; §7 tests that. |
| Blocking-log counts | **Verified for normal:** Stage 10: 6 army-short days + 1 no-feasible-tier day; Stage 15: 3 of 3 army-short; Stage 20: 6 army-short days before the clear. Casual and optimal: army-short on every logged day. Classification is the model's (nn > cap = cap-limited; n < nn = army-short). |
| Casual credited production ≈ 8–13 h | **Verified as a mean, with a caveat.** Mean 10.0 h, minimum 8.0 h, maximum 16.2 h per calendar day. The maximum exceeds the 13 h documented cap and is probably calendar-day bucketing of two windows [unexplained, unverified]. |
| Army shortages | **Verified in the model** (army below stage need on 68–69 of 69 days for every profile), with the sweep-casualty cause now quantified (§3). |
| Decision 8: casual slowness "is Palay" | **Corrected.** Casual KL pace is building cadence (same KL days without any army). Casual *stage* pace is Palay/upkeep-driven. |
| Decision 8: Palay is the binding constraint | **Partly supported:** binding for normal and casual in the model; weak for optimal. Not independent of rule and policy assumptions. |
These are findings against Decision 8's report text; no decision is reopened or edited.

## 7. Sensitivity-test results [S]
One change per row, all else S0. Armies, upkeep, offline rules as described in §2. Days are model days; "—" = not reached in 69 days.
| Scenario (one change each) | Casual: KL5/KL7 · clear S5/S10/S15/S20 | Normal: KL10 · clear S5/S10/S15/S20 | Optimal: KL10 · clear S5/S10/S15/S20 |
|---|---|---|---|
| S0 base (documented, D8 model) | 29.5/48.6 · 49/—/—/— | 27.5 · 5/16/26/36 | 16.9 · 5/10/17/22 |
| 1a Palay prod x1.5 | 27.5/48.6 · 20/59/—/— | 27.5 · 5/11/16/24 | 16.5 · 5/10/15/20 |
| 1b Palay prod x2 | 27.5/47.6 · 9/37/56/69 | 27.5 · 5/11/16/24 | 16.5 · 5/10/15/20 |
| 2a offline cap +8h | 29.5/48.6 · 17/59/—/— | 27.5 · 5/14/26/36 | 16.9 · 5/10/17/22 |
| 2b offline cap +16h | 29.5/49.6 · 6/39/62/— | 27.5 · 5/14/26/36 | 16.9 · 5/10/17/22 |
| 2c upkeep+food paused beyond offline cap (symmetric) | 29.5/49.6 · 8/45/69/— | 27.5 · 5/14/26/36 | 16.9 · 5/10/17/22 |
| 3 training cost x0.5 | 28.5/48.6 · 38/—/—/— | 27.5 · 5/11/16/24 | 16.5 · 5/10/15/20 |
| 4a troop upkeep x0.5 | 28.5/48.6 · 29/68/—/— | 27.5 · 5/11/16/25 | 16.5 · 5/10/15/21 |
| 4b troop upkeep x0 | 29.5/49.6 · 8/36/54/— | 27.5 · 5/11/16/25 | 16.5 · 5/10/15/20 |
| 5a dead share 25%->10% | 28.5/48.6 · 58/—/—/— | 27.5 · 5/11/23/30 | 16.5 · 5/10/15/24 |
| 5b dead share 0% (all wounded recover) | 29.5/46.6 · 6/23/—/— | 27.5 · 5/11/16/24 | 16.5 · 5/10/15/20 |
| 6a train at every session | 29.5/48.6 · 49/—/—/— | 27.5 · 5/15/26/35 | 16.9 · 5/10/17/22 |
| 6b free tier promotion (upper bound) | 29.5/48.6 · 49/—/—/— | 27.5 · 5/16/24/29 | 16.5 · 5/10/15/21 |
| 6c no sweep spending (policy none) | 26.5/48.6 · 59/—/—/— | 27.5 · 5/13/26/36 | 17.0 · 5/10/17/27 |
| 6d safe sweeps | 26.5/48.6 · 59/—/—/— | 27.5 · 5/12/25/32 | 16.9 · 5/10/17/25 |
Interpretation:
- **Palay production ×1.5/×2** (Palayan base rate or multiplier [A]): normal S20 36 → 24; optimal 22 → 20; casual S5 49 → 20 / 9. Unintended consequences: storage overflow rises sharply for normal/optimal (277k–532k Palay lost) — extra production is wasted unless storage and sinks scale; the 1-stage/day model limit appears.
- **Offline cap +8 h / +16 h:** zero effect for normal/optimal; casual S5 49 → 17 / 6 but S10 only 59 / 39 — benefits casual only, with the largest gain coming from the first stages.
- **Symmetric offline accounting (2c):** casual S5 → 8, S10 → 45, S15 → 69; no effect on normal/optimal. This is a rule clarification, not a value change; it is the cheapest of the casual improvements if it is the intended rule.
- **Training cost ×0.5:** normal S20 36 → 24; casual S5 49 → 38 only (upkeep, not training, starves casual).
- **Upkeep ×0.5 / ×0:** normal S20 → 25; casual S5 29 / 8, S10 68 / 36. Consequence: weakens the "armies are maintained" strategic constraint.
- **Dead share 10% / 0% (improved recovery):** normal S20 → 30 / 24; casual S5 58 / 6. Interacts directly with Decision 2's sweep allowance (sweep casualties are the largest drain); 0% removes permanent attrition.
- **Train at every session; free promotion:** small (normal S20 35; promotion 29). Alternative training cadence is not a major lever; tier promotion is moderately valuable.
- **No sweeps / safe sweeps (player policy):** normal S20 36/32, casual worse (S5 59) because sweeps are also a Palay source. Sweep behaviour is a significant swing factor and must be recognised as an assumption in every result.

## 8. Campaign pacing impact [M]/[A]
- Normal: KL10 on day 27.5 but Stage 20 on day 36; the 8.5-day gap and the Stage 10–15 and 15–20 intervals (10 days each) are army-limited (relieving Palay pressure removes about 12 days). Normal is within the SYS target for KL (day 30 for KL10) but its Stage 20 clear (day 36) trails the SYS statement "Day 30: KL10 + Stage 20" by 6 days.
- Optimal: Stage 20 on day 22 (KL10 on day 16.9); relief changes little because the model clears at most one stage per day [A].
- Casual: KL7 on day 48.6 and Stage 5 on day 49; even with the strongest relief tested (Palay ×2) Stage 15 falls on day 56 and Stage 20 on day 69, and in the other relief tests Stage 20 is not reached; Stages 16+ need KL7, which arrives on day 47.6–49.6. The documented building cadence therefore sets a lower bound on casual pacing that no army relief removes.
- **Model limits [A]:** one first-clear per day; no Palay bonuses (advisors, decrees, Pista ng Ani, ruler RL perks), so absolute production is understated; the unit-cost model uses Talim only; starvation penalties (troops −10% ATK/DEF) are logged as hours but not applied to battles; sweeps use the net-value policy.

## 9. Identified bottlenecks and potential softlocks
1. **Upkeep + sweep casualties (normal):** troop upkeep absorbs 52% of Palay production; sweep deaths consume ≈ 80% of training. [M]
2. **Asymmetric offline accounting (casual):** sustainable army 24–370 vs stage needs 182–900+. [M, rule-dependent]
3. **Builder cadence (casual KL):** one build start per session on a single queue. [M, depends on whether the queue can hold more than one order [U]]
4. **Storage overflow (normal/optimal):** 7–10% of Palay lost to the cap — not a bottleneck, but a leak. [M]
**Softlock assessment.** No state was found in which progress is impossible. Casual under the asymmetric rule enters a **slow trap**: army plateau (≈ 109 troops for 30 days; Stage 3 needs 182) because every extra troop costs 6 Palay/day while credited production covers ≈ 10 of 24 hours. Tutorial start (80 troops) is itself above the sustainable level, producing starvation hours. Whether this is an intentional strategic constraint (maintain only the army you can feed) or an unintended trap is a **design question**; the documents state "Casual, 3 sessions/day" as the pacing basis, so 1 session/day is outside the documented design target. [U]

## 10. Proposed design options [P]
| Option | Advantages | Disadvantages |
|---|---|---|
| A. Clarify offline accounting as symmetric (upkeep/food also capped at offline cap) | No value change; casual S5 49 → 8; normal/optimal unaffected; removes the tutorial-army starvation | Slightly weakens the "must check in" pressure; needs explicit rule + save/load text |
| B. Keep asymmetric accounting, document 1-session/day as unsupported | No change | Casual stuck at Stage 2–5 for 30–49 days; discourages low-activity play |
| C. Raise offline cap (+8 h) | Helps casual only, simple | Smaller effect than A; changes Decision 3-era storage/offline numbers |
| D. Reduce troop upkeep (×0.5) | Helps casual and normal (S20 → 25) | Changes the army-maintenance identity; larger armies become cheap |
| E. Palay production ×1.5 | Largest normal gain (S20 → 24) | Overflow, wasted; affects every building curve and Decision 2 rewards |
| F. Improve wounded recovery (dead 25% → 10%) | Reduces attrition drain; normal S20 → 30 | Interacts with Decision 2 sweeps and Decision 3 losses; makes casualties cheaper |
| G. No change; add progression-expectation UI/docs (sustainable-army indicator, "recommended army" notes) | Costless; clarifies intentional constraint | Does not change pacing |
Any option that changes values is a **separate decision**; none is selected here.

## 11. Unresolved questions and missing data [U]
Offline consumption/starvation accounting; whether wounded can fight; troop promotion rule; builder queue depth; availability of advisors/decrees/Pista ng Ani to profiles (Palay bonuses); whether players are expected to keep a full army continuously (Decision 3 ArmyCap vs sustainable army); target pacing for 1-session/day players; sweep casualty design under Decision 2; batch-size limits; exact calendar-day credited-hours maximum (16.2 h); starvation battle effects; Pop/food model details; expedition and chest assumptions inherited from Decision 8.

## 12. Critical design questions — answers, and recommended next decision
1. **Is Palay the primary bottleneck?** For normal players in the model: yes, via upkeep and sweep casualties (S20 36 → 24–25 under relief). For optimal: no (model limit). For casual: yes for stages; no for KL.
2. **Production, training cost, upkeep, storage, offline?** Upkeep (52% of production) and sweep casualties dominate normal; for casual, offline-cap asymmetry dominates; training cost and storage are secondary; training time and recovery are negligible.
3. **Full army continuously?** Undocumented [U]; the model rebuilds the army daily. Decision 3's ArmyCap (435–1,000) exceeds the casual sustainable army (24–370) under the asymmetric reading.
4. **Recovery wait acceptable?** Yes: 20 minutes; not binding.
5. **Casual unfairly penalized?** Under asymmetric accounting, yes (Stage 5 on day 49 vs 8); under symmetric accounting the penalty largely disappears. Casual KL pace is separately slow because of build cadence.
6. **Economy supports intended pace?** For normal, roughly (KL10 day 27.5 vs target 30) but Stage 20 trails by ≈ 6 days; for casual (1 session/day), no.
7. **Resolvable by clearer expectations?** Partly: stating the 1-session/day expectation and the upkeep rule is free; resolving casual stalls needs the offline-accounting rule (option A) first.
**Intentional constraint vs softlock:** upkeep and sweep attrition for 3-session players read as an intentional strategic constraint (relief changes pace by ≈ 12 days but does not create or remove access). The casual plateau is an **unresolved trap-like condition** that cannot be classed as intentional until the offline accounting rule is defined.
**Conflicts with earlier decisions (documented, not acted on):** Decision 8's attribution of casual slowness to Palay (corrected above); Decision 2's sweep casualties are the main army drain (a separate review would be needed to alter them); Decision 3's ArmyCap assumes an army that casual players cannot sustain under the asymmetric rule.
**Recommended next decision [P]:** "Offline accounting rule and casual-pacing expectation" — define whether upkeep/food continue beyond the offline cap, whether the builder queue can hold more than one order, and what 1-session/day pacing is intended; value changes (options C–F) only afterwards.

Scratchpad scripts (temporary, not game code): `eco9_TEMP.py`, `d9_TEMP.py`, `d9run_TEMP.py`, `d9sens_TEMP.py`; outputs `d9_base.json`, `d9_sens.json`, `tab_sens.md`, `tab_pal.md`.
