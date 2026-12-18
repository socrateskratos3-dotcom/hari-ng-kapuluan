# HARI NG KAPULUAN — PHASE 1A VALIDATION REPORT
*Validation of SYSTEMS_SPECIFICATION.md (SYS), GAME_BIBLE.md (BIB), UI_UX_BLUEPRINT.md (UI). No canon was changed. Nothing here is implemented game code.*

## 0. Method and Limits (read first)

| Item | Detail |
|---|---|
| Sources | The three docs only (the versions authored earlier in this session; not re-read from disk). Section refs like SYS §16 point to them. |
| Tools | Throwaway Python scripts in the session scratchpad (outside the project): a battle simulator transcribing SYS §14–16, an economy stepper transcribing SYS §2–7. Their output reproduced the doc's worked example exactly (round 1: 5,304 / 2,168 damage). |
| Economy sim assumptions (**mine, not canon**) | 5-min steps; production goes straight into stock (see missing item M1); greedy build policy that rushes Bahay-Hari; **no** advisors, Ruler perks, decrees, troops or trade. Play styles = how often the player opens the game: *earliest* = continuously, *normal* = 3×/day (08:00, 13:00, 21:00), *slow* = 1×/day. Offline cap `8h + 0.5h×KamaligL` applied (SYS §4). |
| Battle sim assumptions (**mine**) | Enemy commander attributes feed `CmdATK/CmdDEF` (doc is silent); fractional troop counts; Sibat unless stated; skills ignored unless stated; "comfortable win" = win with ≥ 40% own HP left (my yardstick, not in the docs). |
| Hero-level scenarios | *Cap* = level `5×KL` (optimistic). *XP-limited* = `min(5×KL, 5+2×(KL−1))`, a scenario derived from the Aral supply estimate in §1.5, **not** a documented value. |
| Not validated | Hero equipment/stars/skills in full, expeditions' long-run yield, Hatol, dynasty, events — no numbers exist to test them (§4 Missing). |

---

## 1. TASK 1 — ECONOMY VALIDATION

### 1.1 Building progression (sim, no military spending)

| Play style | KL2 | KL3 | KL5 | KL7 | KL8 | KL10 | Binding constraint |
|---|---|---|---|---|---|---|---|
| Earliest (continuous) | day 0 | 1.0 | 3.9 | 6.7 | 8.8 | **15.3** | **Ginto** blocked Bahay-Hari at 1,894 checks; Kahoy only 7 |
| Normal (3×/day) | 0.3 | 2.9 | 9.9 | 16.6 | 20.0 | **27.5** | **Builder idle between check-ins** (no resource block at all) |
| Slow (1×/day) | 0.5 | 8.5 | 29.5 | 49.6 | 59.7 | not by day 60 (KL8) | Check-ins + offline cap |

- SYS §2 targets: casual KL10 ≈ Day 30 ✔ (27.5); hardcore ≈ Day 12 ✘ (15.3 *before* advisors/RL perks/decrees, which add up to ~+30–45% output, so ≈ 12–13 is plausible — **not** proven).
- Whole-kingdom building bill (L1→L10, all 10): Palay 12.1k · Kahoy 76.3k · Bakal 8.9k · Ginto 48.6k. Build time ≈ 137 h of builder time (Bahay-Hari 29.8 h; ≈ 11.9 h per other building).
- 60-day production (normal): Palay 425k · Kahoy 329k · Bakal 185k · Ginto 187k. **Buildings consume ≈ 3% of Palay, 23% of Kahoy, 5% of Bakal, 26% of Ginto.**

### 1.2 Bottlenecks and shortages

| # | Finding | Evidence |
|---|---|---|
| E1 | **Stage 1 (tutorial) cannot be won with starting Bakal.** Beating Stage 1 (75 enemy, S 1.0) needs ≈ 100 Mamamana (= 100 Bakal; 26 Bantay = 52 Bakal and 52 Mamamana both lose). Start Bakal 100; tutorial spends 18 (Sanayan L1) + 30 (Hari L2) leaving 52. No Bakal source exists until Minahan (KL2). | SYS §4/§5/§14/§18; UI §22 steps 3–8. **RESOLVED — see §6.** |
| E2 | Ginto is the only resource that gates the Hari chain in fast play (income before Pantalan/KL3 = tax `0.08×Pop` ≈ 8–10/h). | sim |
| E3 | Normal-play pace is limited by **check-in cadence and timers**, not resources. Slow players reach Chapter 4's KL7 gate on day ~50. | sim |
| E4 | Bahay-Hari L10 = 14.2 h single timer, L9 = 7.5 h: with one builder, a once-a-day player loses up to a full day per late KL. | SYS §2 |

### 1.3 Resources that become irrelevant

