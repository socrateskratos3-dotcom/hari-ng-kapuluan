# DECISION 7 — CLASS IDENTITY & TROOP COMPOSITION (INVESTIGATION ONLY)

Status: **FINALIZED — OPTION A APPROVED (OPTION B DOCUMENTATION CLARIFICATION).** See §14–15. No design doc, troop stat, passive, skill, formula or code changed. Decisions 1–6 untouched. Legend: **[M]** measured · **[A]** assumption · **[R]** recommendation.

## 1. Executive summary
- **[M] All five classes have at least one competitive composition, but not under the baseline lieutenants.** With the Decision 3–6 assumption of two Mandirigma lieutenants, all-Talim is optimal for Mandirigma, Pantas and Mandaragat; only Panday (75% Bantay/25% Talim, −5 to −8%) and Babaylan (75/25, −2 to −4%) have a better composition.
- **[M] The all-Talim dominance is mostly a lieutenant artifact, not a pure troop-balance fact.** The two Mandirigma lieutenants add Tapang (Talim ATK +10% at 50% each) and Lakas/Liksi. With **own-class lieutenants** the optimum changes: Mandaragat → 100% Sagwan (−10% vs all-Talim), Panday → B75/T25 (−17%), Pantas → B75/T25, Babaylan → B75/T25 (−7%), Mandirigma → all-Talim.
- **[M] Passives that work with their troop type (own lieutenants, LateXP s20):** Tapang −12.2% (Talim), Matibay −12.2/−12.9% (Bantay), Bihasa −14.7% (100% Sagwan), Mapanuri −12.1% (100% Mamamana) — but **Mamamana remains 14% worse than all-Talim even with Mapanuri**; Mapanuri would have to be ×3 to make Mamamana-heavy armies competitive. **Pantas is the one class whose passive does not support a competitive composition.** Babaylan's Panalangin (DEF) is −2.5% and troop-independent.
- **[M] Mamamana is consistently inferior** (+28% to +50% troops; ATK×HP strength 0.63–0.67 of Talim, Mamamana HP 70). Sagwan is inferior except for Mandaragat (+4% with Mand lts; best at 100% with own lts). Mixed armies (40/30/20/10) are always worse (+7% to +20%) than the best pure/near-pure army.
- **[M] The counter-cycle matters by chapter:** at Early Stage 5 (Ch1: 40% Bantay/40% Talim) Bantay-led armies beat all-Talim by 11–12%; from Stage 10 on Talim (or Bantay/Talim 75/25 for Panday, Babaylan) is best. **Bantay-heavy armies win with more HP but slower**, and ★★★ requires ≤6 rounds: Panday's B75/T25 loses ★★★ at LateXP Stage 20 (round 8–9 vs round 5).
- **[R] Recommend Option A (no change) plus Option B (documentation/tutorial),** with Option C (Mapanuri) held as a future lever. Do not change troop stats (D) and do not add new mechanics (E).

## 2. Existing approved rules
- Troops (T1 ATK/DEF/HP): Bantay 8/14/120, Talim 14/8/90, Mamamana 12/5/70, Sagwan 11/9/100; counter cycle Bantay > Talim > Mamamana > Sagwan > Bantay (×1.25 / ×0.8); tiers ×1/1.6/2.5. ArmyCap `150+5×Pam+50×KL` (headcount, tier-independent). Formations Hanay/Pader/Sibat (Sibat dominant).
- Battle: simultaneous rounds, ≤10 rounds; `Damage = Σ(n×ATK×ATKmod×Adv) × 100/(100+DEFavg)`; losses spread equally by percentage over all groups (no selective targeting); ★★★ = victory, ≥60% HP, ≤6 rounds.
- Class passives (hero L10; lieutenants 50%): Mandirigma Tapang (Talim ATK +10%), Mandaragat Bihasa (Sagwan HP +10%), Babaylan Panalangin (army DEF +6%), Panday Matibay (Bantay HP +10%), Pantas Mapanuri (Mamamana ATK +10%). Enemy mixes (B/T/M/S): Ch1 40/40/20/0; Ch2 15/35/30/20; Ch3 25/25/25/25; Ch4 20/30/20/30.
- Decisions 3–6: C1 formulas, tier gate, Panday Matibay-Bantay route, skill/gear preserved, passive effectiveness flagged as follow-up (Decision 6 §16).

