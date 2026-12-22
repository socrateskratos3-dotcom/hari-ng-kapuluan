# Decision 18A — Specification Gap Audit and Artifact Scope Finalization

Investigation/report only. No Artifact built, no source or other document changed. Status: **PROPOSAL — AWAITING USER REVIEW.**
Classification: **VERIFIED** (exact rule + source) · **PARTIAL** · **MISSING** · **CONFLICT**. `SYS` = SYSTEMS_SPECIFICATION.md. I read SYS §1–§7, §9–§11, §14–§18, §27 and the §31 excerpt in full for this audit; GAME_BIBLE and UI_UX_BLUEPRINT were checked only by targeted search (H01 data, hero classes), and Decisions 1–15 only through the rules they wrote into SYS (their reports were not re-read except where cited). Unread parts are not claimed as verified.

## 1. Audit scope and sources
SYS §2, §4–§7, §9–§11, §14–§18, §27, §31; GAME_BIBLE §hero table (lines ~180–214); D1/D2/D3/D12/D14/D15 as integrated in SYS; D16F, D17/17A, D18.

## 2. Verified specification inventory and gaps
### A. Resources and settlement
| Item | Class | Source / note |
|---|---|---|
| Five resources, starting values (Palay 500, Kahoy 300, Bakal 100, Ginto 200, Dangal 20) | VERIFIED | SYS §4 |
| Storage cap `1,500 + 1,000×1.35^(L−1)` (Kamalig), overflow lost | VERIFIED | SYS §4 |
| Cap with **no** Kamalig built (L0) | PARTIAL | Formula undefined at L0; only "1,500 base" stated. Reading "bonus 0" is an inference |
| Dangal cap `300 + 50×BulwaganL` | VERIFIED (formula); PARTIAL (cap before Bulwagan built) | SYS §4 |
| Production `Base×1.18^(L−1)×(1+A+F+R+D)` + base table | VERIFIED | SYS §6 |
| A advisor / R ruler perk (`0.5%×RL`) / D decree | PARTIAL for prototype | Advisors, Ruler level and decrees are outside scope; is RL1 already +0.5%? Not stated. Needs a disclosed placeholder (A=D=0; R value) |
| F Founding Tradition (+8% of one resource) | VERIFIED rule (SYS §3); scope gap | One-time start choice; prototype must pick: selector or "none" (disclosed) |
| Tahanan tax `0.08×Pop` Ginto/h; Pantalan Ginto base 30/h | VERIFIED | SYS §6 |
| Offline cap `8h + 0.5h×KamaligL`; credited = min(elapsed, cap) (D12 Option C) | VERIFIED | SYS §4, §27 |
| 5-min settlement, production then consumption on net, `settleRemainderMs`, order independence | VERIFIED | SYS §7 (D14 §13) |
| Pop and Palay used within a step (start-of-step vs mid-step values, growth/consumption order) | PARTIAL | D14 states production→consumption; interaction with same-step population growth/decline not spelled out. Expected results must come from the written formula, not guessed |
| Consumption `0.2×Pop + 0.25×Troops` (wounded included) | VERIFIED | SYS §7 |
| Starvation (condition, ×0.95^dt_h, floor 50, fractional pop, Morale 0.9 once) | VERIFIED | SYS §7, §16 (D14 §13) |
| Pop growth `+max(1, 3%×Pop)`/h, blocked at Palay 0, clamped to cap | VERIFIED | SYS §7 |
| Pop start 100; cap `(40+10L)+80×1.22^(L−1)` | VERIFIED | SYS §7 (start cap = 50 + 130 = 180, derived) |
| Backward clock → zero credit + flag; `lastSavedUtc` never lowered | VERIFIED | SYS §27 (D14 §13) |

