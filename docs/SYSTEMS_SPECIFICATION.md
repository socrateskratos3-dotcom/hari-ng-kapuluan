# HARI NG KAPULUAN — SYSTEMS SPECIFICATION
*Phase 1 · v0.1 · Planning only. All numbers are **initial balancing assumptions**, not final — see §30 for what must be playtested.*

Names, lore, factions: [GAME_BIBLE.md](GAME_BIBLE.md). Screens: [UI_UX_BLUEPRINT.md](UI_UX_BLUEPRINT.md). Evidence tags **[F]** (fiction/mechanic), **[I]**, **[H]** as in Bible §0. **All mechanics here are [F]** unless stated.

**Conventions:** `L` = level; `KL` = Kingdom Level; `RL` = Ruler Level; time uses UTC epoch seconds in data; "per hour" values accrue continuously and are credited by fixed 5-minute settlement steps (§7, Decision 14 §13). All values live in data files, never hard-coded.

---

## 0. MVP Scope (locked)

| Item | MVP |
|---|---|
| Settlement | 1 (Dalisay) |
| Buildings | **10**: Bahay-Hari, Palayan, Kahuyan, Minahan, Pandayan, Pantalan, Kamalig, Tahanan, Sanayan, Bulwagan (one instance each) |
| Heroes | **20** (Bible §14) |
| Primary resources | **5**: Palay, Kahoy, Bakal, Ginto, Dangal |
| Secondary items | Perlas (premium, earnable), Panawagan Token, Aral, Husay Token, Alaala Fragments |
| Troops | **4**: Bantay, Talim, Mamamana, Sagwan (tiers T1–T3) |
| Campaign | **20 stages**, 4 chapters, 1 storyline |
| Mode | Single-player, offline-capable, local save/load |
| Excluded from MVP | Real-money purchases, ads, PvP, alliances, server, multiple settlements, Historical Legends heroes |

---

## 1. Player Progression

Two tracks:
- **Kingdom Level (KL)** 1–10 = level of Bahay-Hari (§2). Gates content.
- **Ruler Level (RL)** 1–30 (XP track). Gives small, permanent perks.

`XP_to_next(RL) = 80 × RL^1.5` → RL1: 80 · RL5: 894 · RL10: 2,530 · RL20: 7,155 · RL29: 12,493. Cumulative to RL20 ≈ 50,000 XP.

| Source | Ruler XP |
|---|---|
| Building/upgrade completed | 10 × new level |
| Campaign stage first clear | 40 + 10 × stage |
| Campaign repeat win | 10 |
| Daily mission | 30 each (granted on Claim, with 20 activity points; §24) |
| Expedition (success) | 20 / 40 / 60 (coastal/strait/open sea) |
| Summon | 5 each |
| Achievement | 100 |

**RL perks:** +0.5% to all production per RL (max +15% at RL30); **RL10:** second builder (free). No other RL perks in MVP (prevents power stacking; expedition slots come from Pantalan, §22).
Target: ~1,000 XP/day → RL≈20 by Day 30. *Playtest.*

## 2. Kingdom Level Progression

`KL = Bahay-Hari level` (start 1, max 10). **Rule:** any building's level ≤ KL. **Bahay-Hari upgrade to L requires ≥2 other buildings at level ≥ L−1.**

**Bahay-Hari cost (growth 1.6):** `Cost_L = Base × 1.6^(L−2)`, `Time_L = 5 min × 1.9^(L−2)`.

| To L | Kahoy | Bakal | Ginto | Time |
|---|---|---|---|---|
| 2 | 150 | 30 | 100 | 5 min |
| 3 | 240 | 48 | 160 | 9.5 min |
| 4 | 384 | 77 | 256 | 18 min |
| 5 | 614 | 123 | 410 | 34 min |
| 6 | 983 | 197 | 655 | 65 min |
| 7 | 1,573 | 315 | 1,049 | 2.1 h |
| 8 | 2,517 | 503 | 1,678 | 3.9 h |
| 9 | 4,028 | 805 | 2,685 | 7.5 h |
| 10 | 6,443 | 1,289 | 4,295 | 14.2 h |

**Unlocks by KL**

| KL | Unlocks |
|---|---|
| 1 | Palayan, Kahuyan, Tahanan, Kamalig, Sanayan; T1 troops; formations Hanay, Pader; Campaign Ch.1 |
| 2 | Minahan, Pandayan, Bulwagan; formation Sibat; advisor seat #1; Daily Missions, Hatol (petitions) |
| 3 | Pantalan (trade, expeditions, Sagwan); Campaign Ch.2; Diplomacy |
| 4 | Dynasty: first heir event; Trade slot 2 availability (via Pantalan L5) |
| 5 | Campaign Ch.3; advisor seat #2 |
| 7 | Campaign Ch.4; second heir event |
| 8 | Advisor seat #3 |
| 9 | Third heir event |
| 10 | Max hero level 50; Endgame council |

Level cap for heroes: `min(50, 5 × KL)`.

**Target pacing (casual, 3 sessions/day):** Day 1 KL2 · Day 3 KL3 · Day 7 KL5 · Day 14 KL7 · Day 21 KL9 · Day 30 KL10 + Stage 20. Hardcore ≈ 12 days. *Playtest.*

## 3. Founding Tradition (one-time choice at start)

| Tradition (faction) | Bonus | Starting Ugnayan |
|---|---|---|
| Ilaya | +8% Ginto production | +10 Ilaya |
| Dagat-Pulo | +8% Kahoy production | +10 |
| Hagdanan | +8% Palay production | +10 |
| Kasultanan | +8% Bakal production | +10 |
| Amihan | +8% Dangal production | +10 |

Purpose: replay variety and cultural introduction; the bonus is deliberately small (the 8% term is one additive component in §5).

## 4. Resource Economy

| Resource | Start | Cap | Produced by | Main sinks |
|---|---|---|---|---|
| **Palay** | 500 | storage | Palayan | Troop training/upkeep, population food, Tahanan/Kahuyan construction |
| **Kahoy** | 300 | storage | Kahuyan | All construction, ships, repair |
| **Bakal** | 100 | storage | Minahan | Troops, equipment, building upgrades |
| **Ginto** | 200 | storage | Pantalan (+Tahanan tax) | Upgrades, gifts, crafting, trade |
| **Dangal** | 20 | `300 + 50 × BulwaganL` | Bulwagan (+missions/events/Hatol) | Diplomacy, decrees, guest heroes |
| Perlas | 50 | 99,999 | Achievements, events (earnable) | Cosmetics, convenience (post-MVP) |
| Panawagan Token | 3 | 999 | Missions, campaign, events | Hero summons (grants above 999 are discarded: `min(amount, 999 − balance)` credited; Decision 15) |
| Aral | 0 | — | Missions, expeditions, stage drops | Hero XP (Small 100 / Medium 500 / Large 2,500 XP) |
| Husay Token | 0 | — | Missions, expeditions, events | Skill upgrades |
| Alaala Fragments | 0 | per hero | Duplicate heroes, expeditions, guest heroes | Hero star promotion |