| Resource | When | Why |
|---|---|---|
| **Kahoy** | After KL10 | Only remaining sinks: Karakoa 600, repair 3/pt, Bihira/Dakila gear 80/250. |
| **Palay / Bakal** | After KL10 *unless* a large army is trained | Building bill is tiny (3%/5% of production). Only troops (T3 Talim ≈ 21 Palay + 10.5 Bakal each) and gear enhancement (Dakila +10 ≈ 3,300 Bakal/item) matter. A 1,100-T3 army costs ≈ 23k Palay — **more than max storage (16.4k)**, so it must be bought in batches. |
| **Dangal** | After 5 Pacts + 5 Guest Heroes | Passive+missions ≈ 4–5k by day 30 vs ≈ 2.5–3k of defined sinks (pacts 750, guests 750, envoys/festivals ≈ 1k, decrees). Cap `300+50×BulwaganL` reaches 800 idle in the sim. |
| **Perlas** | Always | No sink exists in the MVP (SYS §28). |
| Campaign resource rewards | After ~day 3 | Σ first-clear Ginto = 7,900, Palay/Kahoy = 6,450 each vs 187k–425k production in 60 days (< 2–4%). |

### 1.4 Simulated progression, first 20 campaign stages
Minimum KL needed to beat each stage (Dakila Mandirigma commander + 2 Bihira lieutenants, best Talim army, Sibat, ≥ 40% HP left, `ArmyCap` respected, tier unlocked by Sanayan level = KL, **XP-limited levels**). Days from §1.1. Troop resource costs and training time **not** included.

| Stages | Min KL | Earliest | Normal | Slow |
|---|---|---|---|---|
| 1–4 | 1 | day 0 | day 0 | day 0 |
| 5 (boss) | 2 | 0 | 0.3 | 0.5 |
| 6–7 | 3 | 1.0 | 2.9 | 8.5 |
| 8–10 | 4 | 2.6 | 6.6 | 19.5 |
| 11 | 5 | 3.9 | 9.9 | 29.5 |
| 12 | 6 | 5.1 | 13.4 | 39.5 |
| 13–14 | 7 | 6.7 | 16.6 | 49.6 |
| 15–16 | 8 | 8.8 | 20.0 | 59.7 |
| 17 | 10 | 15.3 | 27.5 | — |
| **18–20** | **not winnable** | — | — | — |

*Stages 1–4 additionally blocked by E1.* With *cap-level* heroes (L = 5×KL) the table improves by 1–3 KL per stage but Stage 20 is still **unwinnable** with any Mandirigma commander (needs ≈ 1,070–1,120 T3 troops; best `ArmyCap` at KL10 = 960).

### 1.5 Hero-progression supply (feeds §1.4)

| Item | Supply (SYS §17, §24, §26) | Demand |
|---|---|---|
| Aral (hero XP) | ≈ 3,000/day from chests + ≈ 10k one-time stage drops + expeditions ≈ **4k/day** | 3 army heroes to L30 = 3 × 79k ≈ 237k (≈ **59 days**); to L40 ≈ 486k |
| Husay Token | chest 40 = 2/day ≈ 60/30 d + achievements 5 (expeditions list none, contradicting SYS §4) | One hero, 3 skills to Lv5 = 225; three heroes = 675 → supply ≈ **10–15%** of demand |
| Panawagan tokens | campaign 56 (16×1 + 4×10) + chests 2/day (60) + weekly 12 + login 4 + achievements ≈ 5 + events ≈ 5 + expeditions ≈ 15 → **≈ 155–160 in 30 d** | SYS §8 text says "campaign ≈ 40, daily 3–4" — both wrong vs §17/§24 |

### 1.6 Exploits and unlimited loops

| # | Severity | Loop | Why it works |
|---|---|---|---|
| X1 | **Critical** | **Sweep**: 3★ stages can be re-run instantly, unlimited, no stamina (SYS §15/§17), with 40% resource reward, ~30% gear drops and Aral drops on each win (repeat-drop rule undefined). | With an over-matched army casualties are tiny: Stage 5 with 300 T3 → 8% losses, dead cost ≈ 397 VU vs repeat reward ≈ 623 VU = **+226 VU per sweep, unbounded**; XP/gear farming is worth more than the VU. At level-appropriate armies it is self-limiting (Stage 12: dead 1,877 VU > reward 1,197 VU). |
| X2 | High | **Clock forward**: a wall-clock jump > 10 min is "offline time, capped" (SYS §27) → each jump grants up to 8–13 h of production/timers; also resets 04:00 missions (chest tokens/Perlas) at will. | Intended as a safety net; works as a skip button. Harmless for pure single-player, but contradicts SYS §28 (convenience purchases would be meaningless) and the future-server plan. |
| X3 | None | **Trade loop**. Round trip at `Eff ≤ 1.10` gains ≈ +10%, but the 1,500 VU/trade and 3,000 VU/slot/day caps bound it to ≈ 300 VU/slot/day vs ≈ 20k VU/day of production. **Not exploitable.** | SYS §21 |
| X4 | None | Gift/Envoy loops: daily caps (+5, +15) hold. | SYS §19 |

