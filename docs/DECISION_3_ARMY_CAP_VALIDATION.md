# DECISION 3 — ARMY CAP AND ENEMY SCALING: VALIDATION

Status: **FINAL — C1 APPROVED and documented in SYSTEMS_SPECIFICATION §15/§18 (see §9).** Earlier statuses retained in §8.
Method: deterministic binary-search simulator (scratchpad `d3.py`, analysis only, not game code). Sibat formation, all-Talim army, win = victory with ≥40% army HP. "Needed" = minimum troops. Ratio r = needed ÷ ArmyCap (r≈0.5–0.95 = healthy tension; ≥1 = infeasible; <0.3 = trivial). Scenario inputs (skill levels, equipment rarity/enhance, hero level per profile) are **assumptions**, listed in §1.4.

## 1. Baseline (as documented)

### 1.1 Formulas (SYS §11/§15/§16/§18)
- ArmyCap = `100 + 10×Pamumuno(commander) + 25×SanayanLevel`. (Sanayan level assumed = KL in the sim; the docs gate T2/T3 at Sanayan 4/7.)
- CmdATK = `1 + 0.0015×[(Lakas+Liksi)_cmd + 0.5×Σ lieutenants]`; CmdDEF uses Tatag+Talino.
- Enemy: `N(s)=round(150×1.12^(s−1))` (Stage 1 ×0.5); `S(s)=1+0.06(s−1)` on enemy ATK/DEF/HP; enemy commander attributes `12+2.5(s−1)`; bosses (5/10/15/20) attributes ×1.3, HP ×1.25. Chapter gates KL1/3/5/7.
- Tier ×1 / ×1.6 / ×2.5 (stats); hero level 1–50: `Attr=(Base+Growth×(L−1))×(1+0.10×(★−1))`; hero level cap `min(50,5×KL)`.
- Not defined in docs (not invented; held to zero): enemy lieutenants, enemy skills, boss Active skill, enemy tiers.

### 1.2 Measured contributions (Stage 12, KL10 Dakila, skills+equipment, baseline enemy)
| Lever | Troops needed | Change |
|---|---|---|
| Mand L1/T1 → L50/T1 (hero level) | 776 → 566 | −27% |
| Mand L1/T1 → L1/T3 (troop tier) | 776 → 297 | −62% |
| Pantas L1→L50 (T1) | 795 → 624 | −22% |
| Rarity K→A at L30/T3 | 243 → 219 | −10% |
| Cap: Dakila Pantas L50 vs Mandirigma L50 | 1,570 vs 1,196 (+31%) | via Pamumuno |
Class combat identity moves "needed" only ~5–15%; the cap (Pamumuno ×10) moves ~30%. Hence leadership, not combat, decides viability.

### 1.3 Baseline feasibility (skills+equipment; needed/cap; ✗ = fails)
| Profile (KL, rarity, L, tier) | Stage 10 | Stage 15 | Stage 20 |
|---|---|---|---|
| Mid (5,B,13,T2) Mand | 340/545 | **768/545 ✗** | gated |
| Mid Pts | 371/665 | **826/665 ✗** | gated |
| MidLate (7,B,17,T3) Mand / Pts | 211/639, 227/778 | 468/639, 504/778 | **1007/639 ✗, 1088/778 ✗** |
| LateXP (10,D,23,T3) Mand / Pan / Pts | — | 417/926 | 897/926, **1034/950 ✗**, 979/1138 |
| Late50 (10,D,50,T3) all classes | — | — | 819–947 vs 1,235–1,609 ✓ |
Attributes-only (no skills/equipment): Stage 20 fails for Mand/Pan/Bab even at Late50 (1,065–1,096 vs 960); Pantas/Mandaragat pass only by cap. Stage 15 at Mid and Stages 18–20 at MidLate fail for **every** class. Stages 18–20 are effectively unreachable until L23+, T3 and Dakila gear.

### 1.4 Assumed scenario profiles (not canon)
Early (KL2,K,L7,T1, no gear), Mid (KL5,B,L13,T2,skill2,B+2), MidLate (KL7,B,L17,T3,skill2,B+3), LateXP (KL10,D,L23,T3,skill3,D+4), Late50 (KL10,D,L50,T3,skill3,D+6). Lieutenants: two Mandirigma (K for Early, B otherwise). Early is also assumed to have no skill unlocks beyond L1 Active.