## 3. Methodology
Temporary scratchpad scripts (not game code): `d7a_TEMP.py`, `d7b_TEMP.py`, `d7c_TEMP.py`, reusing `d6_TEMP.py`/`d3.py`; full per-composition output in the scratchpad file `d7_out.txt`. Deterministic (roll 1.00); need = minimum troops (±2) for a win with ≥40% HP; best = grid over Bantay/Talim/Mamamana/Sagwan in 25% steps, Sibat. Compositions: pure 4, six 50/50 pairs, 40/30/20/10 (B/T/M/S), grid best, plus passive-suggested (Panday B75/T25, Mandaragat S100/S50-T50, Pantas M100/M50-T50). Pantas Mamamana what-if scaling used scaled passives (analysis only).

## 4. Baseline assumptions [A]
Profiles (Decision 3/6): Early (KL2, Karaniwan, L7, T1, skill 1, no gear), Mid (KL5, Bihira L13, T2, skill 2, B+2), MidLate (KL7, Bihira L17, T3, skill 2, B+3), LateXP (KL10, Dakila L23, T3, skill 3, D+4). Lieutenants: **two Mandirigma (baseline)**; alternatives: own class, Panday, Babaylan. Passives locked below hero L10 (Early has none).

## 5. Troop-composition comparison [M] (needed troops, ratio to cap; baseline Mand lts)
| Profile, Stage | Class | Cap | All-Talim | All-Bantay | All-Mamamana | All-Sagwan | B/T 50/50 | 40/30/20/10 | Best |
|---|---|---|---|---|---|---|---|---|---|
| Early s5 | Mand | 308 | 286 (.93) | **254 (.82)** | 384 | 280 | 269 | 288 | B100 |
| Early s5 | Pts | 340 | 291 (.86) | 259 (.76) | 391 | 282 | 269 | 288 | B75/S25 |
| Mid s10 | Mand | 560 | **272 (.49)** | 308 | 413 | 345 | 286 | 313 | T100 |
| Mid s15 | Mand | 560 | **547 (.98)** | 611 | 781 | 650 | 572 | 618 | T100 |
| Mid s15 | Panday | 560 | 603 (1.08) | 591 (1.06) | 820 | 672 | 581 | 628 | **B75/T25 574 (1.02)** |
| Mid s15 | Pantas | 620 | **591 (.95)** | 623 | 756 | 659 | 596 | 631 | T100 |
| Mid s15 | Mandaragat | 620 | **606 (.98)** | 635 | 821 | 631 | 615 | 652 | T100 |
| Mid s15 | Babaylan | 560 | 540 (.96) | 559 | 735 | 591 | 532 | 571 | B75/T25 530 (.95) |
| MidLate s20 | Mand / Pan / Pts / Mdr / Bab | 682/682/752/752/682 | 645/706/698/715/635 | 699/678/718/733/640 | 932/974/903/981/878 | 761/781/771/737/686 | 667/672/694/715/616 | 722/727/737/762/664 | T / B75T25 (657) / B75T25 (693) / T / B75T25 (611) |
| LateXP s20 | Mand / Pan / Pts / Mdr / Bab | 938/950/1044/1044/938 | 574/664/628/654/589 | 650/628/647/681/591 | 845/925/808/903/820 | 696/742/704/679/639 | 601/628/633/664/571 | 654/683/670/708/616 | T / B75T25 (613) / T / T / B75T25 (564) |
(Stage 14/16 for the boss pattern: Panday best B75/T25 454 vs T 464 at Mid s14 (−2%), 574 vs 603 at s15 (−5%); at MidLate s16 353 vs 371 (−5%). Mandirigma, Pantas, Mandaragat all-Talim at both; Babaylan T at s14, B75/T25 at s15.)
Per-class passive activation and contribution (own lieutenants, LateXP s20, passive off → on): Mandirigma Tapang, T100 654 → 574 (**−12.2%**); Mandaragat Bihasa, S100 747 → 637 (**−14.7%**), S50/T50 −8.0%; Pantas Mapanuri, M100 883 → 776 (**−12.1%**), M50/T50 −6.2%; Panday Matibay, B75/T25 676 → 589 (**−12.9%**), B100 −12.2%; Babaylan Panalangin B75/T25 −2.5%. All-Talim activates only Tapang.

