# DECISION 4 — TROOP TIER VS HERO PROGRESSION (INVESTIGATION ONLY)

Status: **FINALIZED — OPTION A APPROVED (no change).** See §12. No design doc, formula or code was changed. Decisions 1–3 (incl. C1 and the Panday Matibay route) are untouched. Legend: **[M]** measured by simulation · **[A]** assumption · **[R]** recommendation.

## 1. Executive summary
- **[M] The preliminary figures are confirmed.** T1→T3 cuts required troops by **62%** (every stage, every class). Hero level 1→50 cuts them by **27% (Mandirigma)**, 18–23% for the other four classes.
- **[M] Skills (Lv1→5) give 3–10%; equipment (none → Dakila +10) gives 5–6%.** Order of impact: tier ≫ hero level > skills > equipment. Tier is ~2.3× the level effect (Mandirigma) to ~3× (Babaylan).
- **[M] The effects are independent (multiplicative).** The tier effect is −62% at any hero level; the level effect is −27% at any tier. Hero progression is never made *insignificant*, but tier is the dominant lever.
- **[M] Tier is a hard gate in the campaign.** With the Decision 3 cap, T1 fails from Stage 15 (ratio 1.16–1.24) and T2 fails at Stage 20 (1.07–1.15); T3 passes with 0.71 at KL7 (Mandirigma). Boss stages make the gap abrupt (§6).
- **[R] Recommend Option A (no change) now.** Tier dominance is largely structural (×2.5 to ATK *and* HP) and is gated by KL, Sanayan level and cost. A tier-multiplier cut (Option B) breaks the approved Decision 3 balance (MidLate Stage 20 → 1.18–1.33). If hero levelling feels weak in playtests, the least disruptive lever is a player-side commander-modifier coefficient increase (Option C), with caveats in §8.

## 2. Baseline assumptions
Canon read (targeted): SYS §15 ArmyCap, §16 battle/skills, §10–12 hero/equipment, §18 enemy scaling; DECISION_3 report.
- Tier multiplier T1 ×1 / T2 ×1.6 / T3 ×2.5 on troop ATK/DEF/HP (SYS). Troop cost ×1/2/3.5. T2 needs Sanayan L4 + KL4, T3 Sanayan L7 + KL7.
- Hero: `Attr=(Base+Growth×(L−1))×(1+0.10×(★−1))`; skills Lv1–5 `×(1+0.15×(Lv−1))`, passive at hero L10, command at L20; equipment 4 slots, `×(1+0.12×Enh)`, Enh 0–10; level cap `min(50,5×KL)`.
- Commander effect on the army is only `CmdATK = 1+0.0015×[(Lakas+Liksi)+0.5×Σlieutenants]` and CmdDEF (SYS §16). [M] Commander L1 → L50 (Dakila Mandirigma): CmdATK **1.108 → 1.534** (+38%); CmdDEF 1.066 → 1.331. Heroes never add HP to troops (except Matibay/Bihasa class skills).
- ArmyCap (C1): `150 + 5×Pam + 50×KL`; enemy N `150×1.10^(s−1)`, S `1+0.05(s−1)`.
- **[A] Scenario baseline** for single-variable sweeps: Dakila commander, L30, tier T2, skill Lv3, Dakila equipment +4, KL10 (no gating), two Bihira Mandirigma lieutenants at the same level, Sibat, all-Talim, skills active, equipment applied, win = victory with ≥40% army HP. Class skills and the equipment model are those of the Decision 3 engine (`equip()` adds the main stat to Lakas/Tatag/Pamumuno/Talino and the minor to Liksi ×4 slots). Enemy lieutenants/boss Active skill undefined, simulated as none.

## 3. Methodology
Scratchpad scripts (temporary, **not game code, not in the project**): `d4_TEMP.py`, `d4b_TEMP.py`, `d4c_TEMP.py`, `d4d_TEMP.py` in the session scratchpad, reusing `d3.py`. Binary search for the minimum troop count (±3–5) that wins with ≥40% HP; battles run deterministically (variance previously shown to be small, Decision 3 §2.2). One variable changed at a time; Stages 5/10/15/20; classes Mandirigma and Pantas for all sweeps, all five classes for the tier/level extremes. Realistic (gated) runs use stage KL (1/3/5/7), level `min(50,5×KL)`, Dakila hero, skill 3, Bihira equipment +2, army at the full ArmyCap.

