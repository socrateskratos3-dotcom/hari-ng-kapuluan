# DECISION 8 — HERO PROGRESSION SUPPLY VS CAMPAIGN PACE (INVESTIGATION ONLY)

Status: **FINALIZED — Option A (No Economy Changes) with documentation clarification.** See the Final Decision Record at the end. Original status: investigation complete. Phase 1 design validation. No design doc, formula, value or code was changed. Decisions 1–7 remain finalized. Every recommendation below is a **proposal, not an approved change**.
Labels: **[F]** documented fact (SYS/prior decisions) · **[A]** assumption · **[S]** scenario/sensitivity · **[M]** measured by the scratchpad model · **[U]** undefined in the documents.

## 1. Executive summary
- **[M] Hero level, skill and gear are NOT the pacing bottleneck for a normal player.** Under documented sources (including post-Decision-2 repeat allowance, daily chests and expeditions), a **normal** player (3 sessions/day) has hero **L16 at KL5 (day 10), L20 at KL7 (day 17), L23 at KL8 (day 21), L27 at KL10 (day 28)** — at or above the Decision 3–6 profiles (Mid L13, MidLate L17, LateXP L23). Skill level is Lv2–3, gear Karaniwan +2 → Bihira +4 → Dakila +10 (present by the Stage 20 clear, day 36; purchase day not logged).
- **[M] Stage clears lag the KL gates by 16–19 days** (normal: Stage 15 on day 26 vs KL5 on day 10; Stage 20 on day 36 vs KL7 on day 17). The suspected blocking resource is **Palay for troop training and upkeep** (14 of 15 recorded shortfalls — **unverified**, from an earlier diagnostic not stored in `d8_out.json`; a hypothesis, not an established finding), not XP, Husay, Bakal or Ginto. Bakal/Ginto sit idle (stock 10–20k).
- **[M] Hero XP and Husay sensitivity is small:** Aral ×2, the `25×L^1.5` curve, Husay ×3 and reduced skill costs move Stage 15 by 0 days and Stage 20 by −1 to −2 days; they move the Stage 10 boss by up to −6 days (day 16 → 10).
- **[M] Casual (1 session/day) is the serious outlier:** KL5 on day 29.5, KL7 on day 48.6, KL8 on day 59.7, KL10 not within 70 days; Stage 5 on day 49 and Stage 10 not reached in 70 days. The cause is Palay: with one session per day only about 8–13 h of production is credited per day [A, from earlier diagnostic, not in d8_out.json] (SYS §4 offline cap) while food and upkeep run 24 h. Hero supply is not the problem (casual has L13 at KL5).
- **[M] Phase 1A's "≈4k Aral/day, 59 days to L30" is superseded:** recalculated supply (normal) averages ≈ 8k XP/day across three heroes over the 70-day run (÷70), mainly daily chests (≈3,000) and expeditions (≈3,200 expected), but this depends on documented-but-assumption-heavy expedition rules.
- **[M] Impact on Decisions 3–7:** the Mid, MidLate and LateXP hero profiles are attainable at their KL milestones; skill Lv4–5 are not (Husay), which supports Decision 6's non-efficiency note. The questionable item is **campaign pacing from army/Palay supply, not hero supply** — a new topic, not a reopening of Decisions 1–7.