## 6. Class passive effectiveness
| Class | Passive | Competitive composition that uses it | Verdict |
|---|---|---|---|
| Mandirigma | Tapang → Talim | All-Talim (optimal) | Works |
| Panday | Matibay → Bantay | B75/T25 (−5% to −8% with Mand lts, −17% with own lts) | Works; slower (★★★ cost) |
| Mandaragat | Bihasa → Sagwan | S100 with own lts (−10% vs all-Talim; 594 vs 606 Mid s15); +4% worse with Mand lts | Works only with own lieutenants |
| Pantas | Mapanuri → Mamamana | M100 +14% worse than T even with own lts; ×2 +3.5%; ×3 −4.7% | **Underperforming** |
| Babaylan | Panalangin → DEF | troop-independent, −2.5% | Weak (DEF factor 0.88–0.95), Gamot (Active) carries the class |

## 7. Findings per class [M]
- **Mandirigma:** all-Talim optimal at every stage from 10; Bantay-led at Early s5 (−11%). Tapang is the only own passive that matches the optimal army; Mandirigma lieutenants add nothing beyond itself.
- **Mandaragat:** with Mand lts all-Talim best (Sagwan +4%); with own lts Sagwan 100% best (594 vs 606 Mid s15, 637 vs 654 LateXP s20). Competitive alternative exists, but only a lieutenant choice away. Bihasa +10% HP on a 100-HP troop is meaningful once Sagwan is fielded.
- **Pantas:** all-Talim optimal (Mand lts); no Mamamana composition competitive; leadership/cap identity (752 vs 682) carries the class rather than composition.
- **Panday:** Bantay-heavy armies lower the requirement 5–8% (Mand lts) / 17% (own lts); at Mid s15 own-lts B75/T25 gives 552 (0.99 vs 1.08 baseline) — the strongest composition effect of any class, consistent with Decisions 3/5.
- **Babaylan:** B75/T25 best (−2% to −4%); troop-composition choice is minor, Active (Gamot) dominates.

## 8. Stage and progression analysis [M]
Bantay-led armies win at Early Stage 5 (−11 to −12% troops) because Ch1 enemies are 40% Talim; by Stage 10 (Ch2: 15% Bantay) all-Talim wins for Mandirigma, Pantas, Mandaragat. Panday/Babaylan Bantay/Talim 75/25 stays competitive through Stage 20 (Panday −7.7% LateXP). Mamamana is inferior at every stage; Sagwan only competes for Mandaragat. Compositions that work early (Bantay-heavy) are inferior late for Mandirigma/Pantas/Mandaragat. **At the full cap army**, Bantay-heavy best-of compositions win with higher HP but need 8–9 rounds; ★★★ at LateXP s20 is kept by all-Talim (rounds 4–5) and lost by Panday/Babaylan best comps (rounds 8–9). Efficiency (troop count) and speed (★★★/Sweep) trade off — a real strategic decision.

## 9. Troop counter-cycle analysis
**Analytic offense-only strength (ATK×Adv×HP, relative to Talim) per chapter mix** [M, partial: ignores enemy counters]: Ch1 B .86 / T 1.0 / M .63 / S .95; Ch2 .76 / 1.0 / .63 / .82; Ch3 .76 / 1.0 / .67 / .87; Ch4 .77 / 1.0 / .67 / .87. Talim leads by raw stats and counters Mamamana (20–30% of enemies); Bantay's counter of Talim (35–40% of enemies in Ch1/Ch4) narrows the gap only in Ch1. The simulation (which includes the enemy's counter damage) shows Bantay beating Talim in Ch1 by 11% and losing by 13–30% in Ch2–4 except where Matibay/Tapang intervene. Because losses are spread equally across groups (no targeting), the counter-cycle acts only through enemy composition shares; the optimum is almost always a corner (single troop or Bantay/Talim), and mixed armies never help. **The cycle makes a meaningful choice in Ch1 and for Panday/Babaylan later, not elsewhere.** Q3: Mamamana is consistently inferior; Sagwan is inferior outside Mandaragat/own-lts.

