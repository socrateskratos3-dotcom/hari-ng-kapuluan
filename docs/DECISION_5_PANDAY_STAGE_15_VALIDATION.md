# DECISION 5 — PANDAY STAGE 15 DIFFICULTY & CLASS BALANCE (INVESTIGATION ONLY)

Status: **FINALIZED — OPTION A APPROVED (OPTION B DOCUMENTATION CLARIFICATION).** See §11. No design doc, formula or code was changed. Decisions 1–4 untouched. Legend: **[M]** measured · **[A]** assumption · **[R]** recommendation.

## 1. Executive summary
- **[M] Panday is the hardest class at Stage 15 under the Decision 3 Mid profile, but not by much and not alone.** Needed ÷ cap at Mid (KL5, Bihira L13, T2): Babaylan 0.96, Pantas 0.95, Mandirigma 0.98, Mandaragat 0.98, **Panday 1.08** (all-Talim). Every class sits at 0.95–1.08, so Stage 15 is tight for all; Panday is 10–14% worse.
- **[M] Cause: interaction, not one factor.** Panday's lower combat value (no Liksi in primaries, Hasik only helps in rounds 2–3) → +10–14% troops; ArmyCap gives Panday 560 like Mandirigma (Pamumuno is not primary), versus 620 for Pantas/Mandaragat. Enemy composition (25/25/25/25) and boss modifiers are class-neutral.
- **[M] The 1.08 is specific to a low-development profile.** With Armas active (hero L20) it is 0.99; at the realistic stage-gate profile (Dakila L25, skill 3, Bihira +2, Decision 4 §5) Panday is **0.88** all-Talim, **0.83** with a Bantay-heavy mix. Stage 15 is tight, but beatable through documented progression.
- **[M] Matibay-Bantay is real but small at Stage 15:** −4% (50% Bantay) to −6% (80% Bantay) troops; at Mid D3 it only reaches 1.02, or 0.99 with Panday lieutenants (documented mechanic). It is a viable, not narrow, option from L20 upward and at MidLate+ (0.50 vs 0.54 at Stage 16).
- **[M] Stage 15 is a normal boss cliff, not an anomaly:** every boss (5/10/15/20) is +29–32% troops versus the previous stage for every class; Stage 16 is only +1–2% above Stage 15.
- **[R] Recommend Option A (no change)**, optionally with the documentation-only clarification of Option B (explain Matibay/Bantay and Panday lieutenants in the UI/guide). No formula change.

## 2. Existing approved rules and assumptions
- C1: `ArmyCap = 150 + 5×Pam + 50×KL`; enemy `150×1.10^(s−1)` (Stage 15 = 570 troops), `S = 1+0.05(s−1)` (1.70), boss (5/10/15/20) attributes ×1.3, HP ×1.25; Stage 15 mix 25/25/25/25 (Bantay/Talim/Mamamana/Sagwan); enemy commander attributes 12+2.5(s−1)=47 (×1.3 boss).
- Panday: primary Lakas+Tatag, secondary Liksi/Talino/Pamumuno; skills Hasik (DEF +30%, rounds r, r+1), Matibay (Bantay HP +10%, passive at hero L10; lieutenants at 50%), Armas (equipment ×1.10, hero L20). Pamumuno is secondary, so Panday's cap equals Mandirigma's.
- Decision 3: Panday's Stage 20 route via ~50% Bantay approved as an option; Mid Stage 15 Panday 1.04 recorded as unresolved. Decision 4: tier is an intended gate; formulas unchanged.
- **[A] Profiles (Decision 3 §1.4):** Early (KL2, Karaniwan, L7, T1); **Mid (KL5, Bihira, L13, T2, skill 2, Bihira +2)**; MidLate (KL7, Bihira, L17, T3, skill 2, +3); LateXP (KL10, Dakila, L23, T3); Late50 (L50). Stage 15 unlocks at KL5, so **Early is informational only**. Lieutenants: two Mandirigma (same rarity/level).