## 2. Existing progression and resource rules [F]
- KL = Bahay-Hari level; building level ≤ KL; Hari upgrade L requires 2 other buildings ≥ L−1; costs/times in SYS §2. Chapter gates KL1/3/5/7 (Stages 1–5/6–10/11–15/16–20). Hero level cap `min(50,5×KL)`. SYS target pacing (casual, 3 sessions/day): Day 7 KL5 · 14 KL7 · 21 KL9 · 30 KL10 — **a documented target, not used to force results here.**
- Hero XP `40×L^1.5` (cumulative L30 ≈ 79k, L50 ≈ 283k); Aral S/M/L = 100/500/2,500 XP; battle XP `50+20s` per army hero on first clear; repeat clears: 25% XP, 40% resources, **10 attempts/day, bank 20, reset 04:00, no rewards after allowance** (Decision 2).
- First-clear rewards: Ginto `80+30s`, Palay/Kahoy `60+25s`, Aral S `2+⌊s/3⌋` (sum for Stages 1–20 = 103 Aral S = 10,300 XP), 1 token (10 at bosses). Daily missions (KL2+): 20 pts each, chests 20/40/60/80/100: 200 Ginto + Aral M · 2 Husay + 100 Palay · token · 40 Dangal + Aral L · token + 20 Perlas. Expeditions §22 (Coastal/Strait/Open Sea; Pantalan L1/3/6; slots 1, 2 at L5). Achievement "25 expeditions" = Husay ×5.
- Skills: Lv1–5, Husay →2:5, →3:10, →4:20, →5:40 (75/skill; 225 for three). Gear: craft K Pandayan L1 (40 Bakal, 30 Kahoy), B L4 (150/80/120), D L8 (500/250/600); enhancement `15(Lv+1)R` Bakal and `10(Lv+1)R` Ginto, R=1/2/4; equipment drops ≈30% K, 8% B, boss-only D.
- Troops: Talim 6/0/3/1 per unit, T2 ×2, T3 ×3.5; T2 needs Sanayan L4 + KL4, T3 Sanayan L7 + KL7; upkeep 0.25 Palay/troop/h; food 0.2 Palay/pop/h (SYS §7). Troops are not refunded.
- **[U] Undefined:** Aral/equipment/token drops on repeat clears; equipment drop timing/chance per clear; Pista ng Ani rewards (Aral/Husay amounts); Aral and equipment on expedition failure; the T1→T2→T3 upgrade path (no promotion rule documented); casualty replacement time; achievements other than the one example; Husay from expeditions (§22 lists none).

## 3. Post-Decision-2 supply calculations
| Source | Value | Basis |
|---|---|---|
| First-clear battle XP (3 army heroes) | `Σ(50+20s)` = **5,200 per hero** (15,600 total) over Stages 1–20 | [F] |
| Stage Aral S drops | **10,300 XP** one-time (103 Aral S) | [F] |
| Repeat clears, XP | `0.25×(50+20s)` per army hero per attempt, ×10/day: **625 per hero/day at Stage 10; 1,125 at Stage 20** | [F] Decision 2 |
| Repeat clears, resources | 40% of first-clear Palay/Kahoy/Ginto per attempt: Stage 10 = 124 Palay, 124 Kahoy, 152 Ginto per attempt | [F]; casualties apply (model net policy [A]) |
| Daily chests (pts ≥ 20 / 40 / 80) | **500 XP + 200 Ginto / +2 Husay + 100 Palay / +2,500 XP** (= 3,000 XP at ≥ 80 pts) | [F]; mission completion [A] |
| Expeditions (expected, success only for Aral) | Coastal 70 XP; Strait 277 XP; Open Sea **1,012 XP** per trip; Ginto 120/450/1,200 × success+30% salvage | [F] rewards; success 0.705/0.555/0.405 with NavScore 133.3, Balangay Sh20, average season [A] |
| Husay | **2/day** (chest ≥ 40 pts) + 5 once (25 expeditions) | [F] |
| Events (Pista ng Ani, Habagat Voyage) | amounts of Aral/Husay not documented | [U] excluded |
**Measured average per day, normal profile over 70 days** (XP, all three heroes): chests 2,957 · expeditions 3,175 · repeat clears 1,462 · first clears 370 ≈ **8.0k/day**; Ginto: expeditions 2,270 + repeats 1,190 + chests 197 + first clears 113; Husay ≈ 2/day. Phase 1A's ≈4k/day estimate omitted post-KL8 expedition volume and Decision 2's allowance; casual receives ≈ 1.7k/day [M].
**Separation:** first-clear (one-time) · repeat (allowance) · daily/recurring (chests, expeditions) · one-time (Aral S drops, achievement) · random/conditional (expedition success, gear drops [U]).