## 10. Lieutenant assumption analysis [M]
Needed troops (Mid s15; LateXP s20) by lieutenant set — best composition in brackets:
| Class | Mand lts | Own lts | Panday lts | Babaylan lts |
|---|---|---|---|---|
| Mandirigma | 547 [T] ; 574 [T] | same | 566 [B75/T25] ; 596 | 581 [T] ; 613 |
| Panday | 574 [B75/T25] ; 613 | **552 [B75/T25] ; 589** | 552 ; 589 | 579 ; 615 |
| Pantas | **591 [T]** ; 628 | 615 [B75/T25] ; 655 | 574 [B75/T25] ; 605 | 608 ; 644 |
| Mandaragat | 606 [T] ; 654 | **594 [S100] ; 637** | 594 [B75/T25] ; 637 | 628 ; 674 |
| Babaylan | 530 ; 564 | 542 ; 577 | **516 ; 547** | 542 ; 577 |
**Yes, the baseline lieutenant assumption distorts the class comparison:** the all-Talim dominance holds only with two Mandirigma lieutenants. A player can choose lieutenants (a strategic dimension): Mandirigma lieutenants are best for Mandirigma/Pantas, own-class for Mandaragat/Panday, Panday lieutenants (Matibay at 50%) for Babaylan and Pantas at Mid. Hero availability, rarity and levelling for those lieutenants are not modeled **[A]**.

## 11. Options
**A — No change.** Benefits: no formula/stat/passive change; Decisions 1–6 intact; each class has a competitive composition (given lieutenant choice) except Pantas. Risks: Pantas Mapanuri inert, Mamamana unused; all-Talim looks dominant to a player using default Mandirigma lieutenants. Early/Mid/Late impact: none.
**B — Documentation and tutorial improvements.** Explain: lieutenants contribute passives at 50%; Bantay-led armies for Panday/Babaylan; Sagwan-led for Mandaragat with Mandaragat lieutenants; Bantay-heavy trade-off (durable but slower, ★★★ needs ≤6 rounds). Benefits: surfaces existing identities at no balance risk; Risks: none; classes: all; troop types: all; early: Bantay opening for Ch1; Decisions: documentation only.
**C — Passive adjustments** (what-ifs, not implemented): Pantas Mapanuri ×2: M50/T50 +0.6%, M100 +3.5% vs all-Talim; ×3: M100 −4.7%, best B25/M75 626 vs 679 (−7.8%) — i.e. only ×3 yields a competitive Mamamana army. Mandaragat Bihasa ×2: S100 −20.8% vs T; ×3 −29.5% (already competitive; ×2+ is too strong). Panday Matibay ×2: B100 −24.3% (Mid s15 would fall below 1.0 and reopen Decision 5). Benefits: Pantas identity; Risks: reopens Decisions 3/5/6 balance; large ×3 shift could make Pantas Mamamana too strong. Affected: Pantas (Mamamana), Panday, Mandaragat; Mid–Late.
**D — Troop stats / counter relationships.** Mamamana (ATK×HP strength 0.63–0.67) and Sagwan (0.82–0.95) lag Talim. Benefits: broader viability; Risks: changes affect every class, Decision 3 (C1 tuning) and Decision 4; not needed because lieutenants/composition choices already create variety. Not recommended.
**E — Composition incentives** (existing mechanics only): no documented mechanic rewards mixed armies; 40/30/20/10 is always +7–20% worse (Mid s15 Mandirigma 618 vs 547). Pantas's Estratehiya already gives formation ×1.5 but is unrelated. New incentive mechanics would be new design; out of scope; not recommended.

## 12. Recommendation [R]
**Option A (no change) with Option B (documentation/tutorial)**, and record Pantas's Mapanuri as the only passive without a competitive composition (future Option C lever, conditional on playtest evidence; it would need a large increase, with Decision 3/5/6 re-validation). Answers: (1) yes, with lieutenant choice; (2) Mandirigma, Mandaragat (own lts), Panday yes; Pantas no; Babaylan weak; (3) Mamamana inferior; Sagwan only for Mandaragat; (4) all-Talim dominance is not meaningless — it depends on lieutenants and Ch1 favors Bantay; (5) yes in Ch1 and for Bantay/Talim classes; (6) Panday, Babaylan, Mandaragat (own lts) yes; (7) Bantay-led armies work early and lose late for three classes; (8) boss stages: Panday gains −5% at Stage 15/16 vs −2% at Stage 14, other classes unchanged; (9) yes; (10) yes via documentation (B) and lieutenant choice.