---

## 2. TASK 2 — BATTLE VALIDATION
All matchups below use only documented formulas/values (SYS §14–18). T1 stats unless noted.

### 2.1 Structure of the damage formula (the root cause of most findings)
Step 5 distributes damage by HP-pool share, so `Loss_h = n_h × Damage / ΣnHP` — **every group loses the same percentage of its troops regardless of type.** Therefore: composition never changes during a battle; Bantay do not "protect" archers; the counter-cycle affects only damage *dealt*; and DEF only enters through `100/(100+DEF)`, which ranges 0.88–0.95 for all troop stats (DEF 5 → 0.952, DEF 14 → 0.877). **DEF is nearly irrelevant; HP and ATK decide fights.**

### 2.2 Formations (equal 300-troop armies, 35/35/30 mix, hero mods equal)
Result (row vs column; W/L/T): Hanay: T W L · Pader: L T L · Sibat: W W T.
- **Sibat dominates**: beats Hanay (0.34 vs 0.13 HP left) and Pader (0.42 vs 0.08). **Pader loses to everything, including Hanay.** Hanay is only "second best".
- Why: +15% ATK is +15% damage; +15% DEF is ≈ −1.5% damage taken (DefFactor 0.913→0.900).
- Needed troops for the same Stage 12 win (T2, L30): Sibat 480 · Hanay 510 · Pader 530 → a 6% spread: formation is a *minor* decision in PvE but a *dominant-strategy* decision in any mirror (post-MVP PvP).
- Interaction: *Estratehiya* (Pantas Command, formation bonuses ×1.5) makes Sibat +22.5% ATK → Pantas + Sibat compounds (§2.6).
- Skill consequences of weak DEF: *Hasik* (+30% DEF) ≈ −2.5% damage taken; *Daluyong* (enemy DEF −20%) ≈ +2.2% damage; *Panalangin* (+6% DEF) ≈ −0.6%. By contrast *Sugod* is +30% damage for a round and *Tuso* −20% enemy damage. **Panday/Mandaragat actives and Babaylan's passive are effectively null.**

### 2.3 Counter-cycle and composition
Equal troop count (300, no heroes): Talim crushes Mamamana (72% vs 0%, 5 rounds); Bantay narrowly beat Talim (0.49/0.26). Equal **cost** (6,000 VU): Bantay beat Talim (0.68/0.00), Talim beat Mamamana (0.25/0.13), Mamamana beat Bantay (0.42/0.29) → a real rock-paper-scissors **among Bantay/Talim/Mamamana**.
- **Sagwan is strictly dominated**: unit cost 24.5 VU (vs Bantay 14.6, Talim 18.5, Mamamana 12.3) for 11/9/100. At equal cost it loses to all three (0.22/0.63, 0.00/0.67, 0.00/0.85). It also needs Pantalan (KL3). No reason to ever train it.
- Optimal army vs every stage mix (grid-searched, 10%/20% steps) is **100% Talim** at nearly every stage after Stage 3, because `ArmyCap` (troop *count*) binds and Talim has the highest ATK per head. Enemies never adapt, so the counter-cycle becomes cosmetic for the player. At Stage 12 (T2) minimal armies: Bantay 490 · Talim 480 · Mamamana 610 · Sagwan 510 troops, costing 14.3k · 17.8k · 15.0k · 25.0k VU → Bantay is the efficient choice if cost rather than cap binds.

### 2.4 Hero vs troop tier (the "Hero Collection RPG" test)
Minimum troops to win Stage 12 (T2 unless noted):

| Variable | Needed troops | Change |
|---|---|---|
| Hero level 1 → 25 → 50 (`CmdATK` 1.108 → 1.317 → 1.534) | 530 → 490 → 450 | **−15%** |
| Troop tier T1 → T2 → T3 (L30) | 780 → 480 → 300 | **−62%** |
| Active skill *Sugod* | 480 → 460 | −4% |
| Formation Sibat vs Hanay | 480 vs 510 | −6% |

**Troop tier outweighs every hero system combined (levels, stars ×1.4, skills, gear) by ~4×.** Hero power also barely changes outcomes; heroes matter mostly through `Pamumuno` (see §2.6).

