# DECISION 6 — HERO SKILL & EQUIPMENT PROGRESSION (INVESTIGATION ONLY)

Status: **FINALIZED — OPTION A APPROVED (NO CHANGE).** See §15–16. No design doc, formula or code changed. Decisions 1–5 untouched. Legend: **[M]** measured · **[A]** assumption · **[R]** recommendation.

## 1. Executive summary
- **[M] Skills are the second-strongest progression lever after tier, but very uneven by class.** Full skill progression (none → Lv3, all unlocked skills) cuts required troops at LateXP Stage 20 by: **Mandirigma −20%, Babaylan −19%, Pantas −14%, Mandaragat −10%, Panday −8%** (Lv5: −23/−23/−17/−12/−10%).
- **[M] Equipment's direct combat value is small (−1% to −6% troops), but its ArmyCap value is large.** The Kasuotan slot adds Pamumuno (main stat), so a full Dakila +10 set raises cap by **+176 troops (+21% to +57% depending on profile)**; D+10 turns Mid Stage 15 ratios from 1.10–1.23 to 0.77–0.86.
- **[M] Both are effectively mandatory at Mid/MidLate Stages 15/20.** With neither, every class fails (ratio 1.14–1.33); skills alone or gear alone still fail (1.01–1.23); only both passes (0.93–0.98; Panday 1.04–1.08). At LateXP neither is required to win (0.82–0.93 with neither) but both are required for ★★★.
- **[M] Effects combine ~multiplicatively** (troop-cut prediction error ≤0.5 points; additive is almost identical at these sizes).
- **[M] Two class-skill gaps:** (1) own passives of Mandaragat (Bihasa, Sagwan HP), Pantas (Mapanuri, Mamamana ATK) and Panday (Matibay, Bantay HP) are **inert in the optimal all-Talim army** — their passive benefit (≈ −6%) comes entirely from the assumed Mandirigma lieutenants' Tapang; (2) Babaylan benefits most from the Active (Gamot −14%).
- **[M/A] Economy:** Skill Lv1→3 costs 15 Husay per skill and gives ~65–75% of Lv5's benefit; Lv3→5 costs 60 per skill for ~3 points (low efficiency). Gear: K/B sets are efficient for cap; Dakila +10 costs ≈95,200 VU for the last ~3 points of troops and +96 cap.
- **[R]** Recommend **Option A (no change)** plus a small, optional **Option B/D follow-up (non-inert passives for Mandaragat/Pantas/Panday) to be playtested**, and Option E only if Husay supply data confirms scarcity. Nothing is "broken"; no combination is overpowered.

## 2. Existing approved rules (SYS §11/§12, Decisions 3–5)
- Skills: Active (L1; rounds 2 and 6; commander only), Passive (hero L10; lieutenants 50%), Command (hero L20; commander only). `Effect = Base × RarityScale × (1+0.15×(Lv−1))`; Lv5 = ×1.6; costs Husay →2:5, →3:10, →4:20, →5:40 (75 per skill to Lv5). Class table: Sugod/Tapang/Pangunguna; Daluyong/Bihasa/Hangin; Gamot/Panalangin/Pagpapala; Hasik/Matibay/Armas; Tuso/Mapanuri/Estratehiya.
- Equipment: 4 slots — Sandata (Lakas), Panangga (Tatag), Kasuotan (Pamumuno), Alahas (Talino); one minor stat each. Karaniwan +6/+2, Bihira +10/+4, Dakila +16/+7; `Stat×(1+0.12×Enh)`, Enh 0–10. Craft: K Pandayan L1 (40 Bakal, 30 Kahoy); B L4 (150 Bakal, 80 Kahoy, 120 Ginto); D L8 (500 Bakal, 250 Kahoy, 600 Ginto). Enhance Lv→Lv+1: Bakal `15×(Lv+1)×R`, Ginto `10×(Lv+1)×R`, R = 1/2/4. Drops ≈30% K, 8% B, boss-only D.
- C1: `ArmyCap = 150+5×Pam+50×KL`; enemy `150×1.10^(s−1)`, `S=1+0.05(s−1)`. Decision 4: tier is an intended gate. Decision 5: Panday Stage 15 difficulty accepted; Matibay unchanged.