## 4. Player profiles [A]
| | Casual | Normal | Optimal |
|---|---|---|---|
| Sessions/day (eco check times) | 1 (12:00) | 3 (08/13/21) | 5 (08/11/14/17/21) |
| Daily-mission points | 60 | 80 | 100 |
| Expeditions/day/slot | 1 | 3 Coastal/Strait, 2 Open Sea | same as normal (up to 5 Coastal, never better) |
| Repeat allowance | used fully, stage chosen by net resource value after casualties | same | same |
Common assumptions: commander and two lieutenants are Bihira Mandirigma-lieutenant setup (D3–7 baseline), Aral split equally among the 3 army heroes, Husay spent as soon as affordable on all unlocked skills, gear: Karaniwan set at Pandayan L1, Bihira at L4, Dakila at L8, enhancement limits K+2/B+4/D+10; army all-Talim at the lowest tier whose requirement ≤ cap; army/gear spend only from surplus above the Hari upgrade and 50% of building-to-KL costs (`resfrac` = 0.5; 1.0 and 0.25 tested); Founders' Salvage and a 80-troop army on day 0; ★ requirement for a clear = win with ≥ 40% HP (same convention as Decisions 3–7); Sanayan level used in ArmyCap is the real level. Engine: `eco.py` (Phase 1A) with a daily hook; `d3.py` battle simulator. No profile is given fewer rewards than documented; casual's lower output arises only from sessions (offline cap) and mission points.

## 5. Day-by-day results [M]
| Profile | KL5 | KL7 | KL8 | KL10 | Stage 5 | Stage 10 | Stage 15 | Stage 20 |
|---|---|---|---|---|---|---|---|---|
| Casual | d29.5 | d48.6 | d59.7 | not in 70 | d49 | not in 70 | not in 70 | not in 70 |
| Normal | d9.9 | d16.6 | d20.0 | d27.5 | d5 | d16 | d26 | d36 |
| Optimal | d5.9 | d10.0 | d12.0 | d16.9 | d5 | d10 | d17 | d22 |
Normal building-first (`resfrac` 1.0): Stage 15 d31, Stage 20 d36; [unverified, not in d8_out.json] no-repeat policy: Stage 15 d26, Stage 20 d36; safe-repeat policy: d25 / d32. Day-by-day logs are kept in the scratchpad (`d8_out.json`).

## 6. KL5 / KL7 / KL8 / KL10 milestones [M]
| Profile, KL (day) | Commander L | Skill | Gear | Tier in use | Army / ArmyCap | Stage cleared | Husay held |
|---|---|---|---|---|---|---|---|
| Casual KL5 (d30) | 13 | 3 | K+2 | T1 | 85 / 435 | 2 | 60 |
| Casual KL7 (d49) | 17 | 4 | B+4 | T1 | 172 / 588 | 5 | 103 |
| Normal KL5 (d10) | **16** | 2 | K+2 | T1 | 333 / 447 | 9 | 20 |
| Normal KL7 (d17) | **20** | 2 | B+4 | T1 | 430 / 600 | 11 | 39 |
| Normal KL8 (d21) | 23 | 3 | B+4 | T1 | 558 / 712 | 12 | 47 |
| Normal KL10 (d28) | **27** | 3 | B+4 → D | T2 | 651 / 828 | 17 | 61 |
| Optimal KL5 (d6) | 12 | 2 | K+2 | T1 | 265 / 431 | 6 | 12 |
| Optimal KL7 (d10) | 16 | 2 | B+4 | T1 | 458 / 584 | 10 | 25 |
| Optimal KL8 (d13) | 19 | 3 | B+4 | T1 | 663 / 696 | 13 | 31 |
| Optimal KL10 (d17) | 23 | 2 | B+4 | T2 | 523 / 762 | 15 | 39 |
Dakila gear: the purchase day and cost are not logged in d8_out.json (D+10 is present at the Stage 20 clear, day 36) [unverified: Pandayan L8 timing, ≈95,200 VU cost, idle Bakal/Ginto level]; Dakila drops are not modeled [U]. Normal levels exceed the Decision 3–6 profiles at each milestone; optimal is slightly below at KL5 (L12 vs 13) and KL7 (L16 vs 17) because KL arrives faster than XP; skill Lv4–5 and 150+ Husay are not reached by normal players in 36 days.