### 2.5 Determinism ("predetermined") and time-outs
Stage 8, 420-troop threshold: army at 95% of threshold → win 0%; 98% → 31%; 100% → 95%; 102% → 100% (300 seeded runs, ±5%/round noise). **The whole uncertainty band is ≈ 4% of army size**; the ±5% roll averages out over ≥ 6 rounds. The Battle Prep "Likely win/Close/Risky" label (UI §12) would be nearly perfectly predictive; battles are predetermined by preview, so the engine gives only presentation. Also, equal fights usually run all 10 rounds and are decided by the HP% tie-break (e.g., mirror Bantay 0.55 vs 0.55 at round 10), so ★★★ (≤ 6 rounds) is reachable only against clearly weaker enemies.

### 2.6 Enemy scaling (SYS §18) and army cap (SYS §15)
- Enemy strength proxy `N × S` rises ×15–18 from Stage 2 to Stage 20 (178 → 2,765). Player-side capacity (`ArmyCap = 100 + 10×Pam + 25×SanayanL`) rises ≈ ×3.3 (≈ 285 → 960 at KL10 with a Dakila Mandirigma); the gap is closed only by tier jumps (T2 at KL4, T3 at KL7).
- Resulting **sawtooth**: at each chapter's first KL only the old tier exists (Stage 6–7 at KL3 on T1 needs 310–370 troops vs cap 375 = 83–99%; relief arrives at KL4 with T2).
- Minimum army vs cap at KL10, Stage 20 (boss), T3 Talim, Sibat: Dakila Mandirigma L50 needs ≈ 1,070 vs cap 960 → **unwinnable**; Dakila **Pantas** L50 (cap 1,334) wins with 40% HP at 1,100 and 63% at 1,330; Bihira Pantas (cap 1,147) also wins. **Commander class is decided by `Pamumuno` (cap), not combat.** `10×Pam` makes a Dakila Pantas L50 commander worth ≈ +600 troops over a Karaniwan commander; Mandirigma/Panday cannot command a late army. Stages 18–20 are unwinnable for every Mandirigma/Panday commander at any KL.
- Boss rules (attrs ×1.3, HP ×1.25) add ≈ +25% required troops over a normal stage (visible as a jump at stages 5/10/15/20).

### 2.7 Wounded troops (SYS §15)
75% of losses return after 20 min, 25% die. Stage 12 win (66% HP left): ≈ 51 dead ≈ 1,877 VU of replacement. Meaningful but cheap relative to income (≈ 20k VU/day at KL5), so attrition never limits the player. **Undefined:** whether wounded troops can fight the next battle during the 20-minute recovery (an essential rule for Sweep, X1).

### 2.8 Early-game feasibility (tutorial)
Stage 1: 20 Bantay (UI §22 step 5) → 0% HP left vs enemy 95%. 60 Bantay → loses (0.28 vs 0.55); 80 Bantay → wins (0.54 vs 0.30) — i.e. 160 Bakal, vs the 100 starting Bakal (E1).

---

## 3. TASK 3 — SYSTEM CONSISTENCY