## 3. Baseline assumptions [A]
Profiles (Decision 3): Early (KL2, Karaniwan L7, T1, skill Lv1, no gear), Mid (KL5, Bihira L13, T2, skill 2, B+2), MidLate (KL7, Bihira L17, T3, skill 2, B+3), LateXP (KL10, Dakila L23, T3, skill 3, D+4), Late50 (L50, skill 3, D+6). Skills unlock by hero level (passive L10, command L20): Early has only the Active; Mid/MidLate lack the Command; LateXP/Late50 have all three. All four equipment slots use the same rarity/enhancement; minor stats placed on Liksi (counts for CmdATK); main stats add to Lakas/Tatag/Pamumuno/Talino (Panday Armas ×1.10 at L≥20). Two Mandirigma lieutenants; all-Talim, Sibat, win = victory with ≥40% HP. Common = Karaniwan. Pagpapala (wounded share) and Palay upkeep are not simulated.

## 4. Methodology
Temporary scratchpad scripts (not game code): `d6_TEMP.py`, `d6a_TEMP.py`, `d6b_TEMP.py`, `d6c_TEMP.py`, `d6d_TEMP.py`, reusing `d3.py`. Deterministic (roll fixed at 1.00; no RNG), same enemy (including enemy commander modifiers) in each comparison; only the tested variable changes. Skill toggles zero Active/Passive/Command components individually. "Need" = minimum troops (±2); cap = C1 formula with Pamumuno from the equipped hero. ★★★ = victory, ≥60% HP, ≤6 rounds. Class-optimized composition: grid over Bantay/Talim/Mamamana/Sagwan (step 25%), Sibat.

## 5. Skill comparison [M] (needed troops, % vs no skill; profile gear; all-Talim)
| Profile, Stage | Class | None | Lv1 | Lv3 | Lv5 | Lv3 ratio (need÷cap) |
|---|---|---|---|---|---|---|
| Early s5 | Mand / Pan / Pts / Mdr / Bab | 296/298/298/298/298 | −3/−1/−2/0/−10% | −4/−1/−3/−1/−13% | −5/−1/−5/−1/−15% | .92/.96/.85/.87/.84 |
| Mid s10 | Mand | 318 | −13% | −16% | −19% | .48 |
| Mid s15 | Mand / Pan / Pts / Mdr / Bab | 639/644/647/644/647 | −13/−6/−8/−5/−15% | −16/−7/−10/−7/−18% | −19/−9/−12/−8/−22% | .96/**1.07**/.94/.97/.94 |
| MidLate s20 | Mand / Pan / Pts / Mdr / Bab | 754/759/764/761/764 | −13/−6/−8/−5/−15% | −16/−8/−10/−7/−19% | −19/−9/−12/−8/−22% | .93/**1.03**/.92/.94/.91 |
| LateXP s20 | Mand / Pan / Pts / Mdr / Bab | 718/725/732/727/730 | −16/−7/−11/−8/−16% | −20/−8/−14/−10/−19% | −23/−10/−17/−12/−23% | .61/.70/.60/.63/.63 |
| Late50 s20 | Mand / Pan / Pts / Mdr / Bab | 657/664/676/667/674 | −16/−7/−12/−8/−16% | −20/−9/−15/−10/−19% | −24/−10/−18/−12/−23% | .48/.55/.45/.47/.50 |
(Mid/MidLate Stage 10/15 rows for other classes are in the scratchpad output; patterns are identical.)
**Individual components** (LateXP s20, Lv3, % vs none): Mandirigma Active −5.6 / Passive −11.8 / Command −3.5 / all −20.1 · Panday −2.2 / −6.3 / −0.4 / −8.4 · Pantas −4.5 / −6.0 / −4.5 / −14.2 · Mandaragat −1.0 / −6.3 / −3.2 / −10.0 · Babaylan **−14.0** / −7.0 / 0.0 / −19.3. Passive-only with own-class lieutenants: Mandirigma −11.8%, Panday/Pantas/Mandaragat **0.0%**, Babaylan −1.8% — the −6% passive results above come from the Mandirigma lieutenants' Tapang. Panday's Armas contributes −0.4% (+10% on gear whose total effect is ~5%).
**Mechanism:** Mandirigma = attack (Sugod, Tapang, Pangunguna); Babaylan = HP restore (Gamot 6% of pool, rounds 2/6) and DEF (nearly null); Mandaragat = enemy DEF reduction and round-1 damage; Pantas = enemy ATK reduction (Tuso) and formation (Estratehiya); Panday = DEF (Hasik, nearly null) and Bantay HP (needs Bantay). Passives needing a troop type (Bihasa → Sagwan, Mapanuri → Mamamana, Matibay → Bantay, Tapang → Talim) contribute only if that troop is fielded; the grid-optimal army is all-Talim for Mandirigma, Pantas, Mandaragat (skills on). Panday's best composition is 75% Bantay/25% Talim (−7.7% vs all-Talim at Lv3), Babaylan's 75/25 (−4.2%).