## 7. Stage 15 and Stage 20 readiness [M]
| | Day cleared | KL | L | Skill | Gear | Tier | Army / ArmyCap |
|---|---|---|---|---|---|---|---|
| Normal, Mandirigma — Stage 15 | 26 | 9 | 26 | 3 | B+4 | T2 | 500 / 774 |
| Normal, Mandirigma — Stage 20 | 36 | 10 | 31 | 3 | D+10 | T2 | 921 / 996 |
| Optimal — Stage 15 / 20 | 17 / 22 | 10 | 23 / 26 | 2 / 3 | B+4 / D+9 | T2 | 517/762; 935/966 |
| Normal, Panday all-Talim — 15 / 20 | 30 / 37 | 10 | 28 / 32 | 3 | B+4 / D+10 | T2 / T3 | 573/839; 645/1017 |
| Normal, Panday B75/T25 — 15 / 20 | 29 / 36 | 10 | 27 / 31 | 3 | B+4 / D+10 | T2 / T3 | 549/835; 605/1013 |
| Normal, Pantas — 15 / 20 | 27 / 36 | 9 / 10 | 27 / 31 | 3 | B+4 / D+10 | T2 | 540/873; 993/1101 |
[Unverified: blocking-log counts are not in d8_out.json.] Blocking reason before each clear (normal): Stage 10 — army short on 6 of 7 days (cap-limited 1 day); Stage 15 — army short 3 of 3 days; Stage 20 — army short 6 days. Limiting resource when the army fell short: Palay (14 of 15 recorded days), Ginto once — **unverified**. **Hero level had no first-order effect on Stage 15/20 timing** (consistent with Decision 4: L1→50 = −27% troops vs tier −62%). Panday clears Stage 15 3–4 days after Mandirigma (day 29–30 vs 26), Pantas 1 day; this is consistent with, and does not change, Decision 5.
**Recommended level vs actual:** `min(50,2s)` gives 10/20/30/40 at Stages 5/10/15/20, versus the level cap at the chapter gate `5×gateKL` = 5/15/25/35, and normal players' level at the clear = 26 (Stage 15) / 31 (Stage 20) [M]; Stage 5/10 levels are not in d8_out.json [unverified]. The recommended level is above the gate cap (A9 mismatch persists) and is never reached before clearing; the candidate formula `min(2s,5×gateKL+5)` gives the same four values, so it does not resolve the mismatch; a cap-consistent formula `min(2s,5×gateKL)` would give 5/15/25/35. **[S] only.**

## 8. Sensitivity tests [S] (normal profile, `resfrac` 0.5; clear day for Stages 5 / 10 / 15 / 20)
| Test | 5 | 10 | 15 | 20 | Note |
|---|---|---|---|---|---|
| Current supply | 5 | 16 | 26 | 36 | baseline |
| Aral ×2 | 5 | 10 | 26 | 34 | Stage 10 −6 d |
| XP curve `25×L^1.5` | 5 | 10 | 26 | 35 | |
| Husay ×3 | 5 | 10 | 26 | 35 | skill Lv up faster |
| Skill cost 2/4/8/16 | 5 | 10 | 26 | 35 | |
| Commander-focus Aral | 5 | 10 | 26 | 38 | commander L47 at Stage 20, lieutenants lower: slower |
| No expedition Aral | n/a | n/a | n/a | n/a | KL10 level 24 (was 27); clear days not in d8_out.json (earlier run: Stage 20 day 33–36 range) [unverified] |
| Chests capped at 60 pts | n/a | n/a | n/a | n/a | KL10 level 23 [unverified] |
| Both removed | n/a | n/a | n/a | n/a | KL10 level 17; with Aral ×0.5 level 16, Stage 15 d26, Stage 20 d34 [unverified] |
| Gates 2/4/6/8 | 5 | 12 | 26 | 36 | no material change at 15/20 |
| Dakila at Pandayan L5 | 5 | 16 | 26 | 35 | −1 d |
| Dakila cost ×0.5 | 5 | 16 | 26 | 36 | none |
| All supply tests combined (composition of the combined scenario not recorded in d8_out.json) | 5 | 10 | 26 | 36 | casual: Stage 5 d48, Stage 10 not reached; optimal: 5 / 10 / 15 / 25 |
Interpretation: increasing XP/Husay/Dakila supply does not accelerate Stage 15–20; reducing supply did not delay Stage 15/20 in the earlier expedition-Aral runs [unverified; clear days not in d8_out.json]. Only the Stage 10 boss moves with XP (levels). **All sensitivity tests were run to measure, not to select a change.**