### B. Buildings
| Item | Class | Source / note |
|---|---|---|
| Ten buildings, KL gates, base costs, T0 | VERIFIED | SYS §5 table |
| Cost `Base_L2×1.45^(L−2)`; L1 build `0.6×Base_L2`; time `T0×1.9^(L−2)`, L1 = 0.5×T0 | VERIFIED | SYS §5 |
| Bahay-Hari cost/time table L2–L10; requires ≥2 other buildings ≥ L−1 | VERIFIED | SYS §2 |
| Max level 10, level ≤ KL; single builder queue; cancel refund 80% | VERIFIED | SYS §5 |
| Start state (Bahay-Hari, Palayan, Kahuyan, Tahanan at L1) | VERIFIED | SYS §5 |
| Growth factor "unless noted" for non-Bahay-Hari buildings | VERIFIED as 1.45; "unless noted" notes none found in table | SYS §5 |
| Kamalig/Sanayan/Bulwagan/Pantalan effect formulas beyond those above (Pantalan trade/ships; Bulwagan advisor/Council) | Not needed (deferred) |
| Second builder (RL10) | Out of scope (Ruler progression deferred) |
| Rounding rules for costs/times shown (e.g., 304.9 → 305) | PARTIAL | Examples round to nearest; rule not stated |

### C. Population and troops
| Item | Class | Source |
|---|---|---|
| Four troops: ATK/DEF/HP, cost, time/unit, requirement | VERIFIED | SYS §14 |
| Sagwan requires Pantalan L1 (KL3) | VERIFIED | SYS §14 |
| Tier 2/3 (Sanayan L4/L7) stat/cost/time multipliers | VERIFIED | SYS §14 |
| Training time formula, one queue | VERIFIED | SYS §14 |
| Enemy troop tier (are enemies always T1?) | PARTIAL | §18 gives S multiplier only; worked example uses T1 stats ×S |
| ArmyCap `150 + 5×Pamumuno(commander) + 50×SanayanL` (D3) | VERIFIED formula; **depends on a commander hero** | SYS §15 |
| Army = Commander + 2 Lieutenants + troops | VERIFIED | SYS §15 |
| Wounded: 75% of losses, restored after 20 min; wounded eat food | VERIFIED | SYS §15 |
| May wounded troops fight during recovery? | **MISSING (explicitly open)** | SYS §17 "Open" |
| Training cancellation/refund | MISSING (D15 deferred list) | — |
| Troop release | VERIFIED: not allowed | SYS §14 |
| Founders' Salvage (+150 Bakal) and instant first 80-troop tutorial batch | VERIFIED | SYS §4, §5 |

### D. Campaign and battle
| Item | Class | Source |
|---|---|---|
| 20 stages: N(s), S(s), EnemyCmdAttr, mixes, boss stages 5/10/15/20, KL gates | VERIFIED | SYS §17–§18 (D3) |
| Boss: attributes ×1.3, HP ×1.25, **one Active skill** | PARTIAL | Which active skill, whose scale: not stated |
| Enemy commander has no skills/passives except boss active | PARTIAL | Not stated explicitly |
| Counter cycle ×1.25 / ×0.80 | VERIFIED | SYS §15–§16 |
| Formations Hanay/Pader/Sibat | VERIFIED | SYS §15 |
| Battle round formula steps 1–5; max 10 rounds; win/defeat/tie→defender | VERIFIED | SYS §16 |
| Stars ★/★★/★★★ (≥60% HP, ≤6 rounds) | VERIFIED | SYS §16 |
| Commander/lieutenant modifier formulas | VERIFIED; **needs hero attributes** | SYS §16 |
| Hero skills in battle (Active rounds 2 and 6; Passive at hero L10; Command at L20; lieutenants 50%) | VERIFIED | SYS §11 |
| Hero "signature modifier" | MISSING (authored in Phase 2; SYS §11) | — |
| PRNG algorithm detail: `mulberry32`-style; seeding, draw order per round/side | PARTIAL | Cross-implementation reproducibility cannot be guaranteed without these |
| Integer loss rule: `Loss_h = ⌊…⌋ with fractions carried`; which carry buffer, per group, per side | PARTIAL | SYS §16 step 5 |
| HP% definition for round-10 comparison and ★★ "HP remaining" (total army HP incl. wounded?) | PARTIAL | SYS §16 |
| Equipment effects on attributes | Out of scope; spec exists (SYS §12, not read) |
| First-clear rewards formulas | VERIFIED | SYS §17 |
| Repeat clear 40% / 25% hero XP / Ruler XP 10; allowance 10/day, bank 20 | VERIFIED | SYS §17 (D2) |
| Aral/equipment/token/boss-gear drops on repeat clears | MISSING (explicit open) | SYS §17 |
| Sweep (★★★ only) and daily clock | VERIFIED rule; **clock source** requires placeholder (no server) | SYS §17, §27 |