| # | Topic | Conflict / gap | Docs |
|---|---|---|---|
| **K1** | **Marikit's early advisor exception** | UI §22 step 6 assigns Marikit as advisor to the Bulwagan *before* Stage 1; but (a) Bulwagan unlocks at KL2 and costs 90 Ginto + 60 Kahoy (SYS §5); (b) the advisor seat unlocks at KL2 (SYS §13); (c) BIB §14/SYS §8 give H02 *at Stage 1*, i.e. after the step that uses her; (d) the benefit is nil: `(0.05+0.0005)×1.5 = 7.6%` of 2 Dangal/h = +0.15 Dangal/h. The "tutorial seat" exception has no mechanic defined. | UI, SYS, BIB |
| **K2** | **KL7–8 campaign progression** | Recommended level `min(50, 2×stage)` (SYS §17) vs level cap `5×KL` (§2/§10): Stage 5 (rec L10) needs KL2 though gated KL1; Stages 8–10 (L16–20) need KL4 (gate KL3); 13–15 (L26–30) need KL6 (gate KL5); **18–20 (L36–40) need KL8 (gate KL7; level cap at KL7 = 35).** Combined with §2.6, Stages 18–20 are infeasible for most commanders. KL8 also adds advisor seat 3 only; the SYS §2 table has no KL8 content tied to the campaign. | SYS §2/§10/§17 |
| **K3** | **Amihan trade bonus** | (a) BIB §6 makes Dangal Amihan's specialty; SYS §21 gives Amihan "flat Spec 1.05" — not stated *when* it applies (every purchase? only non-specialty?). (b) `Eff` is capped at 1.10: Spec 1.20 is clipped to 1.10 in nearly every case (Pantalan L10: 1.0 × 1.2 → 1.10; Ugnayan +50 pushes more over the cap), so specialty trades yield at most +10% while Amihan's 1.05 is never clipped → Amihan is *better* for non-specialty purchases and worse for specialty ones. (c) The Amihan **Founding Tradition** (+8% Dangal) gives +0.16 Dangal/h (L1) to +0.71 Dangal/h (L10); other traditions give ≈ 30–53 VU/h at L10 (Palay 32, Kahoy 30, Bakal 35, Ginto 53). Parity needs 1 Dangal ≈ 40–75 VU — **Dangal has no VU value** (non-tradeable). | SYS §3/§4/§21, BIB §6 |
| **K4** | **120-summon guarantee and pity** | (a) Alamat pity (80) and Choice (120) overlap; after the first Alamat the pity may return the *same* Alamat (2-hero pool) — no "unowned first" rule. (b) "Choice once" — once per account or per 120? (c) Do Alamat pulls reset the Dakila counter? (assumed yes). (d) SYS §8 states "≈150 pulls to complete the roster": simulated mean **133** (p50 118, p90 213, p99 353) without Choice; **106** (p90 120, p99 184) with a Choice that takes the rarest missing hero. (e) Token supply is ≈ 155–160/30 d but 56 of them come from campaign (late); Choice at pull 120 is realistically ≈ day 25–30. (f) H01/H02 are in the summon pool though given free (guaranteed duplicate noise). (g) Starting 3 tokens permit only ×1; UI offers ×10. | SYS §8, UI §7 |
| **K5** | **Dangal non-tradeable** | Consistent as a rule (SYS §4/§21; UI Trade shows 5 resources without exclusion). Gaps: no VU value; no decree table (cost/duration/cooldown) — only "Pista ng Ani decree +25% Palay" is mentioned, and **"Pista ng Ani" is also the name of the event (SYS §25)**; Hatol reward values are undefined; campaign gives no Dangal; Dangal sink ends after Pacts/Guests (§1.3). | SYS §4/§6/§19/§20/§25 |
| K6 | Unlock tables | SYS §2 KL4 row says "Trade slot 2 availability (via Pantalan L5)" but Pantalan L5 needs KL5; Karakoa/Open Sea (Pantalan L6) need KL6; T2/T3 troops (Sanayan L4/L7 → KL4/KL7) are missing from the unlock table. | SYS §2/§14/§21/§22 |
| K7 | Undefined spending/sources | Husay supply vs demand (§1.5); Perlas has no sink; Alaala fragments' only sinks are star-ups; Bakal for Dakila gear craft (500) needs Pandayan L8 = KL8. | SYS §4/§10–12/§28 |
| K8 | Tutorial mechanics | UI step 4 "first free completion" — no instant-complete mechanic exists in SYS. Step 11 assumes missions (KL2) and free summons. | UI §22 |
| K9 | Production model | UI has "Collect all" + mission "Collect production" implying per-building output to collect; SYS §4/§6 add production straight to stock with an offline cap; overflow rules and whether uncollected output sits in the building are undefined. | UI §2, SYS §4/§6/§24 |
| K10 | Battle rules unspecified | Enemy commander attribute usage; enemy tiers/skills; ★★ "60% HP" basis; wounded availability; rounding; Sweep casualty rule. | SYS §16–18 |
| K11 | Class/identity | BIB makes classes equally weighted; SYS §9/§15 makes `Pamumuno` (commander cap) dominant, and the DEF-based class skills are null (§2.2). | BIB §13, SYS §9/§11/§15 |

Consistent (checked, no conflict): canonical names across all docs (resources, buildings, troops, classes, attributes, factions, formations); roster counts (8/6/4/2, 4 per class); MVP scope counts; Bahay-Hari cost table vs formula; production table vs `90×1.18^(L−1)`; unlock of Daily Missions/Diplomacy/Dynasty KL2/3/4 in UI and SYS.

---

## 4. TASK 4 — RECOMMENDATIONS

### 4.1 Critical (block prototype)
| ID | Problem | Why critical |
|---|---|---|
| C1 | Stage 1 unwinnable on starting Bakal (E1) | Soft-lock at minute 5 |
| C2 | Stages 18–20 unwinnable for Mandirigma/Panday commanders; stage 20 only via Pamumuno-heavy commander at L50 (§2.6) | Campaign cannot be completed as designed |
| C3 | Unlimited Sweep with farmable drops (X1) | Breaks every resource/XP scarcity assumption |
| C4 | Troop tier >> hero power (~4×) and commander chosen purely by `Pamumuno` (§2.4/§2.6) | Undermines the "Hero Collection RPG" pillar |

### 4.2 High priority
H1 Pader dominated, Sibat dominant; DEF-based skills null (§2.2) · H2 Sagwan dominated (§2.3) · H3 Hero XP supply ≈ 4k/day vs ≈ 237k demand; Husay ≈ 10–15% of demand (§1.5) · H4 Marikit exception (K1) · H5 KL gates vs recommended levels (K2) · H6 Amihan trade/tradition parity and the `Eff` cap swallowing bonuses (K3) · H7 Battles are deterministic by preview (§2.5) · H8 Clock-forward skip (X2) · H9 Pity/Choice ambiguities and the SYS §8 "≈150" claim (K4).