**Storage:** `Cap = 1,500 (base, Palay/Kahoy/Bakal/Ginto) + KamaligBonus`, `KamaligBonus = 1,000 × 1.35^(L−1)` (L1 1,000 · L5 3,323 · L10 14,900). Overflow is lost (production stops at cap). **With no Kamalig built (level 0), `KamaligBonus = 0` and `Cap = 1,500`** (approved: `DECISION_22_KAMALIG_L0_STORAGE_CAP.md`).
**Offline cap:** `8 h + 0.5 h × KamaligL` (L10 = 13 h). Offline production = hourly rate × min(elapsed, cap), settled in 5-minute steps (production before consumption; §7).
**Credited offline duration (Decision 12/13):** `credited = min(elapsed, offlineCap)`. Production of every resource that is produced per hour (Palay, Kahoy, Bakal, Ginto incl. Tahanan tax, Dangal) is credited **only** for the credited duration; time beyond the cap produces nothing. The same credited duration also bounds food consumption and army upkeep (§7, §27); within each 5-minute settlement step production is applied before consumption (net amount; Decision 14 §13). Production formulas and values are unchanged.
**Trade valuation (Value Units, VU):** Palay 1.0 · Kahoy 1.2 · Bakal 2.5 · Ginto 5.0 · Dangal *not tradeable*. Used for trade (§21) and balancing: *1 VU ≈ 1 Palay of effort.*
**Founders' Salvage (one-time tutorial grant):** **+150 Bakal**, granted automatically when the first Sanayan build completes (whether or not the tutorial is skipped). Guarded by save flag `flags.founderSalvageGranted`; never repeatable (not an event, mission or reward-table item). Purpose: Stage 1 needs ≈ 200 Bakal of troops (§14) while the only Bakal source (Minahan) unlocks at KL2 — see PHASE_1A_VALIDATION_REPORT §6.

## 5. Building Construction and Upgrades

Single builder queue (second at RL10). Cancel refunds 80%. Max level 10 (≤ KL).

`Cost(L) = Base_L2 × g^(L−2)` (L≥2; g=1.45 unless noted) · `BuildCost(L1) = 0.6 × Base_L2` · `Time(L) = T0 × 1.9^(L−2)` min (L1 time = 0.5 × T0).

| Building | KL | L2 base cost (Palay/Kahoy/Bakal/Ginto) | T0 (min) | Function |
|---|---|---|---|---|
| Bahay-Hari | pre-built | see §2 (g=1.6) | 5 | KL; housing; heir events |
| Palayan | 1 (pre-built) | 0/100/0/40 | 2 | Palay |
| Kahuyan | 1 (pre-built) | 80/50/0/40 | 2 | Kahoy |
| Minahan | 2 | 0/120/0/60 | 2 | Bakal |
| Pandayan | 2 | 0/120/40/80 | 2 | Equipment craft/enhance; T2+ gear |
| Pantalan | 3 | 0/160/20/100 | 2 | Ginto, trade slots, ships, expeditions |
| Kamalig | 1 | 0/100/0/40 | 2 | Storage; offline cap |
| Tahanan | 1 (pre-built) | 120/100/0/40 | 2 | Housing; tax |
| Sanayan | 1 | 0/120/30/60 | 2 | Troop training, army cap, wounded care |
| Bulwagan | 2 | 0/100/0/150 | 2 | Dangal, advisor seats, Royal Council |

Example — Palayan L4→L5: Kahoy `100 × 1.45³ = 305`, Ginto `40 × 1.45³ = 122`, time `2 × 1.9³ = 13.7 min`; gain `90 × (1.939 − 1.643) = +26.6 Palay/h` → payback ≈ 18 h of own gain (excluding value of Ginto). *Costs grow ×1.45 vs output ×1.18 per level, so late upgrades pay back slower by design (soft cap).*
Starting state: Bahay-Hari L1, Palayan L1, Kahuyan L1, Tahanan L1; Kamalig/Sanayan buildable immediately (tutorial builds Sanayan first). **Tutorial only:** the first Sanayan build and the first training batch (80 troops) complete instantly; this is the only instant-completion in the MVP.

## 6. Resource Generation

`Production/h = Base × 1.18^(L−1) × (1 + A + F + R + D)` — bonuses are **additive** inside the bracket (cap total +100%).

| Building | Base/h | A (advisor) | F (Founding) | R (Ruler perk) | D (decree) |
|---|---|---|---|---|---|
| Palayan | 90 Palay | ✔ | Hagdanan 8% | 0.5% × RL | Pista ng Ani +25% |
| Kahuyan | 70 Kahoy | ✔ | Dagat-Pulo 8% | ✔ | — |
| Minahan | 40 Bakal | ✔ | Kasultanan 8% | ✔ | — |
| Pantalan | 30 Ginto | ✔ | Ilaya 8% | ✔ | — |
| Bulwagan | 2 Dangal | ✔ | Amihan 8% | ✔ | — |
| Tahanan (tax) | `0.08 × Pop` Ginto | ✔ | — | ✔ | — |

Level multiplier: L1 1.00 · L2 1.18 · L3 1.39 · L4 1.64 · L5 1.94 · L6 2.29 · L7 2.70 · L8 3.19 · L9 3.76 · L10 4.44.

**Base production per hour (no bonuses):**

| L | Palay | Kahoy | Bakal | Ginto (Pantalan) | Dangal |
|---|---|---|---|---|---|
| 1 | 90 | 70 | 40 | 30 | 2.0 |
| 3 | 125 | 97 | 56 | 42 | 2.8 |
| 5 | 175 | 136 | 78 | 58 | 3.9 |
| 7 | 243 | 189 | 108 | 81 | 5.4 |
| 10 | 399 | 310 | 177 | 133 | 8.9 |

**Example:** Palayan L5 with Dakila advisor L30 on affinity (A=14.25%), RL12 (R=6%), Hagdanan tradition (F=8%), Pista ani decree (D=25%): `174.5 × (1 + 0.1425 + 0.06 + 0.08 + 0.25) = 174.5 × 1.5325 = 267.4 Palay/h`.

**Expected spending vs income (design target, whole kingdom, not simulated):** At each KL, passive income of Kahoy ≈ upgrade need of the next KL within 16–24 h of active time; Palay stays near break-even at max army (pressure by design, §7). Total Ginto needed for all buildings to L10 ≈ 43,000 vs ≈ 55,000 Ginto passive over 30 days → remainder funds trade, gifts, gear. *Playtest with a spreadsheet simulation first.*

## 7. Population and Food

| Variable | Rule |
|---|---|
| Pop start | 100 |
| Pop cap | `HariHousing + TahananHousing`; `Hari = 40 + 10×L`; `Tahanan = 80 × 1.22^(L−1)` (L1 130 · L5 267 · L10 617) |
| Growth | If Palay > 0 and Pop < cap: `+max(1, 3% × Pop)` per hour, clamped to the cap (blocked while Palay = 0) |
| Food consumption | `0.2 × Pop + 0.25 × Troops` Palay per hour (troops include wounded) |
| Starvation | When Palay = 0 and production < consumption: Pop `×0.95^(dt_h)` (min 50) and troops −10% ATK/DEF (**one** modifier, = `Morale 0.9` in §16; not stacked) |
| Tax | `0.08 × Pop` Ginto/h |