## 6. Equipment comparison [M] (needed troops, % vs none; skills at profile level; all-Talim)
| Profile, Stage | None | Common +0 | Bihira +0 | Dakila +0 | Dakila +10 | Cap (none / K / B / D / D+10) |
|---|---|---|---|---|---|---|
| Early s5 Mand | 286 | −1% | −1% | −2% | −6% | 308 / 338 / 358 / 388 / 484 |
| Mid s10 Mand | 279 | −1% | −2% | −3% | −6% | 498 / 528 / 548 / 578 / 674 |
| Mid s15 Mand / Pan / Pts / Mdr / Bab | 559/615/603/620/550 | −1% | −2/−2/−1/−2/−1% | −3/−3/−3/−3/−2% | −6/−6/−6/−6/−5% | 498–558 → 674–734 |
| MidLate s20 Mand / Pan | 662 / 723 | −1% | −2% | −3% | −6% | 614 → 790 |
| LateXP s20 Mand / Pan | 598 / 694 | −1% | −2% | −3% | −6% | 820 → 996–1013 |
| Late50 s20 Mand / Pan | 547 / 635 | −1% | −2% | −3% | −5/−6% | 955 → 1131–1148 |
**Ratio effect (need÷cap):** Early s5 0.86–0.97 → 0.52–0.58; Mid s15 1.08–1.23 → 0.77–0.86; MidLate s20 1.05–1.18 → 0.78–0.86; LateXP s20 0.71–0.85 → 0.56–0.64. The ratio improvement is ~3–5× the troop-count improvement because of the Pamumuno → cap link. Cap gain per set: K+0 +30, B+0 +50, D+0 +80, D+10 +176 (class-neutral: every class gets the same Pamumuno).
**Enhancement increments** (LateXP s20, Lv3): Mandirigma D+0 0.65 → +2 0.63 → +4 0.61 → +6 0.60 → +8 0.58 → +10 0.57 (≈ −0.015 per 2 steps; −3% troops, +96 cap over 10 steps). Rarity at +10: Karaniwan 0.66, Bihira 0.62, Dakila 0.57 — rarity matters about as much as 10 enhancement levels of a lower tier. Panday: D+10 0.64 vs 0.74 at D+0.