## 9. Impact on Decisions 3–7
- **Decision 3 (C1):** profiles Mid (KL5 L13, Bihira, sk2, B+2) and MidLate (KL7 L17, sk2, B+3) are reached with margin (normal: L16/L20, gear K+2 at KL5 and B+4 at KL7; Bihira gear timing not logged [unverified]). LateXP (L23, D+4) is reached at KL8–KL10 (L23–27; D gear present by day 36, earlier timing not logged). **Supported**. Ratios were computed at fixed profiles and remain valid.
- **Decision 4:** hero level has less effect on timing than tier/army: supported. Level cap and XP supply are no longer unquantified: hero levels are not scarce for normal/optimal players.
- **Decision 5:** Panday's 3–4-day lag is consistent; "improves through existing hero progression" is supported (L26–28 at Stage 15).
- **Decision 6:** skills and gear are both attained by Stage 15/20 for normal/optimal; Skill Lv4–5 (225 Husay per hero, ≈ day 110 at 2/day) are not, so "Lv4–5 not classed as efficient" remains reasonable; Dakila +10 is affordable in the model because Ginto/Bakal are abundant (idle), which means the cost-efficiency verdict depends on income data that this model supplies only partially ([U] drops).
- **Decision 7:** unchanged (composition effects are second-order); Panday B75/T25 clears Stage 15 one day earlier than all-Talim.
- **Questionable (not revised):** (a) the **casual** timeline (1 session/day) is far slower than the SYS pacing, and the Palay/offline-cap interaction drives it; (b) the Stage 15–20 pacing is set by troop Palay/upkeep, which Decisions 3–7 did not model; (c) the expedition-driven XP and Ginto volume is large relative to building production and rests on assumptions. No finalized decision is reopened.

## 10. Proposed options (proposals only)
1. **No change to XP/Husay/gate values.** Advantage: current supply is sufficient for normal/optimal; Disadvantage: leaves A9 mismatch and Husay Lv4–5 supply untouched.
2. **Documentation clarification:** state the actual hero level cap vs recommended level and list expedition/chest XP sources. Advantage: no balance risk; Disadvantage: does not address pacing.
3. **Align the recommended-level formula to the level cap** (e.g. `min(2s, 5×gateKL)` or label it as a target): Advantage: removes the "recommended level above the cap" contradiction; Disadvantage: changes UI text/difficulty hints only; no combat impact.
4. **Investigate troop Palay/upkeep and casual production as the next topic** (candidate Decision 9). Advantage: addresses the measured bottleneck; Disadvantage: touches Decision 2's economy and offline rules, needs a separate approval.
5. **Increase Husay sources or reduce skill costs** only if the design goal is Lv4–5 within the first 40 days (at present Lv5 ≈ day 110). Advantage: faster skill depth; Disadvantage: little effect on pace; skill value is modest (Decision 6).
6. **Dakila access changes** (Pandayan L5 or reduced cost): Advantage: none measurable; Disadvantage: gear value already abundant by day 32. Not recommended.
All of the above are **proposals** and not approved.

## 11. Unresolved questions and missing data
Undefined rewards and mechanics: [U] repeat-clear Aral/equipment drops; gear drop rolls; event rewards; failed-expedition Aral; promotion/upgrade path of troops; casualty replacement time and training times; hero availability (Bihira commander and two Bihira lieutenants assumed); real player Palay allocation. Model limits: eco.py offline-cap production rule drives the casual result; the pop/food model is the Phase 1A model; casualty policy for repeats is a net-value rule [A]; Aral split equal [A]; expedition probabilities use a documented example captain (NavScore 133.3) [A]; mission completion at 60/80/100 points [A]; ≥40% HP clear threshold [A]; one commander class per run; no Perlas/Panawagan/gacha acquisition modeled; deterministic battles; no exploit-proof claim. Open design questions: intended pacing target (not assumed here); intended casual experience; whether expeditions should be the main XP source.