**Offline consumption and settlement (Decisions 12–14; authority: Decision 14 §13, FINALIZED):**
- Food consumption and army upkeep (`0.2 × Pop + 0.25 × Troops` Palay/h, as above) continue during the **credited offline duration** `min(elapsed, offlineCap)` (§4), at the same rates as online; after it they **pause** until the player returns.
- **Settlement:** one deterministic routine shared by online and offline, in **fixed 5-minute steps**. Per step, **production is applied first, then consumption, using the net amount**: `Palay' = max(0, Palay + production·dt − consumption·dt)`. The sub-step remainder is **carried** between sessions; results are independent of how time is split into sessions.
- **Starvation** begins when Palay reaches 0 **and production is below consumption**, and ends as soon as Palay is positive. Offline it applies **only inside the credited window**; no starvation accrues after consumption has paused.
- **Population decline** while starving: `Pop × 0.95^(dt in hours)` per step (compounded, −5%/h), **floor 50**; population stays **fractional** during settlement (display rounds). Rate and floor are unchanged for MVP; their gameplay balance is **unvalidated** and subject to playtesting.
- **Population growth** is **blocked while Palay is 0**, resumes when Palay is positive, runs in **real time** (including after the credited window), and is **clamped to the cap** (`Pop = min(cap, Pop + growth)`). Existing population is **never removed** merely because it exceeds the cap; above-cap population is an unsupported MVP scenario (no mechanic lowers the cap).
- **Starvation combat effect:** applied **once** (see §16): −10% ATK/DEF = `Morale 0.9`. Never stacked (no 0.81).
- **Save field (approved design requirement; not implemented):** `settleRemainderMs`, integer, `[0, 300000)`, persisted atomically with the associated settlement results; old saves default to 0 through the `schemaVersion` migration.
- Construction, expeditions, training, wounded recovery, heir growth, trade cooldowns and the daily/Sweep clocks keep their existing real-time behaviour. No second game clock exists.

Example (KL5): Pop 267, 400 troops: `0.2×267 + 0.25×400 = 153.4` Palay/h vs production 174.5 base → sustainable surplus ≈ 21/h, tight enough that Palayan upgrades and decrees matter. **KL10:** Pop 617, 1,000 troops → 373 vs production 399×(1+≈0.3) ≈ 519.

## 8. Hero Recruitment (Panawagan)

1 Panawagan Token = 1 summon. No paid-only banner in MVP.

| Rarity | Rate | Pool |
|---|---|---|
| Karaniwan | 60% | 8 heroes (uniform within rarity) |
| Bihira | 28% | 6 |
| Dakila | 10% | 4 |
| Alamat | 2% | 2 |

- **Pity:** Dakila-or-better guaranteed at pull **20** (counter resets on Dakila+). Alamat guaranteed at pull **80** (resets on Alamat). Counters are always visible in UI.
- **Choice guarantee:** after **120** total summons the player may choose any one hero they don't own (once).
- **Duplicates** → 10 Alaala Fragments (any rarity).
- **Story/diplomacy acquisition:** H01 (start), H02 (Stage 1) are free. Each *Allied* faction offers one **Guest Hero** (a Karaniwan or Bihira of that faction) for 150 Dangal. *(Diversity beyond random chance.)*
- **Expected effort:** completing all 20 by summons ≈ 150 pulls (coupon-collector estimate; Alamat dominates). Free token supply target ≈ 140 over 30 days (daily 3-4, campaign ≈ 40, achievements ≈ 30, events ≈ 30, login). *Playtest.*

## 9. Hero Rarity and Attributes

**Attributes (5):** Lakas (might) · Tatag (fortitude) · Liksi (agility) · Talino (wit) · Pamumuno (leadership).

| Class | Primary (2) |
|---|---|
| Mandirigma | Lakas, Liksi |
| Mandaragat | Liksi, Pamumuno |
| Babaylan | Talino, Tatag |
| Panday | Lakas, Tatag |
| Pantas | Talino, Pamumuno |

`Attr(L, ★) = (Base + Growth × (L−1)) × (1 + 0.10 × (★−1))`

| Rarity | Primary base / growth | Secondary (3) base / growth | Advisor base % | Skill scale |
|---|---|---|---|---|
| Karaniwan | 12 / 1.0 | 8 / 0.6 | 3% | ×1.00 |
| Bihira | 16 / 1.3 | 10 / 0.8 | 5% | ×1.10 |
| Dakila | 20 / 1.6 | 12 / 1.0 | 8% | ×1.20 |
| Alamat | 26 / 2.0 | 15 / 1.2 | 12% | ×1.35 |

Max level 50, max ★5 (×1.4). Purpose: power gaps are real but a leveled Bihira ≈ an under-leveled Dakila, so commons stay useful.

## 10. Hero Leveling

`XP_to_next(L) = 40 × L^1.5` → L1: 40 · L10: 1,265 · L30: 6,573 · L49: 13,720. Cumulative to L30 ≈ 79,000; to L50 ≈ 283,000.
Sources: Aral items (100/500/2,500 XP), battle XP to the 3 army heroes: `50 + 20 × stage` on first clear (**25% of that value on repeat clears that consume a Sweep-allowance attempt; none once the allowance is spent**, §17). Level cap `min(50, 5×KL)`.
**Hero Star promotion (Alaala Fragments):** ★2: 10 · ★3: 20 · ★4: 40 · ★5: 80 (cumulative 150).

## 11. Hero Skills

Each hero has 3 skills: **Active** (unlocks L1), **Passive** (unlocks hero L10), **Command** (unlocks hero L20, commander only).
Level 1–5: `Effect = Base × RarityScale × (1 + 0.15 × (SkillLv−1))` (Lv5 = ×1.6). Upgrade cost (Husay Tokens): →2: 5 · →3: 10 · →4: 20 · →5: 40.
Active triggers in **rounds 2 and 6** (commander only). Lieutenants contribute their **Passive at 50%**.

| Class | Active | Passive | Command |
|---|---|---|---|
| Mandirigma | *Sugod* — army ATK +30% (that round) | *Tapang* — Talim ATK +10% | *Pangunguna* — army ATK +5% |
| Mandaragat | *Daluyong* — enemy DEF −20% (that round) | *Bihasa* — Sagwan HP +10% | *Hangin* — Round 1 damage ×1.15 |
| Babaylan | *Gamot* — restore 6% of own max HP pool | *Panalangin* — army DEF +6% | *Pagpapala* — wounded share +10 pp |
| Panday | *Hasik* — army DEF +30% (rounds r, r+1) | *Matibay* — Bantay HP +10% | *Armas* — equipment attribute bonus ×1.10 |
| Pantas | *Tuso* — enemy ATK −20% (that round) | *Mapanuri* — Mamamana ATK +10% | *Estratehiya* — formation bonuses ×1.5 (penalties unchanged) |

Each hero's data entry adds one **signature modifier** (e.g., +duration, +cleave) authored in Phase 2 (not designed here).
**Skill Power (for Hero Power):** `15 × (ActiveLv + PassiveLv + CommandLv)` counting unlocked skills only.

## 12. Hero Equipment

4 slots: **Sandata** (weapon, main Lakas) · **Panangga** (shield/armor, main Tatag) · **Kasuotan** (garment, main Pamumuno) · **Alahas** (ornament, main Talino). Each item also has one minor stat (any attribute).

| Rarity | Main | Minor | Craft at |
|---|---|---|---|
| Karaniwan | +6 | +2 | Pandayan L1: 40 Bakal, 30 Kahoy |
| Bihira | +10 | +4 | Pandayan L4: 150 Bakal, 80 Kahoy, 120 Ginto |
| Dakila | +16 | +7 | Pandayan L8: 500 Bakal, 250 Kahoy, 600 Ginto |

`ItemStat = Base × (1 + 0.12 × EnhLevel)`, EnhLevel 0–10. **Enhance cost (Lv→Lv+1):** Bakal `15 × (Lv+1) × R`, Ginto `10 × (Lv+1) × R`, with R = 1 / 2 / 4 (Karaniwan/Bihira/Dakila). No failure chance.
Drops from campaign stages (≈ 30% for Karaniwan, 8% Bihira, boss-only Dakila).