## 2. Options tested
| ID | ArmyCap | Enemy N / S |
|---|---|---|
| Base | 100+10Pam+25KL | 150×1.12^(s−1) / 1+0.06(s−1) |
| A1 | 150+10Pam+60KL | Base |
| A2 | 150+10Pam+90KL | Base |
| B1 | Base | 150×1.10^(s−1) / 1+0.05(s−1) |
| B2 | Base | 150×1.09^(s−1) / 1+0.04(s−1) |
| **C1** | **150+5Pam+50KL** | **150×1.10^(s−1) / 1+0.05(s−1)** |
| C2 | 150+6Pam+40KL | 150×1.10^(s−1) / 1+0.045(s−1) |

### 2.1 Ratio needed/cap (skills+equipment). Stage 1 = 0.16–0.27 in every option (Early needs ~72 troops; tutorial army 80).
| Option | Early s5 | Mid s5 / s10 / s15 | MidLate s15 / s18 / s19 / s20 | LateXP s20 | Late50 s20 |
|---|---|---|---|---|---|
| Base | **1.21–1.25** | .25/.62/**1.41** | .73/**1.03**/**1.18**/**1.58** | .86–1.09 | .66–.75 |
| A1 | .71–.85 | .20/.44/**.93–1.09** | .47–.55/.66–.77/.76–.89/**1.01–1.18** | .64–.77 | .45–.57 |
| A2 | .63–.74 | .17/.37/.79–.92 | .39–.45/.55–.63/.64–.73/.85–.96 | .53–.63 | .39–.48 |
| B1 | .88–1.08 | .24–.30/.45–.55/**.89–1.11** | .47–.57/.61–.75/.69–.85/.90–1.11 | .62–.70 | .36–.48 |
| B2 | .82–1.00 | .22–.28/.38–.48/.72–.89 | .37–.46/.47–.58/.53–.65/.68–.84 | .47–.53 | .27–.36 |
| **C1** | **.85–.93** | **.26–.29/.48–.54/.96–1.08** | **.48–.54/.63–.70/.72–.80/.93–1.04** | **.62–.70** | **.45–.55** |
| C2 | .85–.94 | .26–.30/.47–.54/.92–1.06 | .47–.54/.62–.70/.70–.80/.91–1.03 | .61–.69 | .42–.53 |
(Base row = §1.3 needed ÷ baseline cap; Early s5 needed 321–332 vs cap 266/330.)

### 2.2 Win rate / remaining HP at the cap army (200 runs, ±5% roll; variance is small, so win is ~all-or-nothing)
| Case | Base | B2 | C1 |
|---|---|---|---|
| Mid Mand s15 | 0% | 100%, HP .64 | 100%, HP .44, 8.9 rd |
| Mid Panday s15 | 0% | 100%, .56 | 100%, **.28**, 10 rd |
| MidLate Mand s20 | 0% | 100%, .69 | 100%, .49, 8 rd |
| MidLate Pantas s20 | 0% | 100%, .76 | 100%, .51, 9 rd |
| MidLate Panday s20 | 0% | 100%, .62 | 100%, **.34**, 10 rd |
| LateXP Mand/Pan/Pts s20 | 100% (.45/.25/.60) | 100% (.87/.85/.90) | 100% (.79/.74/.81) |
| Late50 Mand/Pan/Pts s20 | 100% (.76/.70/.83) | 100% (.92/.92/.95) | 100% (.86/.83/.88) |
Casualties ≈ (1 − remaining HP) of the army, split 75% wounded / 25% dead per SYS (not separately simulated). C1 keeps mid/late wins costly (HP .28–.51, 8–10 rounds); B2 makes late stages comfortable (rounds 2–3 at Late50).

### 2.3 Hero vs tier (Stage 12, KL10 Dakila)
| | Base | B2 | C1 |
|---|---|---|---|
| L1→L50 | −27% | −27% | −27% |
| T1→T3 | −62% | −62% | −62% |
Enemy/cap options do not change this ratio (it is battle-formula driven, = open items A4/A5 in REP §4.6; not solved here). Rarity K→A is only −10% (Stage 12, L30 T3), so hero collection is mostly about skills/cap, not raw troop savings.

### 2.4 Minimum requirements for Stages 18/20 at KL10 (Dakila, T3, skills+equip)
- Tier at L50 (needed/cap): Base s20: T1 2194/1196, T2 1337/1196 ✗, T3 822/1196. C1 s20 Mand: T1 1408/1073 ✗, T2 858/1073 ✓, T3 527/1073 ✓. B2 s20: T1 1061/1196 ✓ (too easy).
- Under C1 a Dakila commander at T2 can clear Stage 20 at L50 but T1 cannot — tier still matters. Under B2 even T1 clears it → tier stops mattering late (weakness).
- Minimum hero level: sim search floor was L5 (Dakila skills + T3 passes at every level in B2/C1, so level is not binding at KL10 T3); under Base min L = 21 (Mand) / 18 (Pts). **Hero level is not a gate in C1/B2 for a T3 army; the real gates are tier, cap and KL.**

## 3. Option comparison
**A (cap only).** Strengths: simple; Stage 20 clearable at L23+ for all five classes (A2 0.53–0.63). Weaknesses: needs c. +90 KL coefficient to make MidLate Stage 20 feasible (0.85–0.96), making Mid s5/s10 trivial (0.17–0.37) and Late50 r≈0.4; Stage 15 at Mid still only 0.79–0.92. Pamumuno spread stays +31%. Army-size exploit: bigger cap + all-Talim → more mass-troop dominance, upkeep/Palay balance pressure.
**B (enemy only).** Strengths: all stages achievable; Pamumuno gap stays but matters less. Weaknesses: B1 still fails Panday at Mid s15 (1.11) and MidLate s20 (1.11) and Early s5 (1.08); B2 makes mid/late trivial (Mid s10 0.38–0.48, Late50 s20 0.27–0.36, rounds 2–3) and removes the T1/T2 gate. Cap-driven class gap remains: Pantas/Mandaragat get 20–25% more headroom.
**C (hybrid).** C1 halves Pamumuno's weight (10→5), adds flat 150 and 50/KL, softens enemy slightly. Strengths: Stage 20 ratio 0.93–1.04 at KL7 (tight, not free), 0.62–0.70 LateXP, 0.45–0.55 Late50; Mid s15 0.96–1.08 (needs a bit of progression); Pantas cap advantage over Mandirigma drops from +31% to ~+17% (Late50: 1,279 vs 1,092). Class differences remain meaningful: Mandirigma/Babaylan need ~8–12% fewer troops (Sugod, Gamot), Panday/Mandaragat ~8–12% more, Pantas/Mandaragat +9–17% cap. Weaknesses: Panday at Mid s15 and MidLate s20 still ✗ by 4–8% (needs one more tier/level/equipment step — acceptable, arguably Panday's equipment identity must carry it); Early s5 0.85–0.93 is tight.

## 4. Identity and exploit checks
- Mandirigma: lowest troops needed (Sugod), Babaylan close (Gamot heal). Mandaragat/Pantas: highest cap. Panday: highest needed (Hasik/equipment advantage only appears with Armas at L20+ and high enhancement). Under C1, Panday ends 8–12% costlier than Mandirigma, so Armas/equipment must be stronger than modeled to justify the class — flag as open item (D3-4).
- Leadership stays useful (C1 cap +17% Pantas vs Mand) but does not decide viability: every class passes Stage 20 at LateXP (r 0.61–0.70 at KL10).
- T3 vs hero collection: T3 gives −62% troops, hero level −27%, rarity −10% → troop tier dominates; hero collection value must come from skills/passives/cap (see A4/A5). Not changed by Decision 3.
- Exploits: (1) all-Talim Sibat remains optimal (REP §2, unchanged). (2) Lieutenant stacking: two Mandirigma lieutenants assumed; cap uses only the commander's Pamumuno, so Pantas-as-lieutenant does nothing to cap — good, keep. (3) Cap is KL-based so rushing Sanayan/KL raises cap by 50 per level under C1 (vs 25) — KL gating costs (Dangal/Bakal) are the real brake; no new exploit beyond that. (4) Sweep (Decision 2) farms ★★★; C1 keeps ★★★ (≥60% HP, ≤6 rounds) non-trivial at the cap army for stages ≥15 (HP 0.28–0.51), whereas B2 makes ★★★ easy at late stages (HP .62–.95), which raises sweep eligibility — a point against B2. ★★★ at C1 for late stages needs T3 + a stronger commander (Late50 HP .83–.88, rounds 3–4 ✓).

## 5. Recommendation: **Option C1**
Proposed values (formulas only, doc edits to be made after approval):
- `ArmyCap = 150 + 5×Pamumuno + 50×SanayanLevel` (Sanayan level = KL as today).
- `N(s) = round(150×1.10^(s−1))` (Stage 1 ×0.5); `S(s) = 1+0.05(s−1)`; enemy commander attrs, boss multipliers, chapter gates, enemy mixes unchanged.
- Decision 1 tutorial and Decision 2 allowance/★★★ rules unchanged. Stage 1 needs ~72 troops (Early profile, Sibat) vs the 80-troop tutorial army; C1 doesn't change Stage 1's N (150×0.5 = 75), but Stage 1 is tested with the Early profile, not the exact tutorial army (Hanay, no Sibat): re-verify at doc-edit time.
Rationale: only option with every class feasible at Stage 20 by KL7–10 while ratios stay 0.45–1.04 and tier remains meaningful. Expected progression: Early ≈ 0.85–0.93 at Stage 5 (tight); Mid ≈ 0.26–0.54 at s5/s10, 0.96–1.08 at s15 (needs T2+ and gear); MidLate 0.63–0.80 at s18/s19, 0.93–1.04 at s20; LateXP 0.62–0.70; Late50 0.45–0.55.

## 6. Remaining decisions for approval
1. Approve C1 (or choose C2/A/B variants listed above).
2. Panday identity: accept Panday ~8–12% costlier vs Mandirigma, or raise Armas/Hasik/equipment values (new decision; not invented here).
3. Hero vs tier weight (REP A4/A5) remains open: C1 leaves L1→50 −27% vs T1→3 −62%.
4. Whether Sanayan level should equal KL exactly (docs gate T2/T3 at Sanayan 4/7; the sim set Sanayan=KL).
5. Whether the recommended hero level `min(50,2×stage)` should be changed (A9) — not addressed here.
6. Enemy lieutenants/boss Active skills remain undefined; results assume none and may be optimistic for bosses.

## 7. Limitations
- Simulator assumptions (skills, equipment, profiles, lieutenants, Sibat, all-Talim, ≥40% HP threshold) are approximations; variance is low, so Monte Carlo is nearly deterministic.
- "Required hero level" search floor was L5, so levels below 5 weren't tested.
- Wounded/dead split, Palay upkeep and recovery time were not simulated.
- No claim of exploit-proofing is made.

---

## 8. C1 approval and final validation

**Approved foundation (unchanged):** `ArmyCap = 150 + 5×Pamumuno + 50×SanayanLevel`; enemy count `round(150×1.10^(s−1))` (Stage 1 ×0.5); enemy stat scale `1+0.05(s−1)`. Chapter gates, enemy mixes, boss multipliers unchanged. Decisions 1 and 2 preserved. Same simulator/assumptions as §1.4 (needed = min troops for victory with ≥40% HP; ratio = needed ÷ cap). Files changed: this file only.

### 8.1 Panday Stage 20 (MidLate: KL7, Bihira L17, T3, B+3; cap 682; needed 707, ratio 1.04)
Existing-mechanics levers tested (needed troops, Panday only; lower is better):
| Lever | Needed | vs cap 682 |
|---|---|---|
| Baseline (all-Talim, Sibat) | 707 | 1.04 ✗ |
| Equipment +1 enhance | 705 | 1.02 ✗ (+6 cap) |
| Skill Lv 3 | 701 | 1.03 ✗ |
| Enh +1 and skill Lv 3 | 699 | 1.02 ✗ |
| Dakila equipment (+3) | 697 | 0.97 ✓ (cap 722) — a rarity step, not a "small" fix |
| Pader / Hanay | 766 / 745 | worse |
| **Bantay 40% + Talim 60% (Sibat)** | **678** | **0.99 ✓** |
| **Bantay 50% + Talim 50% (Sibat)** | **672** | **0.985 ✓** |
| Armas unlocked (hero L20 instead of L17), all-Talim / 50% Bantay | 699 / 666 | 1.00 (cap 700) / 0.95 |
**Finding:** Panday's passive *Matibay* (Bantay HP +10%) is unused by the all-Talim optimum, so Panday is the only class whose army composition has a class-specific reason to differ. Using ~50% Bantay is the smallest adjustment with no formula change, no new system and no change to ArmyCap: it uses the existing Matibay skill. At L20 the existing Armas (equipment ×1.10) adds more margin.
Cross-class check (MidLate Stage 20, needed all-Talim → 40% Bantay → 50% Bantay): Mandirigma 645 → 661 → 666 (slightly worse), Mandaragat 715 → 715 → 715 (no change, no Bantay buff), Pantas 697 → 694 → 694, Babaylan 635 → 620 → 616 (small gain, from raw counter-cycle, not a class skill). No other class gains more than ~3% and none crosses a threshold, so no new imbalance.
**Caveats (not hidden):** (a) margin is thin: 0.985 vs 1.00 — a ~1.5% change in any assumption flips it; (b) it is a *composition* fix, so the player must be told (UI hint "Matibay boosts Bantay") — a doc change for later; (c) at Mid, Stage 15 Panday is 1.04 (T2, 581/560) versus 0.95–0.98 for the others: it still needs one more tier/level/equipment step, which is acceptable given Panday's equipment identity; (d) Panday still ends with the highest ratio of the five (0.985 vs 0.93–0.95), consistent with the §3 identity trade-off, but "equipment/crafting" payoff is still modest — flagged as D3-4 for you to decide, not changed.
**Recommendation:** no formula change; accept Matibay-Bantay composition (and Armas at L20) as Panday's route. If you want a larger margin, the next smallest options are (i) Panday equipment +1 enhance cap-free bonus (not recommended; new value) or (ii) lowering the T3/Sanayan gate — neither tested or proposed.

### 8.2 Stage 1 (exact tutorial: 40 Bantay + 40 Talim, Hanay, Karaniwan L1 commander, no lieutenants, no equipment; enemy N=75, S=1.0, mix 40/40/20/0)
C1 does not alter Stage 1 enemy: `N(1)=150×1.10^0×0.5=75` and `S(1)=1+0.05×0=1`, identical to baseline (`1.12^0`, `1+0.06×0`). Simulation, 200 runs each, five commander classes: **win 100% in all, remaining HP 0.47–0.61, 10 rounds, identical under C1 and baseline.** Founders' Salvage (+150 Bakal) and tutorial instant-build rules affect only resources, not battle, and are unchanged. Caveat: the fight goes to the round-10 HP% tiebreak (as before), so Stage 1 is a win but not ★★★ (needs ≥60% HP within 6 rounds), consistent with Decision 2. Guaranteed tutorial victory is **preserved**.

### 8.3 Progression recheck (C1, Panday at 50% Bantay; needed/cap; other classes all-Talim, Sibat)
| Profile | Stage | Ratio range (5 classes) | Verdict |
|---|---|---|---|
| Early | 5 | 0.85–0.93 | Tight, not trivial |
| Mid | 5 / 10 | 0.26 / 0.48–0.52 | Easy-moderate (Stage 5 comfortable by design, Stage 10 about half cap) |
| Mid | 15 | 0.95–1.04 | Challenging; needs T2 plus gear; Panday needs one more step |
| MidLate | 15 / 18 / 19 | 0.48–0.51 / 0.63–0.68 / 0.72–0.77 | Achievable |
| MidLate | 20 | 0.93–0.99 | Achievable but tight (all five ✓) |
| LateXP | 20 | 0.60–0.66 | Comfortable |
| Late50 | 20 | 0.45–0.52 | Comfortable |
Stage 5 and 10 at Mid (0.26 / 0.5) are not hard but do not collapse to trivial: ratios below 0.3 appear only when the player is above the intended tier gate. Stage 15 at its intended KL (Mid, T2) is the tension point; Stages 18–20 become reachable at KL7 T3 by every class (previously impossible).
**Identity:** needed-troop order (Mid/MidLate, Stage 20): Babaylan 635, Mandirigma 645, Panday 672, Pantas 697, Mandaragat 715; cap order: Pantas/Mandaragat 752 > Mandirigma/Babaylan/Panday 682. So Mandirigma/Babaylan = efficient fighters, Pantas/Mandaragat = larger armies at higher per-troop cost, Panday = Bantay/Matibay route, highest ratio. Differences are 3–10% — meaningful but small compared with tier. Leadership no longer decides viability: Pamumuno swing in cap is now ~+10% (Pantas vs Mandirigma at KL7) instead of +31% in the baseline.
**T1 vs T3 (Mandirigma, B L17):** Stage 10 @KL5: T1 439, T2 268, T3 168 (cap 582); Stage 15 @KL7: 882 / 539 / 334 (cap 682); Stage 20 @KL10: 1707 / 1043 / 645 (cap 832). T1 cannot clear Stage 15+ and T2 fails Stage 20 — troop tier is the decisive progression gate.

### 8.4 Preserved unresolved issue (A4/A5, not resolved)
Recorded finding: **troop tier currently has a greater influence on troop requirements than hero level.** At Stage 12 (KL10 Dakila, skills+equipment): hero level L1→L50 cuts needed troops −27% (Mandirigma) / −22% (Pantas) versus −62% for T1→T3; rarity K→A only −10%. This ratio is invariant under C1 and the other options. No change proposed; remains open (REP §4.6 A4/A5) with all other open items.

### 8.5 Remaining trade-offs and approvals
1. Approve Panday Stage 20 via Matibay (~50% Bantay) with no formula change, or choose a different route (rarity step, +1 enhance cap-free bonus).
2. Mid-profile Stage 15 Panday 1.04: accept as the "one more step" gate.
3. D3-4 stays open: Panday class payoff (Armas/Hasik/equipment) remains modest compared with Mandirigma/Babaylan.
4. Sanayan level = KL assumption; the doc edits to BIB/SYS/UI are still pending approval.
5. Open: A4/A5 (tier vs hero weight), A9 (recommended level vs KL gate), enemy lieutenants/boss skills undefined.
Limits: single-seed Monte Carlo is near-deterministic; wounded/dead split and Palay upkeep not simulated; no exploit-proof claim.

---

## 9. Final approval and documentation record

**Approved (final):** `ArmyCap = 150 + 5×Pamumuno + 50×SanayanLevel`; enemy count `round(150×1.10^(s−1))` (Stage 1 ×0.5 = 75); enemy stat scale `1+0.05(s−1)`; chapter gates, mixes, boss multipliers unchanged. Panday Matibay-Bantay route approved as a **viable option, not a mandatory composition**: ~50% Bantay, Matibay, 672 needed vs cap 682 (MidLate Stage 20 ratio 0.985). Decisions 1 and 2 preserved (Stage 1 enemy is identical: N=75, S=1.00).

**Files changed:** `SYSTEMS_SPECIFICATION.md` (§15 ArmyCap formula and example; §18 enemy formulas, regenerated stage table, Panday-route note, worked-example note); this file. `GAME_BIBLE.md` and `UI_UX_BLUEPRINT.md` contain no conflicting ArmyCap or enemy-scaling rules and were not changed.
New SYS stage table: enemy troops 75, 165, 182, 200, 220 (ch.1); 242, 266, 293, 322, 354 (ch.2); ... Stage 15 = 570, Stage 18 = 758 Stage 20 = 917; S = 1.00 → 1.95. (Exact rows are in SYS §18.)

**Preserved findings:**
1. Panday's Stage 20 margin is narrow (~1.5%) and should be monitored in playtests.
2. Mid Stage 15 Panday remains ≈1.04 (581/560) and is unresolved.
3. Troop tier has more influence than hero level (T1→T3 −62% vs L1→L50 −27%, rarity K→A −10%).
4. Pantas's ArmyCap advantage over Mandirigma is ≈10% (752 vs 682 at KL7).
5. Stage 1 is a guaranteed victory (100% in 200 runs, 5 classes) but does not qualify for ★★★.

**Remaining balance issues (separate, unresolved):** A4/A5 tier vs hero weight; D3-4 Panday class payoff (Armas/Hasik/equipment) modest; A9 recommended level vs KL gate; enemy lieutenants and boss Active skill undefined (simulated as none); Sanayan level = KL assumption; Palay upkeep and wounded/dead not simulated; the SYS §16 Stage 3 worked example still uses pre-C1 enemy numbers. No exploit-proof claim is made.