## 12. Final findings and proposed next decision
- **Final findings [M]:** (1) hero level/skill/gear supply supports the Decision 3–7 profiles for normal/optimal players; (2) campaign pace is limited by Palay-fed army growth and KL; (3) casual 1-session/day progress stalls at Stage 2–5 by day 30–49 because of Palay and the offline cap; (4) XP, Husay and gate sensitivities barely change Stage 15–20 timing; (5) Phase 1A's hero-XP shortage is not reproduced after recalculation with documented chests/expeditions/allowance; (6) skill Lv4–5 is Husay-limited.
- **Proposed next decision (proposal, not approved): "Army economy and casual pacing" — troop training/upkeep Palay cost, offline production cap, and the 1-session/day experience.** Reuse `eco8_TEMP.py`/`d8_TEMP.py`; test upkeep and offline-cap sensitivities without changing combat formulas.

Scratchpad scripts (temporary, not game code): `eco8_TEMP.py`, `d8_TEMP.py`, `d8run_TEMP.py`; outputs `d8_out.json`.


## 13. FINAL DECISION RECORD (Decision 8 — FINALIZED, Option A: No Economy Changes)
**Recorded conclusions**
1. Hero XP supply and the XP curve (`40×L^1.5`) are **unchanged**.
2. Husay sources and skill-upgrade costs (5/10/20/40) are **unchanged**.
3. Equipment costs and access rules (including Dakila at Pandayan L8) are **unchanged**.
4. Campaign gates (KL1/3/5/7) are **not adjusted** on the basis of the current simulations alone.
5. **No 30-day progression target** is introduced; the SYS pacing table remains a documented target, not a requirement.
6. **No economy or progression implementation is authorized.**
7. Hero progression is **not claimed to be universally solved**: the finding is limited to the modeled normal and optimal profiles under the stated assumptions; skill Lv4–5 remain Husay-limited, and optimal players are below the Mid/MidLate profiles at KL5/KL7 (L12 vs 13, L16 vs 17).

**Unresolved documentation issue (not changed).** The recommended commander level `min(50,2×stage)` (10/20/30/40 at Stages 5/10/15/20) exceeds the hero-level cap at the chapter gate `5×gateKL` (5/15/25/35). The recommended-level formula and chapter gates are **not modified**. Any correction must be a **separate future decision**.

**Evidence limitations preserved.** Verified against `d8_out.json`: KL days, clear days, milestone and Stage 15/20 snapshots, the sensitivity rows listed in §8 that carry numbers, and the supply tallies (casual supply ≈ 1.7k XP/day). **Unverified (not in `d8_out.json`; do not treat as established):** Palay shortfall counts and the "14 of 15" Palay finding (from an earlier diagnostic only, not independently verified); blocking-log counts; expedition-Aral sensitivity results (KL10 levels 24/23/17/16, Stage 20 range); no-repeat and safe-repeat policy clear days; profile assumptions (session times, mission points, expedition success rates, casual 8–13 h credited production); Pandayan L8 timing; Dakila cost and purchase day; Bihira gear timing; Stage 5/10 hero levels; composition of the combined-supply scenario. The statement that Palay is the binding constraint is therefore a **hypothesis for investigation**, not a verified finding.

**Proposed next investigation (not started, not approved): Army Economy and Casual Player Pacing.** Candidate areas: Palay production versus troop-training demand; Palay upkeep and army maintenance; offline production cap; troop availability and recovery; casual/normal/optimal activity assumptions; whether army shortages are the primary campaign-pacing constraint (to be tested, including verification of the Palay shortfall counts).

**Scope.** Decisions 1–7, GAME_BIBLE, SYSTEMS_SPECIFICATION and UI_UX_BLUEPRINT are untouched. No code, formula, script or asset was created or changed for this finalization.