## 13. Advisor Assignments

Seats: 1 (KL2) · 2 (KL5) · 3 (KL8). A hero in a seat is *stationed* and cannot join an army. Reassign: free once per 24 h, otherwise 20 Dangal.
`A = min(0.30, (RarityBase + 0.0005 × HeroLevel) × AffinityMult)`, AffinityMult = **1.5** if class matches the building, else **0.5**.

| Building | Affinity class | What A improves |
|---|---|---|
| Palayan, Tahanan | Babaylan | Production / pop growth & tax |
| Kahuyan, Pantalan | Mandaragat | Production |
| Minahan, Pandayan | Panday | Production / −craft cost |
| Sanayan | Mandirigma | −training time |
| Kamalig, Bulwagan | Pantas | +storage / +Dangal |

Example: Dakila L30 Babaylan on Palayan: `(0.08 + 0.0005×30) × 1.5 = 0.1425` (+14.25%).

## 14. Troop Recruitment (Sanayan)

| Troop | ATK | DEF | HP | Cost per unit (Palay/Kahoy/Bakal/Ginto) | Time/unit | Req |
|---|---|---|---|---|---|---|
| **Bantay** (shield-spear guard) | 8 | 14 | 120 | 6/3/2/0 | 6 s | Sanayan L1 |
| **Talim** (blade infantry) | 14 | 8 | 90 | 6/0/3/1 | 8 s | Sanayan L1 |
| **Mamamana** (bow/blowpipe) | 12 | 5 | 70 | 5/4/1/0 | 7 s | Sanayan L1 |
| **Sagwan** (marine/boarders) | 11 | 9 | 100 | 6/5/1/2 | 10 s | Pantalan L1 |

**Tiers:** T2 (Sanayan L4): stats ×1.6, cost ×2, time ×1.5 · T3 (Sanayan L7): stats ×2.5, cost ×3.5, time ×2. Training time `= n × t × (1 − 0.04×(SanayanL−1)) × (1 − AdvisorTime)`; one training queue.
Example: 100 Bantay at Sanayan L3: cost 600 Palay/300 Kahoy/200 Bakal; time `100×6×0.92 = 552 s ≈ 9.2 min`.
Upkeep: §7. Troops cannot be released into resources (no refund) — prevents loops.

## 15. Army Composition

MVP: **1 army** = Commander + 2 Lieutenants + troops (any mix of the 4 types).
`ArmyCap = 150 + 5 × Pamumuno(commander) + 50 × SanayanL` (e.g., Pamumuno 41, Sanayan 5 → 605). **[Decision 3, C1 approved]** Replaces the earlier `100 + 10×Pam + 25×SanayanL`; see `DECISION_3_ARMY_CAP_VALIDATION.md`. Pamumuno's cap swing is now about +10% (Dakila Pantas vs Mandirigma at KL7) rather than +31%.
**Counter cycle:** Bantay > Talim > Mamamana > Sagwan > Bantay (×1.25 vs ×0.80).
**Formations** (chosen in Battle Prep):

| Formation | ATK | DEF | Unlock |
|---|---|---|---|
| **Hanay** (line) | ±0 | ±0 | KL1 |
| **Pader** (wall) | −10% | +15% | KL1 |
| **Sibat** (spearhead) | +15% | −10% | KL2 |

**Wounded:** After battle, **75%** of lost troops become *wounded* and are restored automatically after **20 minutes** (+10 pp wounded share with Pagpapala); the rest are lost. Wounded still consume food. No stamina system. **[Decision 23.3, 23.4]** *Wounded count:* `totalWounded = roundHalfUp(totalLost × 0.75)` over the battle's total losses, allocated across troop types by largest-remainder (whole units `⌊lost_t × 0.75⌋` first, then remaining units by largest fractional remainder; ties by larger loss count, then Bantay → Talim → Mamamana → Sagwan); the rest of each type's losses are lost permanently. *Deployment:* wounded troops cannot be deployed until their 20-minute recovery completes. Whether wounded troops count toward ArmyCap remains open.

## 16. Battle Calculations

Deterministic given inputs + seed (`mulberry32`-style seeded PRNG). Both sides resolve **simultaneously** per round; max **10 rounds**.

**Commander modifiers** (attributes include equipment & stars):
`CmdATK = 1 + 0.0015 × [ (Lakas+Liksi)_cmd + 0.5 × Σ(Lakas+Liksi)_lt ]`
`CmdDEF = 1 + 0.0015 × [ (Tatag+Talino)_cmd + 0.5 × Σ(Tatag+Talino)_lt ]`
`ATKmod_g = CmdATK × FormATK × PassiveATK_g × RoundSkillATK × (1 − EnemyATKDebuff) × Morale`
`DEFmod_g = CmdDEF × FormDEF × PassiveDEF_g × RoundSkillDEF × (1 − EnemyDEFDebuff) × Morale` (Morale = 0.9 if starving else 1.0). **This is the only starvation combat modifier:** SYS §7 "−10% ATK/DEF" and `Morale = 0.9` describe the same effect and must never stack (no 0.81; Decision 14 §13).

**Per round, for each side S vs enemy E:**
1. `Raw_g = n_g × ATK_g × ATKmod_g` (n alive).
2. `Adv_g = Σ_h share_h × M(g,h)`, `share_h` = h's share of E's troop count; M = 1.25 / 0.80 / 1.00.
3. `DEFavg_E = Σ n_h × DEF_h × DEFmod_h / Σ n_h` · `DefFactor = 100 / (100 + DEFavg_E)`.
4. `Damage = (Σ_g Raw_g × Adv_g) × DefFactor × rand[0.95,1.05]`.
5. Apply to E's HP pool, split by each group's HP-pool share; `Loss_h = ⌊Damage × (n_h×HP_h / ΣnHP) / HP_h⌋` (carry fractions).
6. Round 1 applies *Hangin* if present; actives at rounds 2 and 6.

**End:** a side at 0 troops loses; after round 10 the side with the higher remaining HP% (of starting pool) wins; tie → defender. **[Decision 23.2]** *Resolution:* at battle end compare each side's remaining HP% (an eliminated side has 0%); the strictly higher percentage wins; an exact tie goes to the defender; the enemy is the defender in all campaign battles. Mutual elimination is therefore an enemy victory, and a tie is a defeat with 0 stars (no draw state). Stars: ★ win · ★★ win with ≥ 60% HP remaining · ★★★ **all three in the same battle: victory, ≥ 60% of total army HP remaining, and victory within 6 rounds** (★★★ is the only Sweep-eligible rating, §17). **[Decision 23.4]** *Remaining HP%* is measured over the army deployed at the start of that battle; previously wounded troops are excluded from both sides of the ratio, and troops wounded during the battle count as lost.