## 4. Comparison tables (troops required, **[M]**)

**A — Tier (others at baseline)**
| Class/Stage | T1 | T2 | T3 | T1→T3 |
|---|---|---|---|---|
| Mand s5 | 207 | 130 | 79 | −62% |
| Mand s10 | 383 | 235 | 145 | −62% |
| Mand s15 | 772 | 472 | 290 | −62% |
| Mand s20 | 1494 | 909 | 562 | −62% |
| Pantas s20 | 1633 | 995 | 616 | −62% |

**B — Hero level (T2)**
| Class/Stage | L1 | L10 | L20 | L30 | L40 | L50 | L1→50 |
|---|---|---|---|---|---|---|---|
| Mand s5 | 165 | 141 | 134 | 130 | 126 | 122 | −26% |
| Mand s10 | 305 | 259 | 243 | 235 | 227 | 223 | −27% |
| Mand s15 | 612 | 523 | 488 | 472 | 456 | 445 | −27% |
| Mand s20 | 1185 | 1010 | 940 | 909 | 882 | 858 | −28% |
| Pantas s20 | 1208 | 1107 | 1026 | 995 | 967 | 944 | −22% |
Most of the level gain occurs by L20 (about −21% of the −27%); L30→50 adds only ~6 points.

**C — Skill level (L30, T2):** Mand s20 955 → 932 → 909 → 889 → 870 (Lv1→5, **−9%**); Pantas s20 1034 → 959 (−7%); Panday −3%.
**D — Equipment (L30, T2):** Mand s20 none 944 · K+0 936 · B+3 924 · D+0 920 · D+4 909 · D+10 893 (**−5%**); Pantas −6%.

**Relative impact summary (full range of each variable, Stage 10–20)**
| Variable | Mand | Pantas | Panday | Mandaragat | Babaylan |
|---|---|---|---|---|---|
| Tier T1→T3 | −62% | −62% | −62% | −62% | −63% |
| Hero level 1→50 | −27/−28% | −22% | −19/−20% | −22/−23% | −18% |
| Skill Lv1→5 | −9/−10% | −7% | −3% | not run | not run |
| Equipment none→D+10 | −5% | −6% | not run | not run | not run |
Full-range combination (Mand s10): floor (T1, L1, Sk1, no gear) 527 → **only tier to T3: 203 (−61%)**; **only hero path (L50, Sk5, D+10 gear): 344 (−35%)**; everything maxed: 130 (−75%).

**Interaction [M]:** Mand s10: T1 L1/L50 = 500/363 (−27%); T2 305/223 (−27%); T3 192/137 (−29%). L1: T1/T3 = 500/192 (−62%); L50: 363/137 (−62%). Effects multiply; no variable cancels another.

## 5. Gated progression (army at full ArmyCap, stage-gate KL, **[A]** profile in §3). R = needed ÷ cap
| Stage (KL, L) | T1 R | T2 R | T3 R | Outcome at the cap army (Mandirigma) |
|---|---|---|---|---|
| 5 (KL1, L5) | 0.80 | locked | locked | T1 win HP 0.66, 7 rounds, no ★★★ |
| 10 (KL3, L15) | 0.86 | locked | locked | T1 win HP 0.58, 6 rounds, no ★★★ |
| 14 (KL5, L25) | 0.96 | 0.58 | locked | |
| 15 (KL5, L25) | **1.24 ✗** | 0.76 | locked | T1 LOSS; T2 win HP 0.68, 5 rounds, ★★★ |
| 19 (KL7, L35) | 1.46 ✗ | 0.89 | 0.55 | |
| 20 (KL7, L35) | 1.89 ✗ | **1.15 ✗** | 0.71 | T2 LOSS; T3 win HP 0.73, 5 rounds, ★★★ |
Pantas: T1 s15 1.16 ✗, T2 s20 1.07 (win but HP 0.27, 10 rounds, no ★★★); Panday s20 T3 0.82 with HP 0.64 and 7 rounds (win, no ★★★ at the cap army). ArmyCap limits the result for T1 from Stage 15 and for T2 at Stage 20; it does **not** limit T3 anywhere in the table.