## 3. Simulation methodology
Temporary scratchpad scripts (not game code): `d5_TEMP.py`, `d5a_TEMP.py`, `d5b_TEMP.py`, `d5c_TEMP.py`, `d5d_TEMP.py`, reusing `d3.py`. Deterministic: `rand = 1.00` (no RNG) for need/ratio/HP/rounds; Monte Carlo 100 runs with `random.Random(7)` for win %. "Needed" = minimum troops (±3) giving victory with ≥40% army HP. Compositions: all-Talim; Bantay 50/Talim 50; best of a 20%-step grid over Bantay/Talim/Mamamana × formation (Sibat/Hanay/Pader; Sagwan excluded as dominated, REP §2). Cap-army runs use the full ArmyCap. ★★★ = victory, ≥60% HP, ≤6 rounds. Enemy lieutenants/boss Active skill undefined → none. Hero skills and equipment are on unless stated.

## 4. Class comparison tables [M]
**Stage 15, needed (ratio to cap)**
| Profile | Cap (Mand/Pan/Bab : Pts/Mdr) | Mand | Panday (Talim → B50 → best) | Pantas | Mandaragat | Babaylan |
|---|---|---|---|---|---|---|
| Mid D3 | 560 : 620 | 548 (0.98) | 604 (1.08) → 581 (1.04) → 573 (1.02) | 591 (0.95) | 606 (0.98) | 539 (0.96) |
| MidLate | 682 : 752 | 334 (0.49) | 365 (0.54) → 346 (0.51) → 338 (0.50) | 361 (0.48) | 371 (0.49) | 328 (0.48) |
| LateXP | 938–950 : 1044 | 297 (0.32) | 344 (0.36) → 324 (0.34) → 315 (0.33) | 324 (0.31) | 340 (0.33) | 303 (0.32) |
| Late50 | 1092–1106 : 1279 | 272 (0.25) | 313 (0.28) → 299 (0.27) → 293 (0.26) | 299 (0.23) | 311 (0.24) | 280 (0.26) |
| Early (gated, info) | 308–340 | 3.46 | 3.58 | 3.18 | 3.25 | 3.26 |
Best compositions: Mandirigma/Pantas/Mandaragat = all-Talim; **Babaylan 60% Bantay/40% Talim (−1.5%)**; Panday 80% Bantay/20% Talim (−5% at Mid). Sibat is best for every class.

**Full-cap army at Stage 15, Mid D3 profile** (deterministic; MC100 seed 7)
| Class (composition) | Cap | Result | HP | Rounds | ★★★ |
|---|---|---|---|---|---|
| Mandirigma (Talim) | 560 | Win (100%) | 0.44 | 9 | no |
| Pantas (Talim) | 620 | Win (100%) | 0.48 | 10 | no |
| Mandaragat (Talim) | 620 | Win (100%) | 0.44 | 10 | no |
| Babaylan (60/40 Bantay/Talim) | 560 | Win (100%) | 0.47 | 10 | no |
| Panday (Talim) | 560 | Win (100%), HP 0.28 | 0.28 | 10 | no |
| Panday (80% Bantay, Mand lts) | 560 | **Loss deterministic; MC win 13%** | 0.38 | 10 | no |
Win rates are all-or-nothing (variance is small). No class reaches ★★★ at Stage 15 at the Mid D3 profile.