**Worked example (Stage 3, round 1, skills ignored, rand = 1.00):** Player: 150 Bantay, 150 Talim, 100 Mamamana (T1), commander Dakila L30 Mandirigma (Lakas 66.4, Liksi 66.4, Tatag 41, Talino 41, no lieutenants), formation Sibat. Enemy (Stage 3, §18): **182 troops, S = 1.10**, mix 40/40/20/0 → 73 Bantay + 73 Talim + 36 Mamamana; enemy commander attributes `12 + 2.5×2 = 17` each, no lieutenants. *(Decision 3 values; previously 188 troops, S 1.12, 50/50 Bantay/Talim, enemy commander modifiers omitted.)*
- Player `CmdATK = 1 + 0.0015 × 132.8 = 1.199`; with Sibat `×1.15 = 1.379`. Player `CmdDEF = 1 + 0.0015 × 82 = 1.123`; Sibat `×0.9 = 1.011`.
- Enemy `CmdATK = CmdDEF = 1 + 0.0015 × 34 = 1.051`.
- Player raw (`n×ATK`): Bantay 1,200 · Talim 2,100 · Mamamana 1,200. Adv vs enemy shares (40.1% B / 40.1% T / 19.8% M): Bantay `0.401×1.0 + 0.401×1.25 + 0.198×1.0 = 1.100`; Talim `0.401×0.8 + 0.401×1.0 + 0.198×1.25 = 0.969`; Mamamana `0.401×1.0 + 0.401×0.8 + 0.198×1.0 = 0.920`. Sum `1,320 + 2,035 + 1,104 = 4,459` → `×1.379 = 6,150`.
- Enemy HP pool `73×120×1.1 + 73×90×1.1 + 36×70×1.1 = 19,635`. Enemy DEFavg `(73×15.4 + 73×9.9 + 36×5.5) / 182 × 1.051 = 11.35` → DefFactor `0.898` → **Damage ≈ 5,523** → **28.1%** of enemy pool (≈ 51 troops).
- Enemy return: raw ATK Bantay 642 + Talim 1,124 + Mamamana 475 with Adv vs player shares (37.5% B / 37.5% T / 25% M) 1.094 / 0.988 / 0.925 → 2,252 `× 1.051 = 2,367`; player DEFavg `9.5 × 1.011 = 9.60` → DefFactor 0.912 → **Damage ≈ 2,160** vs player pool 38,500 → **5.6%** (≈ 22 troops: ≈ 17 wounded, 5 dead per the 75/25 rule).
- Continuing at rand = 1.00: enemy HP 71.9% → 45.3% → 19.9% → 0 after round 4; player ends with ≈ 86.7% HP and ≈ 347 of 400 troops (≈ 53 lost: ≈ 40 wounded, 13 dead). Player wins in **4 rounds** (★★★-qualifying: ≥ 60% HP, ≤ 6 rounds).

## 17. Campaign Progression

20 stages, sequential unlock. Chapter KL gates: Ch1 KL1 · Ch2 KL3 · Ch3 KL5 · Ch4 KL7. Unlimited attempts, no stamina. ★★★ stages (§16) unlock **Sweep** (instant re-run through the same simulator, same casualty rules; limited by the Daily Sweep Allowance below).
**Rewards (first clear):** Ginto `80 + 30×stage`, Palay/Kahoy `60 + 25×stage`, Aral Small `2 + ⌊stage/3⌋`, **1 Panawagan Token** (bosses: **10**); equipment drops per §12. Repeat: 40% of resource reward (subject to the allowance below).

**Repeat clears and the Daily Sweep Allowance (Decision 2, approved):**
- Any victory on an already-cleared stage is a *repeat clear*. Reward-earning repeat clears — by Sweep **or** manual replay, on any stage — draw from **one shared allowance: 10 per day, bank max 20** (`bank = min(20, bank + 10)` at each reset; start 10). A defeat consumes nothing.
- With allowance available a repeat clear grants **40%** of first-clear Palay/Kahoy/Ginto, **25% of first-clear hero XP** (`0.25 × (50 + 20×stage)` per army hero) and Ruler XP 10 (§1). With **0 allowance: no repeat rewards**; replays stay possible and still record stars (so ★★★ progress is never blocked).
- Casualties unchanged (§15); no artificial casualties. Sweep runs the normal simulator with the current army; a defeat grants nothing and consumes nothing.
- **Open (not decided):** Aral/equipment/token/boss-gear drops on repeat clears; whether wounded troops count toward ArmyCap. *(Wounded deployability resolved: Decision 23.4.)*
- Reset time and clock rules: §27.
Recommended commander level `min(50, 2 × stage)`. Chapter story: Bible §19.

## 18. Enemy Scaling

`N(s) = round(150 × 1.10^(s−1))` troops (Stage 1 tutorial ×0.5) · `S(s) = 1 + 0.05 × (s−1)` multiplies enemy ATK/DEF/HP · `EnemyCmdAttr(s) = 12 + 2.5 × (s−1)` for all five attributes. **Boss (s = 5, 10, 15, 20):** attributes ×1.3, HP ×1.25, uses one Active skill. **[Decision 3, C1 approved: previously 1.12 and 0.06; chapter gates, mixes and boss multipliers unchanged. Stage 1 N=75, S=1.00 is identical to before, so the Decision 1 tutorial victory (40 Bantay + 40 Talim) is preserved.]**

| Stage | Ch | KL | Enemy troops | S | Mix (B/T/M/S %) |
|---|---|---|---|---|---|
| 1 | 1 | 1 | 75 | 1.00 | 40/40/20/0 |
| 2 | 1 | 1 | 165 | 1.05 | 40/40/20/0 |
| 3 | 1 | 1 | 182 | 1.10 | 40/40/20/0 |
| 4 | 1 | 1 | 200 | 1.15 | 40/40/20/0 |
| 5★ | 1 | 1 | 220 | 1.20 | 40/40/20/0 |
| 6 | 2 | 3 | 242 | 1.25 | 15/35/30/20 |
| 7 | 2 | 3 | 266 | 1.30 | 15/35/30/20 |
| 8 | 2 | 3 | 292 | 1.35 | 15/35/30/20 |
| 9 | 2 | 3 | 322 | 1.40 | 15/35/30/20 |
| 10★ | 2 | 3 | 354 | 1.45 | 15/35/30/20 |
| 11 | 3 | 5 | 389 | 1.50 | 25/25/25/25 |
| 12 | 3 | 5 | 428 | 1.55 | 25/25/25/25 |
| 13 | 3 | 5 | 471 | 1.60 | 25/25/25/25 |
| 14 | 3 | 5 | 518 | 1.65 | 25/25/25/25 |
| 15★ | 3 | 5 | 570 | 1.70 | 25/25/25/25 |
| 16 | 4 | 7 | 627 | 1.75 | 20/30/20/30 |
| 17 | 4 | 7 | 689 | 1.80 | 20/30/20/30 |
| 18 | 4 | 7 | 758 | 1.85 | 20/30/20/30 |
| 19 | 4 | 7 | 834 | 1.90 | 20/30/20/30 |
| 20★ | 4 | 7 | 917 | 1.95 | 20/30/20/30 |

**Panday route (optional, not mandatory):** the Panday passive Matibay (Bantay HP +10%) makes an approximately 50% Bantay army a viable option at Stage 20 (MidLate: 672 troops needed vs cap 682, ratio 0.985). All-Talim remains valid for other classes.

**Balance target:** a recommended-level army with sensible composition wins with 35–60% HP remaining; a mirror-composition under-level army loses. *Playtest through headless simulation (~10,000 seeded runs per stage).*

## 19. Diplomacy

Per-faction **Ugnayan** (relations) −100…+100; starts 0 (+10 for founding tradition).

| Status | Range | Effects |
|---|---|---|
| Hostile | < −50 | Trade closed |
| Wary | −50…−11 | Trade eff. −5% |
| Neutral | −10…+10 | Normal |
| Friendly | +11…+49 | Trade eff. up to +4.9% (§21), Hatol requests |
| **Allied** | ≥ +50 and Pact signed | Guest Hero (§8), auxiliary troops (100 T1 of that faction per battle), +5% faction-specialty trade |