## 6. Findings by progression variable
- **Tier [M]:** structurally ≈ −(1 − 1/m): T3 = ×2.5 to both ATK and HP, so each troop is worth ~2.5×; the cap is a headcount, not a power limit, so T3 multiplies the army's effective strength by ~2.6× at a cost of 3.5× per troop (an equal-strength T3 army costs ~1.3× the resources and 38% of the upkeep headcount [A: upkeep per troop is flat in SYS]).
- **Hero level [M]:** worth ≈ one half of a tier step (T1→T2 is −39%, L1→50 is −27%). It acts only through CmdATK/CmdDEF and passives; CmdDEF is nearly irrelevant (DEF factor 0.88–0.95). XP supply (REP §1.5 assumption: ~4k XP/day) and the `5×KL` level cap further delay level gains **[A, not re-simulated]**; **realistic stage-gate levels are below L50** (e.g., L25 at Stage 15), so the "hero feel" is weaker than the L1→50 span suggests.
- **Skills [M]:** 3–10%, strongest for Mandirigma (Sugod), weakest for Panday (Hasik, rounds 2–3 DEF).
- **Equipment [M]:** 5–6% across the whole documented progression; the smallest lever.

## 7. Class-specific findings **[M]**
Tier effect is class-neutral (−62/63%). The hero-level effect is **class-skewed**: Mandirigma −27%, Mandaragat/Pantas −22/23%, Panday −19%, Babaylan −18%. Reason: the army-wide commander modifier counts only Lakas+Liksi for attack; Mandirigma has both as primary attributes, Babaylan neither (Talino/Tatag feed CmdDEF). Support/leadership classes therefore get less combat value from levelling and rely on cap (Pantas/Mandaragat) or skills; Babaylan's levelling is the least rewarding in raw troop savings. Panday's gain from skills is only −3%.

## 8. Balance risks (answers)
1. **T3 excessive vs T1?** [M] −62% troops; at KL7 Stage 20 T3 R 0.71 vs T1 1.89. Large, but it is a gated and 3.5×-cost upgrade; the size is the problem only in relation to the other levers.
2. **Hero levelling weak?** [M] Comparatively yes: the L1→50 span is less than one T1→T2 step, and Babaylan/Panday gain only 18–19%. [A] Whether it "feels" weak depends on XP supply and level cap, which this study did not simulate.
3. **Tier dominates?** [M] Yes: tier 62% vs level 27%, skills 9%, equipment 5%.
4. **Abrupt gaps?** [M] Yes, at boss stages and gate transitions: T1 ratio goes 0.96 (Stage 14) → 1.24 (Stage 15); T2 0.89 (Stage 19) → 1.15 (Stage 20). T1 is only viable through Stage 14–16, T2 through Stage 19.
5. **ArmyCap effect?** [M] It **amplifies** tier dominance: a fixed headcount turns a ×2.5 per-troop multiplier into a hard viability gate, while hero progression only shifts the troop count by 18–27%. The C1 cap does not itself favour a tier (it is the same for all tiers).
6. **All classes affected similarly?** Tier yes; hero level no (§7).
7. **Smallest adjustment [R/M]:** see Option C; changing tier multipliers is the larger disruption.
Not a flaw by itself: tier is intended as the main chapter-gating progression (REP/SYS), so unequal weights are acceptable; the concern is mainly Babaylan/Panday level value and boss-stage cliffs.