### 4.3 Minor
Unlock table gaps (K6) · Pista ng Ani name collision (K5) · token-budget text mismatch (§1.5) · Kahoy/Palay/Bakal irrelevance after KL10 (§1.3) · storage cap < T3 army cost · campaign resource rewards negligible after day 3 · Dangal late-game idle · "free completion" and summon-×10 with 3 tokens (K4/K8) · H01/H02 in summon pool.

### 4.4 Missing information (not invented)
| ID | Missing parameter |
|---|---|
| M1 | Production accrual model (stock vs in-building output; overflow) |
| M2 | Decree table (names, Dangal cost, duration, cooldown) |
| M3 | Hatol catalogue and reward magnitudes; Dangal value in VU |
| M4 | Wounded availability; troop release; Sweep casualty/drop rule |
| M5 | Enemy commander modifier usage, enemy skills, tiers; star-basis for ★★ |
| M6 | Equipment drop tables beyond "≈30% / 8% / boss"; Dakila craft source before KL8 |
| M7 | Husay/Perlas sources & sinks; Aral drop on repeats |
| M8 | Starting troops/militia; how tutorial grants time skips |
| M9 | Rounding/tick rules; clock-tamper policy details |
| M10 | Dangal-specialty meaning for Amihan trade |

### 4.5 Proposed adjustments (none applied; each needs approval — see §4.6)
Test status: **T** = tested in the simulator; **A** = analytic only; **U** = untested design proposal.

| ID | Proposal | Reason | Gameplay impact |
|---|---|---|---|
| A1 (C3) | **Sweep allowance**: e.g., 10 sweeps/day total (+ all drops/XP only on the first 5), resources at 40% | Closes X1 without adding stamina **U** | Bounded farming; adds one daily limit counter in UI §11/§13 |
| A2 (C1) | **Tutorial starter militia** (grant 60 Bantay-equivalents free) or lower Stage 1 `N` to ≈ 40 and tutorial trains Mamamana (1 Bakal) **U/A** | Stage 1 linear in `N` at S=1 | Removes soft-lock; no change to other stages |
| A3 (C2) | `N(s)=150×1.10^(s−1)`, `S(s)=1+0.05(s−1)`, `ArmyCap = 150 + 5×Pam + 50×SanayanL` **T** | Under XP-limited levels every stage 1–19 is winnable by KL ≤ 7–8 with either commander; Stage 20 at KL9 for a Dakila Mandirigma commander (not winnable for Karaniwan) | Late stages cheaper by ≈ 36% in enemy strength; Pam coefficient halved so class choice matters less; ArmyCap at KL10 ≈ 955 (≈ unchanged) but grows faster early |
| A4 (C4) | Raise hero influence: `CmdATK/CmdDEF` coefficient 0.0015 → 0.003 **A** | Hero ATK spread L1→L50 changes from ×1.38 to ×1.70; tier ×2.5 remains larger but heroes matter | Larger power swing from gacha; re-check Stage targets (needs sim) |
| A5 (C4/H1) | Re-scope `Pamumuno` in the cap: use a *fixed* cap per Sanayan level and give commanders a smaller `Pam` bonus (≤ 25% of cap) **U** | Stops class from being decided by cap | Mandirigma/Panday viable commanders |
| A6 (H1) | Formations: Pader/Sibat as *incoming-damage* modifiers. Extremes tested: Pader ATK ×0.9 / incoming ×0.80, Sibat ATK ×1.15 / incoming ×1.15 → **Pader dominates** (beats Hanay 0.40/0.25 and Sibat 0.36/0.19); current values → **Sibat dominates**. Neutral point lies between, e.g. Pader incoming ×0.88–0.90, Sibat incoming ×1.10 **T (extremes) / U (final)** | DEF is nearly irrelevant (§2.1); lowering the DEF constant 100→40→25 did **not** fix Pader (**T**) | Three-way formation choice; needs one more tuning pass |
| A7 (H2) | Sagwan: cut cost to ≈ 15–17 VU (e.g., 6/3/1/0) **or** raise stats ~+60% **U** | Currently loses to all at equal cost (**T**) | Makes the 4th troop usable; re-run equal-cost matrix |
| A8 (H3) | Triple Husay sources (e.g., chest 40 → 6, expeditions 1–2, Stage-boss 5) or cut skill cost to 2/4/8/16 **U**; Aral: roughly double chest/expedition supply or `XP_to_next = 25×L^1.5` **A** (to L30 cumulative 49k) | Supply ≈ 10–15% / 59 days | Skills/levels become reachable in the 30-day target |
| A9 (H5) | Align gates and rec levels: either raise chapter gates to KL2/4/6/8 **or** recompute rec level as `min(2s, 5×gateKL+5)` **U** | K2 | Clear unlock table; removes the soft KL8 block |
| A10 (H6) | Amihan tradition: replace +8% Dangal with +8% **trade `Eff` cap** or assign a Dangal VU (≈ 50) and state Spec 1.05 applies to non-specialty buys only; raise `Eff` cap to 1.20 so Spec/Ugnayan/Pantalan remain meaningful **A** | K3 | Amihan parity (+30–50 VU/h-equivalent); trade becomes a real lever (still bounded by volume caps, X3) |
| A11 (H7) | Add variance: per-round roll ±12% and/or crit chance; or widen preview ranges **U** | §2.5 (4% band) | Real chance of upset; preview honest |
| A12 (H8) | Treat forward jumps as offline only if the app was closed; cap total "jump" credit to 24 h/day; define mission reset on a monotonic counter **U** | X2 | Restricts skipping; no network needed |
| A13 (H9) | Pity rules: "Alamat pity prefers unowned heroes"; Choice available once per account at pull 120, counter keeps running; update SYS §8 to "mean ≈ 133 (106 with Choice)" **T** | K4 | Predictable acquisition; honest claim |
| A14 | Define Dangal sinks post-Pact (e.g., Dangal gifts to raise Ugnayan above 50, festival chains), campaign Dangal rewards, Perlas sink (cosmetics) **U** | §1.3 | Keeps Dangal/Perlas relevant |
| A15 (K1) | Move the advisor tutorial after Bahay-Hari L2 and Bulwagan L1; Marikit is received at Stage 1 first. Delete the "tutorial seat" exception **U** | K1 | Matches canon; zero special-casing |