| Action | Cost | ΔUgnayan | Limits |
|---|---|---|---|
| Gift | Ginto (50 per point) | +1 per 50 Ginto | ≤ +5/day/faction; ×1.5 if the gift is the faction's specialty resource |
| Envoy (4 h, Pantas/any hero) | 20 Dangal | `4 + ⌊Talino/20⌋` (+2 if envoy is of that faction) | 1 per faction per day |
| Festival | 60 Dangal | +8 | 1 per faction per 3 days |
| Request (scripted, 24 h) | varies | +10 accept / −8 decline | 1 active/faction |
| Natural decay | — | −1/day if above +40 and no contact for 3 days | — |

**Daily cap:** +15 Ugnayan/faction/day. **Pact** requires Ugnayan ≥ 50, 150 Dangal, and completing the faction's trial request.
Example: Marikit L10 (Talino 27.7) envoy to Ilaya: `4 + 1 + 2 = +7`.
**Finale:** number of Allied factions decides ending (Bible §19): ≥ 3 → *Consensus Hari*; 1–2 → *Hari by Arms*; 0 → *Council Restored*. (Endings are cosmetic/narrative; no difficulty penalty.)
**Cultural rule:** Tatlong Kasultanan has three houses (Tabid/Lawa/Ilog) each with its own request chain; Pact requires ≥2 houses.

## 20. Reputation and Influence