## 7. Combined progression [M]
Troop cut (skills / equipment / both vs neither): Mid s15 — Mand 14.3/2.0/16.1% (multiplicative 16.0, additive 16.3), Pan 6.4/2.0/8.2%, Pts 8.9/2.3/10.7%, Mdr 5.6/2.0/7.8%, Bab 16.7/2.0/18.2%; LateXP s20 — Mand 19.9/3.9/23.2%, Pan 8.0/3.8/11.9%, Pts 14.2/3.9/17.6%, Mdr 9.7/3.8/13.5%, Bab 19.7/4.1/22.6%. **Skills and equipment multiply on troop count; equipment additionally raises cap independently.** Ratio (need÷cap), Mid s15: neither 1.18–1.33 · skills only 1.08–1.23 · gear only 1.04–1.16 · both 0.95–1.08. At the full cap army (neither → both): Mid s15 and MidLate s20 are **LOSS** with neither (HP 0.00–0.20) and **WIN** with both (HP 0.28–0.53, 8–10 rounds, no ★★★ for any class); LateXP s20 is a win either way but ★★★ only with both (HP 0.74–0.82, 4–5 rounds vs 0.51–0.64, 7–9 rounds); Late50 s20 is ★★★ in all cases.

## 8. Five-class comparison [M]
| Class | Skills (Lv3) | Gear D+4 | Both | Notes |
|---|---|---|---|---|
| Mandirigma | −20% | −4% | −23% | attack skills; own passive works with all-Talim |
| Babaylan | −19% | −4% | −23% | Gamot is the main value (−14% alone); Command (Pagpapala) not combat-modeled |
| Pantas | −14% | −4% | −18% | passive inert; Tuso/Estratehiya work |
| Mandaragat | −10% | −4% | −14% | passive inert; weakest skill-per-level among non-Panday |
| Panday | −8% | −4% | −12% | passive works only with Bantay (−7.7% if 75% Bantay); Armas −0.4%; Hasik DEF ≈ null |

## 9. Stage 5/10/15/20 findings [M]
- **Stage 5 (Early):** skills help only Babaylan meaningfully (Gamot −10 to −15%); Mandirigma −3 to −5% (passive/command locked at L7); gear adds a cheap +10–57% cap (K+0 for 544 VU: cap 308 → 338). Neither is required.
- **Stage 10 (Mid):** neither required (ratio 0.48–0.61).
- **Stage 15 (Mid):** both required (neither 1.18–1.33; only both reaches 0.95–1.08; Panday 1.08 — Decision 5).
- **Stage 20 (MidLate):** both required (1.14–1.27 → 0.93–1.04). **LateXP:** skills + gear convert a 7–9-round win into a 4–5-round ★★★. Skills and equipment stay relevant at Stages 15/20.

## 10. Economy and resource efficiency
Documented costs (per SYS §4/§11/§12; VU = 1/1.2/2.5/5 for Palay/Kahoy/Bakal/Ginto):
| Path | Cost | Benefit [M] | Verdict |
|---|---|---|---|
| Skill Lv1 (free) | 0 | ~65–75% of Lv5 benefit | Combat-effective |
| Skill Lv1→3 | 15 Husay/skill (45 for all three) | +4 pts (Mand) / +1–3 pts others | Combat-effective |
| Skill Lv3→5 | 60 Husay/skill (180 for all three); full Lv5 = 225/hero | +3 pts (Mand) / +2 pts others | Too expensive for benefit; Husay supply ≈ 10–15% of demand (REP §1.5, not re-measured) |
| Karaniwan set +0 | 160 Bakal, 120 Kahoy = 544 VU | −1% troops, +30 cap | Resource-efficient |
| Bihira set +0 / +2 | 4,284 / 6,384 VU | −2%, +50 / +70 cap | Efficient |
| Dakila set +0 | 18,200 VU (Pandayan L8) | −3%, +80 cap | Acceptable |
| Dakila +4 | 32,200 VU | −3%, +112 cap | |
| Dakila +10 | 95,200 VU | −6%, +176 cap | Expensive: the last 77,000 VU buy ~−3 pts and +96 cap |
Cap gained per 1,000 VU: K+0 ≈ 55, B+0 ≈ 12, D+0 ≈ 4.4, D+10 ≈ 1.9. Income per day and Perlas pricing are not re-measured here: **efficiency vs income: not yet measurable.** Hero XP/level costs were measured in Decision 4 (L1→50 −27% troops). Enhancement beyond +6 is the weakest value in the system; low-rarity gear at high enhancement is not competitive with higher rarity (§6).