### E. Progression gates
KL unlock table, chapter gates, hero level cap `min(50,5×KL)`: VERIFIED (SYS §2, §17). Stage 1 tutorial ×0.5 and tutorial army (D1): VERIFIED. Recommended army/commander level per stage: only "recommended level `min(50, 2×stage)`" (SYS §17); required troop tiers per stage: **MISSING** (balance targets only). **CONFLICT:** none found among the sections read.

## 3. Critical finding: proposed scope vs missing hero dependency
Baseline items 6, 9, 10 (ArmyCap, battle, campaign) **cannot be implemented faithfully with heroes fully deferred**: `ArmyCap` needs commander Pamumuno; battle needs commander attributes (CmdATK/CmdDEF), the commander's skills (active in rounds 2/6) and optionally lieutenants. Heroes are deferred in the baseline; this is a real scope conflict, not an inference.
**Options (user decision):** (A) include a **minimal fixed commander** — H01 Bagwis (Mandirigma, Karaniwan, SYS §9 attribute formula) with a *level shown as a test control* and its Active (Sugod, SYS §11), no summons/leveling/equipment; disclosed placeholder; (B) remove battle from release 1 (removes the core loop); (C) fixed test commander values without a hero object. Recommendation: **A**, because it uses only written rules (§9, §11) but skips hero progression. Hero level for the fixed commander is a placeholder (progression deferred).

## 4. Release 1 scope evaluation
| Proposed item | Faithful? |
|---|---|
| 1 Overview/navigation, 2 five-resource display | Yes |
| 3 Buildings, 4 production/consumption | Yes, with placeholders for A, R, D (and F choice) |
| 5 Population | Yes (step-order PARTIAL) |
| 6–7 ArmyCap, four troops | Yes **only with a commander** (§3) |
| 8 Campaign selection | Yes (KL gates) |
| 9 Battle sim | Yes for rules listed VERIFIED; PRNG order, boss skill, rounding PARTIAL → determinism testable internally, not against an external golden |
| 10 Basic campaign rewards | Resources, Panawagan Token, Aral granted as numbers; equipment drops/ Ruler XP/ hero XP not applicable (disclose) |
| 11 5-min settlement + test clock | Yes |
| 12 Local save + export/import | Yes (non-durable; disclose) |
**Deferred (unchanged from baseline):** heroes (beyond the minimal commander), summons, daily missions, Diplomacy/Ugnayan, Hatol, heirs, multiplayer, monetization, production-grade save, trusted time, Android. Also deferred by implication: equipment, advisors, Ruler level, Pantalan trade/expeditions (Pantalan built for Ginto production/Sagwan only), Sweep may be included or deferred (needs daily-index placeholder).

## 5. Temporary placeholders (all must be disclosed in-app)
Commander H01 level (fixed/test-control); advisor/Ruler/decree bonuses = 0 (or stated value for R); Founding Tradition (selector or none); Kamalig L0 cap = 1,500; Dangal cap before Bulwagan; wounded troops not deployable (**not approved — spec open**, prototype must show as "assumption"); boss active skill (use a stated placeholder or omit and disclose); enemy troops tier T1; PRNG draw order (prototype's own, documented); test clock instead of real time; Sweep/daily index driven by the test clock (not D2's trusted time).