- **Reputation** = per-faction Ugnayan (§19).
- **Influence** = Dangal (§4).
- **Character of rule — Hatol (Royal Judgments):** petitions arrive 1 per 8 h (max 3 stored), each with 2–3 options, resolved in the Royal Council. Options change *Habag (compassion)* ↔ *Higpit (strictness)* on a −100…+100 axis plus resources/Dangal/Ugnayan. Habag/Higpit never changes stats; it unlocks narrative variants and some Hatol options, and appears in the epilogue.
- Example Hatol: *"A famine-stricken village asks to delay its Palay tribute."* → A) Delay (+Habag 5, −150 Palay, +3 Ugnayan to petitioner's faction) · B) Demand (+Higpit 5, +150 Palay) · C) Partial (0 axis, −50 Palay, +1 Ugnayan).

## 21. Trade

Slots: `1 + ⌊(PantalanL − 1)/4⌋` (L1–4: 1 · L5–8: 2 · L9–10: 3). Each slot: max 1,500 VU per trade, 2 h cooldown, **daily cap 3,000 VU per slot**.
`Received = Sent × VU_send / VU_recv × Eff`; `Eff = min(1.10, (0.90 + 0.01×PantalanL) × (1 + 0.001×Ugnayan) × Spec)`; `Spec` = 1.20 when buying the trading faction's specialty (Ilaya Ginto, Dagat-Pulo Kahoy, Hagdanan Palay, Kasultanan Bakal); Amihan has no tradeable specialty → flat Spec 1.05.
Example (Pantalan L4, Ugnayan +20, buying Kahoy from Dagat-Pulo): `Eff = 0.94 × 1.02 × 1.20 = 1.150 → capped 1.10`; send 600 Palay → `600 × 1.0/1.2 × 1.10 = 550 Kahoy`.
*The cap and daily volume limit are the anti-arbitrage controls (loops between two factions are limited to ~+10% per leg × daily cap).* **Needs economy simulation.**

## 22. Maritime Expeditions

| Ship | Req | Cost | Seaworthiness (Sh) | Durability |
|---|---|---|---|---|
| **Balangay** | Pantalan L1 | 150 Kahoy, 20 Bakal, 40 Ginto; 30 min | 20 | 100 |
| **Karakoa** | Pantalan L6 | 600 Kahoy, 150 Bakal, 300 Ginto; 2 h | 45 | 100 |

Slots: 1 (Pantalan L1), 2 (L5). Repair 3 Kahoy / durability point.

| Destination | Req | Time | Risk | Success reward | 
|---|---|---|---|---|
| Coastal | Pantalan L1 | 1 h | 15 | 120 Ginto, 80 Kahoy, 1 Aral S |
| Strait | Pantalan L3 | 4 h | 30 | 450 Ginto, 120 Bakal, 15 Dangal, 1 Aral M, 25%: 3 Alaala fragments (random owned hero) |
| Open Sea | Pantalan L6 | 8 h | 45 | 1,200 Ginto, 40 Dangal, 1 Aral L, 40%: 1 Panawagan Token, 5 fragments |

`NavScore = (Liksi + Pamumuno + Talino) of captain × (1.25 if Mandaragat)`
`P(success) = clamp(0.40 + 0.003×NavScore + 0.004×Sh − (Risk + SeasonRisk)/100, 0.05, 0.95)`
**Season:** alternates every 84 real hours: **Habagat** (+10 risk) / **Amihan** (−5 risk). *Seasonal names are real monsoon terms; the effect is [F].*
Failure: 30% of rewards (salvage), durability −30 (success: −10). Example: Habagat (Bihira L20 Mandaragat, Liksi 40.7 + Pamumuno 40.7 + Talino 25.2 = 106.6 × 1.25 = 133.3), Balangay, Strait in Amihan (risk 25): `0.40 + 0.400 + 0.080 − 0.25 = 0.63`.

## 23. Dynasty and Heirs

- **Ruler** has fixed aptitudes from Founding Tradition (50 each).
- **Consort** (optional) arises from a *Dynastic Pact* with an Allied faction: consensual narrative event; consort grants +5% to that faction's specialty resource production and averages aptitudes into heirs.
- **Heirs:** up to 3 (births at KL4, KL7, KL9). Aptitudes (0–100): **Pamamahala** (governance), **Digma** (war), **Kalakalan** (trade). `Aptitude = round(avg(Ruler, Consort or 50)) + rand[−10,+10]`.
- **Stages:** Infant (0–3 d) → Child (3–7 d) → Youth (7–14 d) → Adult (≥14 d, real time).
- **Education:** a stationed hero tutor adds +1 aptitude/day in a domain (max +20): Pantas→Pamamahala, Mandirigma→Digma, Mandaragat→Kalakalan.
- **Adult roles (choose one):** **Regent** — `+0.1% × (Pamamahala − 50)` all production (max +5%) · **Marshal** — `+0.1% × (Digma − 50)` army ATK (max +5%) · **Envoy** — `+1 Ugnayan` per 25 Kalakalan on each Envoy action.
- **Succession** in MVP is *narrative only*: the epilogue shows the chosen heir. The ruler never dies. *(Full succession reserved for post-MVP.)*

## 24. Daily Missions

**Daily reset (Decision 15, finalized):** daily missions use the **same daily index as the Daily Sweep Allowance** (§27): 04:00 in the UTC offset captured at game start, fixed. There is no separate mission clock, reset field or server-time dependency; the monotonic-clock, rollback and one-reset-per-launch rules and the accepted clock-forward limitation of Decision 2 apply unchanged. Changing the device time zone does not move the reset.
**Selection (Decision 15):** when a new index is first detected, **5 distinct missions** are drawn at random from the *eligible* pool and persisted for that index. Eligibility uses actual system availability and permanent prerequisites (below); no duplicates, weights, rerolls or filtering by temporary shortages (resources, tokens, Aral, troops, busy builder or heroes, cooldowns). Each mission = **20 activity points**; chest thresholds at 20/40/60/80/100 claimed points.
**Claim and settlement (Decision 15):** completing a mission makes it claimable; **Claim grants 20 activity points and 30 Ruler XP together**; points count when claimed; each chest is claimable once per index. At reset, completed-but-unclaimed missions and earned-but-unclaimed chests are granted once (missions first, then chests in threshold order); incomplete progress is discarded; no multi-day accumulation (only the current set exists after an absence). Settlement is idempotent and commits rewards, claim/settlement state, the new daily index and the new set in **one atomic state transition** (required property; the physical write mechanism is not specified here).
**Progress:** counts the actual completed quantity, capped at the target; claiming, unlocking, owning and offline timer completion never advance a mission. Triggers and prerequisites:
| Mission | Permanent prerequisite | Qualifying event → increment |
|---|---|---|
| Collect production (500 Palay) | Palayan built | Palayan production credited by 5-minute settlement (incl. offline production when credited) → **gross** Palay credited, before consumption; counted once per credit; consumption never reduces progress; other Palay sources not counted |
| Upgrade a building (1) | ≥ 1 eligible building built | upgrade accepted → +1 (cancellation does not reverse) |
| Train troops (50) | Sanayan built | batch accepted → troops in the batch (cancellation does not reverse) |
| Win battles (2) | campaign available | campaign Victory result (first clear, manual replay, executed Sweep) → +1 each; each victory in a Sweep batch separately; defeat, unavailable or unexecuted Sweep 0 |
| Send expedition (1) | Pantalan built; ship acquirable; no captain class/level requirement | dispatched → +1 |
| Trade (1) | Pantalan built | trade executed → +1 |
| Resolve Hatol (1) | **Bulwagan built** | option confirmed and applied → +1 |
| Send an envoy (1) | KL3 Diplomacy | envoy dispatched → +1 |
| Use Aral on a hero (1) | Aral system available | Aral consumed, XP applied → +1 per use action |
| Craft or enhance gear (1) | Pandayan built | craft completed or enhance +1 → +1 |
| Gift a faction (1) | KL3 Diplomacy | gift committed **and Ginto deducted** → +1; rejected, blocked or unsuccessful → 0 |
| Summon (1) | summoning available | +1 per pull completed |
Victory counting never alters the Sweep allowance, repeat rewards or first-clear rules (§17, Decision 2). **Deferred/unresolved (not specified):** training cancellation/refund, Dangal overflow, capped-gift handling (blocked vs clipped), exact contents of "Collect everything that's ready", weekly/login/event reset rules.

| Pool (12) | Target |
|---|---|
| Collect production | 500 Palay |
| Upgrade a building | 1 |
| Train troops | 50 |
| Win battles | 2 |
| Send expedition | 1 |
| Trade | 1 |
| Resolve Hatol | 1 |
| Send an envoy | 1 |
| Use Aral on a hero | 1 |
| Craft or enhance gear | 1 |
| Gift a faction | 1 |
| Summon | 1 |

| Chest | Reward |
|---|---|
| 20 | 200 Ginto, Aral M |
| 40 | Husay ×2, 100 Palay |
| 60 | 1 Panawagan Token |
| 80 | 40 Dangal, Aral L |
| 100 | 1 Panawagan Token, 20 Perlas |

**Weekly (3):** e.g., Win 15 battles, Complete 10 expeditions, Raise any Ugnayan +20 → each 1 Panawagan Token + 100 Dangal. **Login calendar:** 7 days; a missed day pauses (does not reset); Day 7 = 1 Panawagan.

## 25. Events and Rewards

Event record: `{id, startUtc, endUtc, currency, tasks[], milestones[], shop[]}`; currencies convert 1:1 to Ginto at the end (nothing wasted). **No event-exclusive heroes.** MVP ships 2 scripted events:

| Event | Fiction | Mechanic | Rewards |
|---|---|---|---|
| **Pista ng Ani** (harvest festival) [F] | A festival of thanks | Collect "Ani Marks" via Palay production, Hatol, gifts; decree unlock (+25% Palay) | Aral, Husay, 5 tokens, cosmetic banner |
| **Habagat Voyage** [F] | Monsoon trade run | Expedition success +10% for 5 days | Fragments, Perlas, cosmetic ship flag |

## 26. Achievements

30 total (reward 100 Ruler XP each + the item): Kaharian (6) · Hukbo (6) · Bayani (6) · Dagat (4) · Ugnayan (4) · Lahi (4).

| Example | Category | Reward |
|---|---|---|
| Reach KL5 / KL10 | Kaharian | 10 / 30 Perlas |
| Win 50 battles | Hukbo | 1 Panawagan |
| Own 10 / 20 heroes | Bayani | 10 / 40 Perlas |
| Complete 25 expeditions | Dagat | Husay ×5 |
| Ally 3 factions | Ugnayan | 1 Panawagan, 50 Dangal |
| Adult heir | Lahi | 20 Perlas |

Perlas from achievements total ≈ 300.

## 27. Save and Progression Rules

- Storage: single JSON document; **local only** (file/SQLite on Android, IndexedDB on web). Autosave: every 30 s, on every committed transaction, on app pause/close.
- Rolling backups: last **3** valid saves. Integrity: SHA-256 hash (error detection, *not* anti-cheat).
- `schemaVersion` integer + ordered migrations; unknown newer version → refuse to load and keep the file.
- **Time:** store `lastSavedUtc`. Offline gain `= min(now − last, offlineCap)`; if `now < last` (negative elapsed) → 0 offline credit and a clock-change flag; `lastSavedUtc` is **never lowered** because of a backward clock change (Decision 14 §13). While running, use a monotonic clock; a wall-clock forward jump > 10 min is treated as offline time (capped).
- **Offline accounting (Decision 12 — Option C, FINALIZED MVP rule; aligned by Decision 13):**
  - *Credited offline time* `= min(now − last, offlineCap)`. It governs **production credit** (§4) and the **consumption window** (food, army upkeep, starvation; §7). After the credited duration, production stops **and** food/upkeep pause until the player returns.
  - *Settlement persistence (Decision 14 §13; design requirement, not implemented):* settlement uses fixed 5-minute steps; the sub-step remainder is saved as `settleRemainderMs` (integer, `[0, 300000)`), persisted atomically with the settlement results; old saves default to 0 via the `schemaVersion` migration. Results are deterministic and independent of session splitting.
  - *Real time* (elapsed wall/monotonic time, not capped by the offline cap) continues to govern: construction, expeditions, training, wounded recovery, population growth, heir growth, trade cooldowns, and the daily/Sweep clocks (below). No second game clock is introduced.
  - *Accepted MVP limitations (not prevented):* forward device-clock jumps ≤ the cap compress time under any rule (each jump ≤ cap is credited); save restoration/rollback, restored backups and exported/imported copies (post-MVP) cannot be detected; multi-device divergence; backward-clock recovery details: a wrongly advanced device clock can delay offline credit until real time catches up (broader trusted-time and clock-manipulation protection is deferred to a future technical decision). These are accepted risks of the existing local-only, server-less offline architecture; the client is **not claimed to be exploit-proof**. No server infrastructure or timekeeping redesign is part of this rule.
  - *Supported activity range (no login requirements, no session-based rewards):* 2–3 sessions per day = typical progression basis; 1 session per day = supported, but slower (production credit and builder starts scale with sessions). Builder rules are unchanged (one builder with manual starts; second builder at RL10).
  - *ArmyCap corner case — accepted MVP limitation, re-evaluate later:* an army near the top of the ArmyCap range with Palayan at or below KL and no production bonus can pay slightly less upkeep per day when logging in less often (≤ ≈ 119 Palay/day at Palayan = KL; a loss reduction, not income). No deficit guard or extra mechanic is added; re-evaluate when Palayan production bonuses and ArmyCap per hero are finalized.
- **Sweep-allowance clock (Decision 2):** the device wall clock is **not authoritative** for the allowance (daily missions, §24, use this same daily index — Decision 15). (1) *Online:* trusted server UTC time from a time endpoint (**no server exists in the MVP scope — dependency awaiting approval**), fetched at launch/resume and every ≥ 30 min. `dayIndex = ⌊(trustedUtc − anchorOffset − 04:00) / 24 h⌋`; `anchorOffset` = UTC offset captured at game start and fixed (time-zone travel grants no reset). (2) *Within a session:* elapsed time = monotonic clock; wall-clock edits are ignored. (3) *Offline across launches:* `now = max(wallClock, lastSeenUtc)` — rollback never grants or removes anything; a forward jump with no trusted source credits **at most 1 reset per launch**. (4) *Away several resets:* `bank = min(20, bank + 10 × days)`; days beyond the cap are lost. (5) *Next trusted sync:* if `creditedDayIndex > serverDayIndex`, remove 10 attempts per excess day (floor 0); rewards already granted are never clawed back. **Residual risk:** an offline-only client cannot be made exploit-proof; advancing the clock and relaunching still yields +10 attempts per launch (≈ 11% of KL10 daily production each). Accepted for the single-player MVP.
- **Transactions:** all resource changes go through one function (`spend/earn(ledger)`) with atomic validation, enabling later server authority.
- **Load failure:** try backup 1→3 → show "Recover" dialog; never silently reset.
- **Reset:** double confirmation; backup retained 24 h. Manual export/import code (post-MVP cloud sync).
- No gameplay-affecting data is kept outside the save (tutorial flags, pity counters, Habag/Higpit, cooldown timers are all in the save).

## 28. Monetization Principles

**MVP ships with no purchases and no ads.** Perlas exists so the economy is ready.

| Allowed (later) | Forbidden |
|---|---|
| Cosmetics (building skins, ship flags, portrait frames) | Pay-only heroes/gear; pay-exclusive power |
| Convenience: extra *queue* slot (a 3rd builder), cosmetic bundles | Selling Panawagan Tokens as only path to high rarity; stamina/energy gates; timers that can only be skipped by paying |
| One-time supporter pack (cosmetics + modest resources) | Pop-ups interrupting battle; countdown pressure; loot-boxes without disclosed odds and pity |
| Optional rewarded ads (≤ 5/day, small rewards) | Forced ads; selling "Alamat" directly |

Rules: all rates/pity visible; everything purchasable with Perlas is earnable free (slower); spending limits and a clear purchase history; no chance-based paid items for minors.

## 29. Future Multiplayer Compatibility

Design obligations *now* so MVP code can be promoted later:
1. **Pure battle function** `simulate(inputs, seed) → result` (no UI/time/RNG globals). **[Decision 23.1]** Public form: `simulate(rules, { stage, player }, seed)`; the enemy is constructed from the §18 stage table; an internal generic resolver accepts two independently configured sides, and the public API must not allow stage and enemy to disagree.
2. **Data-driven** numbers (JSON, versioned, content-hash).
3. **Transaction ledger** for resources; stable string IDs; UTC timestamps; no floating clock reliance.
4. **Server-authoritative-ready:** client sends intents, not results (post-MVP).
5. Candidate features: async PvP (defender uses saved army), alliances, shared trade, leaderboards. None in MVP.

## 30. Systems Requiring Playtesting (not final)

| System | Risk | Method |
|---|---|---|
| Resource curves (§4–7) | Over/under-supply of Palay and Kahoy | Spreadsheet sim + paced playthrough |
| Cost growth ×1.45 / time ×1.9 | Waiting too long at KL7+ | Telemetry of idle time |
| Battle (§16–18) | Snowball in mirror; skill dominance | Headless 10k-run sweeps per stage |
| Gacha rates/pity (§8) | Frustration or devaluation | Soft-launch metrics |
| Expedition value (§22) | Ginto inflation | Economy sim |
| Trade arbitrage (§21) | Loops | Sim + hard daily caps |
| Hero XP curve (§10) | Grind | Playtest feel |
| Dynasty value (§23) | Ignored feature | Retention check |

---

## 31. JSON Data Schemas (illustrative; **not implemented**)

```jsonc
// resources.json
{ "id": "res_palay", "nameKey": "res.palay", "valueUnits": 1.0, "tradeable": true,
  "startAmount": 500, "capRule": "storage", "iconKey": "ico_palay" }

// buildings.json
{ "id": "bldg_palayan", "nameKey": "bld.palayan", "unlockKL": 1, "maxLevel": 10,
  "output": { "resource": "res_palay", "basePerHour": 90, "levelMult": 1.18 },
  "cost": { "l2": {"kahoy":100,"ginto":40}, "growth": 1.45, "l1Factor": 0.6 },
  "time": { "t0Min": 2, "growth": 1.9 }, "advisorAffinity": "class_babaylan", "prereq": [] }

// troops.json
{ "id": "troop_bantay", "tier": 1, "atk": 8, "def": 14, "hp": 120,
  "cost": {"palay":6,"kahoy":3,"bakal":2,"ginto":0}, "secPerUnit": 6,
  "beats": "troop_talim", "req": {"bldg_sanayan": 1} }

// heroes.json
{ "id": "hero_h01_bagwis", "nameKey": "hero.bagwis", "faction": "fac_ilaya",
  "class": "class_mandirigma", "rarity": "karaniwan",
  "portraitKey": "por_h01", "bioKey": "bio.h01", "evidence": "F",
  "skills": { "active": "sk_sugod", "passive": "sk_tapang", "command": "sk_pangunguna",
              "signature": {"stat":"duration","add":0.0} } }

// missions.json
{ "id": "msn_win_battles", "type": "daily", "nameKey": "msn.win2",
  "trigger": {"event":"battle_won","count":2}, "points": 20,
  "reward": {"ruler_xp": 30} }

// hatol.json
{ "id": "hat_famine_delay", "textKey": "hatol.famine",
  "options": [ {"id":"a","effects":{"habag":5,"palay":-150,"ugnayan":{"fac_ilaya":3}}} ] }

// save.json (excerpt)
{ "schemaVersion": 1, "lastSavedUtc": 0, "hash": "…",
  "ruler": {"rl":1,"xp":0,"tradition":"fac_ilaya","habag":0},
  "flags": {"founderSalvageGranted": false},
  "resources": {"palay":500,"kahoy":300,"bakal":100,"ginto":200,"dangal":20,"perlas":50},
  "buildings": { "bldg_palayan": {"level":1,"upgradeEndUtc":null} },
  "heroes": [ {"id":"hero_h01_bagwis","level":1,"star":1,"equipment":{},"skillLv":{}} ],
  "army": {"commander":"…","lieutenants":[],"troops":{"troop_bantay":{"1":0}},"wounded":[]},
  "campaign": {"cleared":{},"stars":{}}, "sweep": {"bank":10,"dayIndex":0,"anchorOffsetMin":0,"lastSeenUtc":0}, "summon": {"pityDakila":0,"pityAlamat":0,"total":0},
  "ugnayan": {}, "dynasty": {}, "missions": {}, "achievements": {}, "timers": {} }
```