## 11. Balance risks
1. **Class skew** (answers Q1, Q2, Q10): skills yield −8% (Panday) to −20% (Mandirigma) at LateXP; Panday/Mandaragat are the most underserved, Babaylan/Mandirigma the most skill-dependent.
2. **Inert class passives** (Q1, Q10): Bihasa, Mapanuri and (in the all-Talim optimum) Matibay contribute 0%; the "passive" benefit of non-Mandirigma classes is the Mandirigma lieutenants' Tapang → Mandirigma lieutenants are effectively mandatory in the model [A].
3. **Mandatory pairing** (Q6): at Mid Stage 15 and MidLate Stage 20, both skills and gear are needed; neither alone passes. Equipment is therefore a hidden cap requirement, not a mere 3–6% bonus.
4. **Equipment sells cap, not combat** (Q3, Q4): combat value −1 to −6%; cap value +30 to +176 (class-neutral). Rarity steps matter (K → B → D: −1/−2/−3%, +30/+50/+80 cap) (Q4); enhancement +10 is worth about one rarity step (Q5).
5. **No disproportionate combination** (Q7): combined effects match multiplicative prediction; max combined cut 23% (Mandirigma/Babaylan) versus tier −62% (Decision 4). No power spike.
6. **Complement** (Q9): effects multiply with tier and hero level; they are comparatively small but remain relevant through Stage 20 (Q8).
7. **Unmodeled:** Pagpapala (Babaylan Command), Palay upkeep, enemy lieutenants/boss skills, equipment sets, minor-stat choices; equipment drop rates make the assumed full sets harder to reach than modeled.

## 12. Options
**A — No change.** Benefits: preserves Decisions 1–5 and validated C1/Decision 5 tuning (Mid/MidLate rely on both skills and gear). Risks: Mandaragat/Panday/Pantas skill value remains low; inert passives. Classes: none changed. Stages: none. Decisions: none.
**B — Skill adjustment** (e.g., make Bihasa/Mapanuri/Matibay effective without composition conditions). Benefits: lifts Mandaragat/Pantas/Panday toward Pantas-level skill value (−10% → −14%?, **not tested**). Risks: overshoots and breaks C1's Stage 15/20 tuning (all classes at 0.93–0.98 MidLate; skill value changes shift ratios by ±5%); touches SYS §11. Affected: Mandaragat, Pantas, Panday. Stages: 15–20. Decisions: would touch 3 and 5 (Panday Stage 15).
**C — Equipment adjustment** (stats/rarity/enhancement). Benefits: flatten enhancement cost curve. Risks: any change shifts the Pamumuno→cap value, which is part of C1 feasibility (Mid s15 0.77–0.86 with D+10). Affected: all classes. Stages: all. Decisions: touches 3.
**D — Class-specific adjustment** (Mandaragat, Panday, Pantas skills or passives). Benefits: targeted; Risks: reopens Decision 5's Panday acceptance (only if Panday chosen). Affected: those classes only; Stages 15–20; Decisions: 5 if Panday.
**E — Economy adjustment** (Husay supply/costs; enhancement cost curve; Dakila craft). Benefits: no combat-formula change; helps Lv3→5 (low efficiency) and D+10 (high cost). Risks: Husay supply data not re-measured; Dakila gear availability (boss-only drops, Pandayan L8). Affected: all classes. Stages: late. Decisions: none (no formula change).

## 13. Recommendation [R]
**Option A (no change)** now. Skills and gear are balanced as multiplicative secondary levers (≤23% combined vs tier 62%), and the Decision 3 feasibility already assumes both. Follow-ups for review, not implemented: (1) **Option D/B:** decide whether Mandaragat's Bihasa, Pantas's Mapanuri and Panday's Matibay should be useful in the optimal army (currently inert) — needs a separate what-if test before any change; (2) **Option E:** confirm Husay and Bakal/Ginto income before judging Lv4–5 and Enhancement > +6; (3) document that Kasuotan (Pamumuno) is the most valuable gear slot for cap. No combination is overpowered.