## 6. Recommended architecture (single disposable file)
`DATA` (frozen JSON constants with SYS section comments) → `RULES` pure functions (costs/time, production, caps, population, ArmyCap, training) → `SETTLE` (5-min loop, injectable clock) → `BATTLE` (seeded PRNG, `simulate(inputs, seed)` returns result + log) → `STATE`/`SAVE` (JSON, `prototypeSaveVersion`, separate storage key e.g. `prototype.hkp.save`, export/import text box, try/catch) → `UI` (tabs: Kingdom, Buildings, Army, Campaign, Tools, Tests) → `TESTS` (self-test button). Banner: **PROTOTYPE — NOT CANON**. No dependencies, no network, no external assets.

## 7. Test plan and available vectors (all from SYS; nothing invented)
| Area | Vector (source) |
|---|---|
| Building cost | Bahay-Hari L2–L10 table (SYS §2); Palayan L4→L5: Kahoy ≈305, Ginto ≈122, time ≈13.7 min, gain ≈ +26.6 Palay/h (SYS §5) |
| Production | Level multipliers L1–L10 (SYS §6); base/h table L1,3,5,7,10; example 267.4 Palay/h needs advisor/RL/decree (out of scope — use only the base multipliers) |
| Caps | Kamalig bonus L1 1,000 · L5 3,323 · L10 14,900; offline cap L10 = 13 h (SYS §4); Pop cap Tahanan L1 130 · L5 267 · L10 617 |
| Consumption | Pop 267, 400 troops → 153.4 Palay/h (SYS §7) |
| ArmyCap | Pamumuno 41, Sanayan 5 → 605 (SYS §15) |
| Training | 100 Bantay, Sanayan L3: 600/300/200, 552 s (SYS §14) |
| Settlement | Order independence (split vs single settle must match — property test); starvation floor 50; Morale 0.9 once; backward clock → 0 credit. *Numeric expected traces must be computed from the written formula by an independent calc; the spec supplies no ready-made trace* |
| Enemy scaling | N(s)/S(s) table stages 1–20; EnemyCmdAttr = 12 + 2.5(s−1); boss multipliers |
| Counter cycle | Adv worked example: Bantay 1.100 / Talim 0.969 / Mamamana 0.920 (Stage 3 example, SYS §16) |
| Battle round | Stage 3 round 1 vector: damage ≈5,523 (28.1%), return ≈2,160 (5.6%), 4-round win, ≈86.7% HP, ≈347 troops — requires Dakila L30 commander test fixture, Sibat, skills ignored, rand=1.00 (SYS §16) |
| Three-star | Boundary cases from the rule: win/≥60%/≤6 rounds |
| Determinism | Same seed ⇒ identical log (internal property; no external golden) |
| Campaign progression | Sequential unlock; chapter KL gates; Stage 1 = 75 troops S 1.00 |
| Save/load | Round-trip equality; corrupt text rejected |
| Offline credited time | Cap L1 = 8.5 h (derived from formula); production credited only for the credited window; consumption window same (SYS §7, §27) |
Tests inside the Artifact: all of the above. Production-only: hash ring, migrations, crash recovery, real clock.

## 8. Remaining blockers before Artifact implementation
1. **Decision on the commander dependency (§3)** — required.
2. Approval of the placeholder list (§5), especially wounded-troop deployability and boss skill treatment.
3. Decision on whether Sweep/daily index is in release 1 (needs test-clock index).
4. Acceptance that battle determinism has no external golden (PRNG order PARTIAL).
5. Not blockers: hero progression, missions, equipment.

## 9. Recommended implementation sequence (after approval)
1. Data + rules + self-tests (costs, production, caps, ArmyCap, training).
2. Settlement + test clock + offline tool.
3. Population/starvation.
4. Minimal commander + battle sim + stages + rewards (+ Sweep if approved).
5. Save/export/import; UI shell; playtest; export vectors for production.

## 10. Recommendation
**Not ready to build as originally proposed; ready once you decide §3 and approve the §5 placeholders.** With a minimal fixed commander (Option A), the first release is faithful for resources, buildings, population, troops, settlement and the battle formulas that are VERIFIED; PARTIAL items are disclosed rather than invented. No implementation is authorized by this report.