### 4.6 Decisions requiring your approval
1. **Sweep policy** (A1): daily cap, ticket system, or remove Sweep from MVP?
2. ~~**Tutorial/Stage 1** (A2)~~ — **DECIDED (the user's "Decision 1"): one-time Bakal grant; see §6.** Remaining items stay open.
3. **Enemy scaling and `ArmyCap`** (A3/A5): adopt the tested values, or keep canon and accept Stages 18–20 as a "Pantas-commander-only" endgame?
4. **Hero vs tier weight** (A4): raise hero influence, lower tier multipliers (T2 ×1.4, T3 ×1.9 — *untested*), or leave troop tier dominant?
5. **Formation/DEF redesign** (A6) and **Sagwan** (A7).
6. **Progression supply** (A8): which of the Aral/Husay options.
7. **Gates vs recommended levels** (A9).
8. **Amihan tradition/trade rule and the `Eff` cap** (A10).
9. **Randomness level** (A11): is a near-deterministic battle acceptable for the MVP?
10. **Clock-tamper policy** (A12): accept for single-player or restrict now?
11. **Pity/Choice wording and token budget** (A13).
12. **Marikit exception** (A15): remove or define it.
13. **Dangal/Perlas sinks** (A14) and the missing parameters M1–M10.

---

## 5. Files, Work Performed
| Item | Detail |
|---|---|
| Documents inspected | `docs/GAME_BIBLE.md`, `docs/SYSTEMS_SPECIFICATION.md`, `docs/UI_UX_BLUEPRINT.md` (from session memory of the versions written/edited in Phase 1) |
| New project file | `docs/PHASE_1A_VALIDATION_REPORT.md` (this file only) |
| Scratch files (outside project, session scratchpad) | `bs.py` (battle), `hero.py` (hero attributes), `eco.py` (economy): analysis scripts, not game code; not published |
| Estimated work | ≈ 9 tool runs: ~25 battle experiments (≈ 6,000 seeded battles), 3 economy runs of 60 simulated days each, 20,000-run summon simulation; no packages installed; no subagents; no assets; no changes to existing docs |

*Stopped after the report. Phase 2 not started.*

---

## 6. Decision Log

### Decision 1 — Stage 1 Bakal softlock (APPROVED: Option 3, one-time tutorial Bakal grant)

**Decision.** Add **Founders' Salvage: +150 Bakal, once**, granted when the first Sanayan build completes (also if the tutorial is skipped). No premium currency, no KL2 building, no waiting. Stage 1 is won with the tutorial army **40 Bantay + 40 Talim**. Documents updated: SYS §4 (grant), §5 (tutorial instant completion), §27 (save flag `flags.founderSalvageGranted`); UI §22 (steps 3–5 + rules); BIB §7 (lore source).

**Correction to my earlier finding (E1).** The "100 Mamamana" figure came from a test with Marikit as lieutenant and Sibat, neither available before Stage 1 (H02 arrives at Stage 1; Sibat unlocks at KL2). Re-run with the real set-up (Bagwis L1 alone, Hanay, enemy 75 troops, S 1.0):

| Army (win, ≥ 40% HP left) | Troops | Cost P / K / B / G |
|---|---|---|
| Mamamana only | 98 (win) / 108 | 540 / **432** / 108 / 0 |
| Bantay only | 72 | 432 / 216 / 144 / 0 |
| Talim only | 73 / 81 | 486 / 0 / 243 / 81 |
| **40 Bantay + 40 Talim (chosen)** | **80** (≥ 75 needed) | **480 / 120 / 200 / 40** |

**Mamamana is not usable for Stage 1:** it needs 392–432 Kahoy, but only 228 Kahoy remain after the Sanayan. A Bakal-only grant cannot fix that, so the tutorial army is Bantay + Talim (Kahoy-light), which also keeps the 150 Kahoy that Bahay-Hari L2 needs. This deviates from the "Mamamana requirement" wording but meets the stated goal (win Stage 1 from guaranteed resources only).

**Resource ledger (simulated sequence)**

| Step | Palay | Kahoy | Bakal | Ginto |
|---|---|---|---|---|
| Start (canon) | 500 | 300 | 100 | 200 |
| Sanayan L1 (0/72/18/36) | 500 | 228 | 82 | 164 |
| **Founders' Salvage +150 Bakal** | 500 | 228 | **232** | 164 |
| Train 40 Bantay + 40 Talim (480/120/200/40) | 20 | 108 | **32** | 124 |
| Stage 1 first-clear (+85/+85/0/+110) | 105 | 193 | 32 | 234 |
| Bahay-Hari L2 (0/150/30/100) | 105 | 43 | **2** | 134 |

- Bakal remaining after Stage 1 preparation: **32** (≥ 30 reserved for Bahay-Hari L2, the gate to Minahan). Bakal after Hari L2: 2; Minahan L1 costs 0 Bakal, so the Bakal economy then starts.
- **Stage 1 outcome (1,000 seeded runs, ±5%/round):** win rate **100%**, mean HP left **47.4%** (minimum 45%), 10 rounds; ≈ 42 troops lost = 32 wounded (back in 20 min) + 11 dead. Army cap at KL1 = 205 ≥ 80 ✔. Palay slack is small (20 left; food 20/h, production 90/h — no starvation).
- No premium currency, KL2 building or waiting is needed. The only timers (Sanayan 1 min, training 9.3 min) are removed by the tutorial-only instant completion, which makes the previously undefined "first free completion" (UI step 4) a defined one-time rule.

**One-time / exploit check.** Granted by a boolean save flag set in the same transaction as the Bakal; not part of any mission/event/reward table. A "Reset game" creates a new save (legitimate fresh start). Import code restores the flag. Risk accepted: editing the local save can reset the flag (same as any local save edit; consistent with X2 policy, still open).

**Impact on progression / starting advantage**
- 150 Bakal ≈ 3.75 h of Minahan L1 ≈ 375 VU; against 185k Bakal produced in 60 days (normal play) ≈ 0.08%. It is fully consumed by the tutorial (net Bakal after Hari L2 = 2 vs a hard stop before). Economy sim re-run: normal-play KL10 still day **27.5**; Bakal never blocks the Hari chain, so the KL timeline is unchanged. No starting advantage.
- **Side-effects found (not fixed; each needs a later decision):**
  1. *Stage 2 right after Stage 1.* With ≈ 69 surviving troops and Bagwis L2 + Marikit, Stage 2 needs ≈ 169–191 troops (e.g., 50/50 mix: 177). Extra ≈ 108 troops cost ≈ 642 Palay / 160 Kahoy / **267 Bakal** / 53 Ginto → ≈ **6.7 h of Minahan L1** and ≈ **8–9 h of Palay** (production 90/h − food 20/h). Stage 2 is therefore a ~8-hour production gate even with the grant.
  2. *Hari-first order.* If a skipping player upgrades Bahay-Hari L2 before training, Bakal left = 202 (enough for 200) but Kahoy left = 78 (< 120 for the army) → ≈ 35 min Kahoy wait (no hard lock).
  3. *Over-spending Bakal before Hari L2* (e.g., training 100 Talim = 300 Bakal) still re-creates the lock. Mitigation added only as a **UI warning** (UI §22), not a hard rule; a stronger guard is a future decision.
  4. Training 80 troops costs 480 of the 500 Palay; Palay-light is not possible without a second grant (kept out of scope).

**Status:** Decision 1 closed. Other decisions (§4.6) remain open; K1 (Marikit ordering) is untouched, so UI step 6 still precedes Stage 1.