## 13. Limitations and unresolved questions
- Best composition is the minimum-troop win at ≥40% HP; the at-cap runs show Bantay-heavy armies slower (★★★ lost). Variance not simulated (deterministic roll). Early lieutenants are Karaniwan L7 (no passives). Lieutenant availability/levelling and their own gear/skills are assumed equal to the commander's.
- Analytic strength table is offense-only (enemy counters ignored); simulation results are primary.
- Pagpapala, upkeep, enemy lieutenants/boss skills, and troop cost (Sagwan listed as dominated at equal cost, REP §2) not simulated. Passive what-ifs are analysis only; no exploit-proof claim.
- Open: Is Pantas's Mamamana path intended to be non-competitive? Should lieutenant class choice be surfaced/limited? Does the ★★★ ≤6-round rule over-reward fast Talim armies over durable Bantay armies?

---

## 14. Final decision record — FINALIZED, OPTION A APPROVED (OPTION B DOCUMENTATION CLARIFICATION)

**Documentation-only scope statement.** This decision changes no game rule, stat or formula. Option B authorizes only future documentation, guide and tutorial wording about class-specific troop strategies and passive interactions. Nothing has yet been written into `GAME_BIBLE.md`, `SYSTEMS_SPECIFICATION.md` or `UI_UX_BLUEPRINT.md`; any such edit requires a separate instruction.

**Approved conclusions**
1. All troop stats, counter relationships, class passives, skills and combat formulas are preserved.
2. All-Talim dominance is partly influenced by the Mandirigma lieutenant assumptions (two Mandirigma lieutenants, Tapang at 50% each) used in previous simulations.
3. **Baseline vs own-class lieutenant results are distinct** and must be quoted separately:

| Class | Baseline (two Mandirigma lieutenants) | Own-class lieutenants |
|---|---|---|
| Mandirigma | all-Talim | all-Talim (same) |
| Mandaragat | all-Talim (Sagwan +4% worse) | all-Sagwan (−10% vs all-Talim; 594 vs 606 Mid s15, 637 vs 654 LateXP s20 against baseline all-Talim) |
| Panday | 75% Bantay / 25% Talim (−5% to −8%) | 75% Bantay / 25% Talim (−17%) |
| Pantas | all-Talim | 75% Bantay / 25% Talim (655 vs 628 baseline all-Talim: not better than baseline) |
| Babaylan | 75% Bantay / 25% Talim (−2% to −4%) | 75% Bantay / 25% Talim (−7%) |

4. **Recommended compositions (simulation-supported):** Mandirigma all-Talim · Mandaragat all-Sagwan **with own-class lieutenants** · Panday 75% Bantay / 25% Talim · Pantas 75% Bantay / 25% Talim **with own-class lieutenants**, while the baseline all-Talim finding is preserved · Babaylan 75% Bantay / 25% Talim.
5. These are **simulation-supported strategies, not mandatory army compositions**; other compositions remain valid and viable players' choices.
6. **Unresolved findings (not approved balance changes):** Pantas's Mapanuri does not make Mamamana-heavy armies competitive (M100 +14% vs all-Talim with own lieutenants; competitive only at ×3 in an analysis-only what-if); Mamamana underperforms in every chapter. Babaylan's Panalangin is weak (−2.5%).
7. **Preserved finding:** Bantay-heavy compositions can win without achieving three stars (e.g., LateXP Stage 20 at the full cap army: Panday/Babaylan best compositions win with HP 0.75–0.90 but need 8–9 rounds; ★★★ requires ≤6 rounds, kept by all-Talim at 4–5 rounds).
8. **Rejected at this stage:** troop-stat changes (Option D) and new composition incentive mechanics (Option E).

## 15. Remaining open items (not approved changes)
Pantas Mapanuri / Mamamana viability (future Option C lever only with playtest evidence and Decisions 3/5/6 re-validation); lieutenant availability and levelling; whether the ★★★ ≤6-round rule favors fast Talim armies over durable Bantay armies; enemy lieutenants/boss skills undefined; variance, upkeep and Pagpapala not simulated. No exploit-proof claim.

**Files changed for finalization:** this file only. `GAME_BIBLE.md`, `SYSTEMS_SPECIFICATION.md`, `UI_UX_BLUEPRINT.md`, troop stats, skills, formulas, Decisions 1–6 and game code were not modified. Decisions 1–7 remain intact.