## 5. Panday-specific analysis
**Sensitivity, Stage 15 Mid (needed ÷ cap), Panday vs Mandirigma [M]**
| Variation | Panday | Mandirigma |
|---|---|---|
| Mid D3 baseline | 1.08 | 0.98 |
| No skills / no equipment | 1.15 / 1.10 | 1.14 / 1.00 |
| Skill 3 | 1.07 | 0.96 |
| Equipment +2 enhancement | 1.05 | 0.95 |
| Hero L20 (Armas active) | **0.99** | 0.88 |
| Hero L25 (KL5 level cap) | 0.94 | 0.84 |
| Dakila hero L25, skill 3, +2 (D4 profile) | **0.88** | 0.76 |
| Karaniwan hero L13 | 1.14 | 1.05 |
**Dependence on assumptions:** the 1.08 depends on hero level (13 vs gate L25), rarity and equipment; Panday benefits more from Armas (L20) and equipment than Mandirigma does from skills (equipment is Panday's identity). The Panday gap to Mandirigma is stable at ~0.10 ratio points (~11–13%).
**Matibay-Bantay variations (Mid D3, Panday):** Talim 1.08 · B50/T50 1.04 · B80/T20 1.02 · B100 1.06 · B40/T40/M20 1.11 · Pader 1.10 · Hanay 1.08 · B50 with two Panday lieutenants 1.03 · **B80/T20 with Panday lieutenants 0.99** · Talim with Panday lieutenants 1.14. At hero L20: Talim 0.99, B50 0.96, B80 0.95, B80 + Panday lts 0.91 (cap-army win, HP 0.46, 10 rounds). At the D4 profile: 0.88 / 0.85 / 0.83 / 0.79 (cap-army win HP 0.57).
Hasik/Armas contribution: Hasik adds DEF but DEF has a flat factor of 0.88–0.95, so it is small; Armas (+10% equipment) is the main Panday identity lever and unlocks only at hero L20.

## 6. Stage 14–16 comparison [M]
| Stage (profile) | Mand | Panday | Pantas | Mandaragat | Babaylan |
|---|---|---|---|---|---|
| 14 (Mid) | 0.75 | 0.83 | 0.74 | 0.75 | 0.75 |
| 15 (Mid) | 0.98 | 1.08 | 0.95 | 0.98 | 0.96 |
| 15 (MidLate) | 0.49 | 0.54 | 0.48 | 0.49 | 0.48 |
| 16 (MidLate) | 0.50 | 0.54 | 0.49 | 0.50 | 0.49 |
Step in troops needed (Dakila L30 T3 reference, all-Talim): Stage 14→15 ×1.29–1.30 for both Mandirigma and Panday; 15→16 ×1.01–1.02; the same ×1.29–1.32 jump occurs at Stages 5, 10 and 20. Stage 15 is therefore a **standard boss spike**; the "cliff" (0.75 → 0.98 for Mandirigma) is class-neutral and is followed by a plateau at Stage 16 only because KL7/T3 become available (Stage 16 MidLate ≈ Stage 15 MidLate).

## 7. Strategic alternatives (documented mechanics only)
Matibay-Bantay (−4 to −6%), Panday lieutenants (extra −3 to −4% for Bantay routes), Armas at L20 (−8% vs L13), equipment enhancement (+2 → −3%), Pader/Hanay (worse), T3 troops (n/a at KL5). Combined realistic route at Mid D3: B80/T20 + Panday lieutenants = 0.99, i.e. within 1% of passing — **viable but not comfortable** at that low-development profile. Bantay-focused play is a genuine route at L20+ (0.95–0.91), and at MidLate+ yields −6% (0.50 vs 0.54). It is narrow only at the lowest profile, where it fails at the cap army (MC win 13%).

## 8. Options
**A — No change.** Benefits: preserves Decisions 1–4; Panday's higher requirement is class identity (equipment-driven, develops with hero level). Risks: at the lowest Mid profile a Panday can be blocked at the Stage 15 boss while others pass narrowly; Matibay may feel weak. Other classes: none. Stages 14–16: unchanged. Decisions: no effect.
**B — Strategic clarification (no formula change).** Surface in UI/guide that Matibay boosts Bantay and Panday lieutenants stack it; offer a suggested composition. Benefits: lets players find the 0.99 → 0.91 route; zero balance risk. Risks: limited effect; adds UI/doc work. Other classes: Babaylan also gains from a Bantay hint (60/40, −1.5%). Stages 14–16: none. Decisions: documentation only (UI/SYS notes), no conflict.
**C — Narrow Panday adjustment** (e.g. Matibay Bantay HP +10% → +15%/+20%; not implemented, what-if tested). [M] Mid s15 B80/T20: 1.02 → 0.99 (+15%) → 0.97 (+20%); B50 1.04 → 1.02 → 1.00; all-Talim unchanged 1.08. MidLate s20 B80: 0.96 → 0.93 → 0.91; Late50 0.51 → 0.47. Benefits: closes the gap only for Bantay-heavy Panday; Risks: changes a skill-value table (SYS §11), makes Bantay-Panday stronger than other classes' routes at Stage 20, does not help an all-Talim Panday. Other classes: none directly; widens Panday-vs-others identity. Stages 14–16: Panday only. Decisions: would modify a class-skill value (touches Decisions 3/4 only indirectly; needs re-validation).
**D — Stage adjustment** (review Stage 15 composition/boss modifier). Benefits: would help every class equally. Risks: reopens Decision 3 and breaks the uniform boss pattern (+29–32% at 5/10/15/20); no class-specific problem exists. Other classes: all change. Stages 14–16: yes. Decisions: reopens Decision 3 — **not recommended**.

## 9. Recommendation [R]
**Option A (no change)**, with **Option B** as a documentation-only follow-up if approved. Reasons: (1) the 1.08 appears only at the lowest Mid profile (L13, Bihira, +2); with documented progression (L20 → 0.99, L25 Dakila → 0.88) Panday passes without exploits; (2) Panday is consistently ~10–13% costlier than Mandirigma, matching the Decision 3 identity trade-off (equipment/crafting payoff is level-gated at L20); (3) Stage 15's spike is the same as every boss, so a stage change (D) would be a wide, unneeded intervention; (4) Option C is the only change that helps Panday specifically but it only reaches 0.97–0.99 at Mid D3 and favors Bantay routes. If playtests show Panday stalled at Stage 15, C (Matibay +15%) is the smallest candidate.

## 10. Limitations and unresolved questions
- Mid D3 profile (L13) is low for Stage 15's gate level cap (L25); real players may arrive at L20–25 — **[A]** XP supply was not simulated.
- Enemy lieutenants/boss Active skill undefined (none simulated); wounded/dead, Palay upkeep, Sagwan, equipment slot sets, rarity of lieutenants not varied; deterministic runs hide variance (MC shows win rates are binary).
- Lieutenant choice (two Mandirigma) is a Decision 3 assumption; Panday lieutenants are tested only for Bantay routes.
- Open: should Matibay/lieutenant synergy be taught in UI (B)? Is Panday's level-gated Armas (L20) acceptable as the Stage 15 unlock? Does Panday need a Stage 15–specific safety net (e.g., recommended-level hint)? No exploit-proof claim is made.

---

## 11. Final decision record — FINALIZED, OPTION A APPROVED (OPTION B DOCUMENTATION CLARIFICATION)

**Approved:** Option A (no change) plus Option B (documentation-only clarification).
1. Panday's existing class attributes and combat formulas are preserved.
2. Matibay's existing +10% Bantay HP bonus is preserved.
3. Stage 15 enemy composition (25/25/25/25), boss modifiers (attributes ×1.3, HP ×1.25) and difficulty are preserved.
4. Panday's early Mid-profile difficulty at Stage 15 (needed ÷ ArmyCap 1.08 at Bihira L13) is an **intentional class-specific challenge** that improves through existing hero progression (0.99 with Armas at hero L20; 0.88 for a Dakila hero at L25).
5. **Matibay-Bantay is documented as an alternative strategic route.** Measured gain is 4–6% fewer troops at Stage 15 (0.99 at best, with Panday lieutenants and 80% Bantay). **It is not a reliable solution at the lowest Mid profile**: an 80% Bantay full-cap army at that profile loses deterministically and wins only 13% of 100 Monte Carlo runs (seed 7). It is reliable from hero L20 upward (0.95–0.91).
6. **Option C** (e.g., Matibay +10% → +15%/+20%) is retained as a **possible future balancing lever, conditional on actual playtesting evidence**. Not approved.
7. **Option D is rejected:** it would reopen Decision 3 and disrupt the uniform boss-stage pattern (+29–32% troops at Stages 5, 10, 15, 20).

**Option B clarification scope (documentation only; not yet written into any design document).** Describe to players that: Matibay boosts Bantay HP; Panday lieutenants stack Matibay at 50% (tested: Bantay-route 1.04 → 1.03; 80% Bantay + Panday lieutenants 0.99); Armas unlocks at hero L20; Stage 15 is a boss stage with a +29–32% step like every boss. Any addition to `SYSTEMS_SPECIFICATION.md`, `UI_UX_BLUEPRINT.md` or the guide requires a separate instruction.

**Preserved findings (not resolved by this decision):** Panday remains ~10–13% costlier than Mandirigma; Panday Stage 20 margin narrow (Decision 3); equipment/Armas payoff is level-gated; XP supply, enemy lieutenants/boss skills and wounded/dead effects are not simulated.

**Files changed for finalization:** this file only. `GAME_BIBLE.md`, `SYSTEMS_SPECIFICATION.md`, `UI_UX_BLUEPRINT.md`, formulas and game code were not modified. Decisions 1–5 remain intact.