## 9. Options
- **A — No change.** Keeps Decisions 1–3 intact and the validated Panday route. Risks: hero levelling remains secondary; boss cliffs remain.
- **B — Reduce tier multipliers** (tested: T2 1.5, T3 2.0; also T3 2.2). [M] Tier effect only falls to −52% (−56%); MidLate Stage 20 ratio rises to 1.18–1.33 (T3 2.0) and 1.07–1.20 (T3 2.2), Mid Stage 15 to 1.02–1.16; Decision 3 formulas would have to be reopened (cap or enemy). Rejected as disruptive.
- **C — Raise the commander-modifier coefficient** (tested player-side 0.0015 → 0.0030 and 0.0045). [M] ×2: level effect Mand −34%, Pantas −29%, Panday −27%; tier −62/63% (unchanged); MidLate Stage 20 R 0.84–0.94 (all five pass, Panday 0.94 even with the all-Talim army), Mid Stage 15 0.88–0.98, Late50 Stage 20 0.38–0.45; ×3: level −38/−33/−32%, MidLate Stage 20 0.77–0.85, Late50 0.33–0.39 (too easy). Benefits Panday/Pantas, not just Mandirigma. **Caveats:** (i) enemy commanders share the formula — doubling it would also strengthen enemies (not tested; Stage 20 enemy CmdATK would rise from ~1.23 to ~1.46), so a player-only coefficient needs a design decision; (ii) changes SYS §16 and the Stage 1 tutorial margin (not re-tested); (iii) Decision 3 values would shift toward the easy side and need re-validation.

## 10. Recommendation **[R]**
**Option A (no change) for now.** Reasons: tier dominance is by design a progression gate; both fixes carry risks to approved Decisions 3 (and 1 for C); and the hero-level weakness is a function of XP supply and level caps that remain unquantified. If review confirms hero levelling should matter more, take **Option C ×2 (player-side)** as the first, smallest lever — it improves all non-Mandirigma classes and leaves tier effects intact — and re-run Decision 3 and Stage 1 checks. Do not take B.

## 11. Unresolved questions
1. Is a ~2.3:1 tier-to-level ratio acceptable as a design intent?
2. Should boss-stage cliffs (Stage 15, 20) be smoothed with an explicit "one tier step" design, or accepted?
3. Should the commander modifier apply to enemy commanders identically (coefficient-change coupling)?
4. How fast can heroes actually level (XP supply, `5×KL` cap) versus Sanayan/tier timing — not simulated.
5. Is Babaylan/Panday level value intended to be lower (support/crafting roles), or should their skills/passives compensate?
6. Upkeep, cost-per-power and wounded/dead effects of T3 vs T1 not simulated; no exploit-proof claim.

---

## 12. Final decision record — FINALIZED, OPTION A APPROVED

**Approved: Option A, no change.**
1. Troop-tier multipliers preserved (T1 ×1 / T2 ×1.6 / T3 ×2.5; costs ×1 / 2 / 3.5).
2. Hero-level, attribute and commander-modifier formulas preserved (`CmdATK/CmdDEF` coefficient 0.0015 unchanged).
3. Decision 3 C1 preserved: `ArmyCap = 150 + 5×Pamumuno + 50×SanayanLevel`; enemy count `150×1.10^(s−1)`; stat scale `1+0.05(s−1)`.
4. **Design intent recorded:** troop tier is intentionally a major progression gate, while hero progression provides a separate multiplicative advantage (measured: tier −62% and hero level −27% troops required, independent and multiplicative; §4).
5. **Option B — REJECTED.** Lowering the tier multipliers compromises late-game Stage 20 balance (MidLate Stage 20 ratio rises to 1.18–1.33 with T3 ×2.0, 1.07–1.20 with T3 ×2.2) and would reopen Decision 3.
6. **Option C — NOT APPROVED; retained as a possible future balancing lever.** Its effects are not sufficiently validated: enemy-commander coupling, Stage 1 tutorial margin and re-validation of Decision 3 were not tested (§9).

**Preserved findings (not resolved by this decision):** hero levelling is class-skewed (Mandirigma −27%, Babaylan −18%); boss-stage cliffs at Stages 15 and 20; XP supply and the `5×KL` level cap not simulated; the unresolved questions in §11 remain open for future review.

**Files changed for finalization:** this file only. `GAME_BIBLE.md`, `SYSTEMS_SPECIFICATION.md`, `UI_UX_BLUEPRINT.md` and game code were not modified. Decisions 1–3 are intact.