## 14. Limitations and unresolved questions
- Gear sets with uniform rarity and minor stats on Liksi are assumptions; mixed sets and minor-stat choices not tested. Mandirigma lieutenants are assumed for all classes and drive the non-Mandirigma passive results.
- Pagpapala and other non-battle effects, upkeep, economy income, drop rates and Perlas not simulated; skill levels were varied jointly for all three skills.
- Skill Lv1/3/5 is per-skill with Lv (all unlocked skills) not individually leveled; costs from SYS only.
- Deterministic runs hide variance (earlier MC shows near-binary win rates). Enemy lieutenants/boss skills undefined (none).
- Open: Should inert class passives be reworked or composition-independent? Is Kasuotan's Pamumuno cap value intended? What is the real Husay/Bakal/Ginto income? Does a Karaniwan hero benefit less from skills (RarityScale 1.00 vs 1.35)? No exploit-proof claim is made.

---

## 15. Final decision record — FINALIZED, OPTION A APPROVED (NO CHANGE)

**Approved: Option A, no change.**
1. All existing hero skill formulas and effects are preserved.
2. All equipment stats, rarity progression and enhancement formulas are preserved.
3. The existing Kasuotan contribution to Pamumuno, and through it to ArmyCap (`5×Pam`), is preserved.
4. Skills and equipment provide meaningful, complementary progression (measured: they combine multiplicatively on troop count; equipment additionally raises cap; combined cut ≤23% vs tier −62%).
5. Skills and equipment together are important for the tested configurations: at Mid Stage 15 and MidLate Stage 20, neither alone passes; both together pass (Panday remains above 1.0 per Decision 5).
6. **Dakila +10 enhancement and Skill Lv4–5 are not classified as economically efficient** until resource-income validation is complete. Measured cost-benefit (Dakila +10 ≈ 95,200 VU, last 77,000 VU buy ~−3 pts and +96 cap; Skill Lv3→5 = 60 Husay per skill for ~2–3 pts) is recorded without an efficiency verdict.
7. **Kasuotan is recorded as the most influential equipment slot in the tested configurations**, as the only slot supplying Pamumuno (cap +30 / +50 / +80 / +176 for Karaniwan/Bihira/Dakila +0/Dakila +10).
8. Preserved finding: some class passives have limited effectiveness in the tested all-Talim composition — Mandaragat's Bihasa (Sagwan HP), Pantas's Mapanuri (Mamamana ATK) and, in all-Talim, Panday's Matibay (Bantay HP) contributed 0.0% with own-class lieutenants; their apparent passive benefit (~−6%) came from the assumed Mandirigma lieutenants' Tapang (§5, §11).

## 16. Unresolved follow-ups (separate future investigations — not approved balance changes)
1. **Class passive effectiveness and alternative troop compositions:** whether Bihasa, Mapanuri and Matibay should be useful in near-optimal armies; effect of non-Talim compositions, lieutenant choices and Sagwan/Mamamana usage; any rework needs a separate what-if test and approval. No change proposed or approved.
2. **Husay, Bakal and Ginto income versus skill and equipment upgrade costs:** actual daily/weekly income against Skill Lv4–5, Dakila gear and enhancement > +6 costs; Pandayan L8 gating and Dakila drop availability; the REP §1.5 Husay estimate (10–15% of demand) is not re-measured here.
Other open limits (unchanged): Pagpapala not modeled, enemy lieutenants/boss skills undefined, uniform-rarity gear and Liksi minor-stat assumptions, deterministic runs.

**Files changed for finalization:** this file only. `GAME_BIBLE.md`, `SYSTEMS_SPECIFICATION.md`, `UI_UX_BLUEPRINT.md`, Decisions 1–5 and game code were not modified. Decisions 1–6 remain intact.
