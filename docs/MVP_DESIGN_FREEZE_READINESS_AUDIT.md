# HARI NG KAPULUAN — MVP Design Freeze Readiness Audit

Status: **Investigation report only.** No design document, decision report or code was modified. Labels: **[V]** verified in documentation, **[I]** inferred requirement, **[A]** assumption, **[R]** recommendation, **[U]** unverified.
Authority order used: finalized decision records (D1–D8, D12, D14 §13) > SYS/UI (as aligned) > GAME_BIBLE > investigation-only reports (D9–D11, D13, D14A/B).

## 1. Executive summary
The design is **substantially complete and internally consistent** for a first playable. Combat, ArmyCap, economy, offline accounting and starvation are finalized and aligned. **Four small, specific gaps** remain that need a decision or a one-line spec rule before implementation touches the affected systems: Sweep/daily clock under a no-server MVP, daily-mission reset rule, repeat-clear drops, and wounded-troops-in-battle. None requires redesign. **Recommendation: conditionally ready for design freeze** (§11).

## 2. Documents and decision reports inspected
Targeted reads/greps only (not full reads): `GAME_BIBLE.md` (headings, §14 roster reference), `SYSTEMS_SPECIFICATION.md` (headings; §0, §2, §7, §16–17, §24, §27, §30–31, grep of Hatol/seed/determinism/open items), `UI_UX_BLUEPRINT.md` (headings; §§2, 24–26 and starvation/clock lines). Decision reports: status lines of D2–D14B; D8 (recommended-level finding), D13 §5–6 (carried observations), D9–D11 headings and final-findings sections only (via D13 references), D12/D14 final records (as established earlier in this project). `PHASE_1A_VALIDATION_REPORT.md` and D2–D7 bodies were **not re-read** [U]; their status lines and SYS integration were relied on.

## 3. Overall readiness assessment
| Area | Assessment |
|---|---|
| Core loop (build → produce → train → fight → progress) | Specified end-to-end [V]; early-game loop (Stage 1 Bakal softlock fixed D1, Founders' Salvage, tutorial army 80) coherent |
| Economy/progression | Specified; casual pacing slower than SYS §2 targets (documented in D11/D12) — balance issue, not blocker |
| Combat/campaign | Deterministic seeded pure function specified (SYS §16, §31) [V]; ArmyCap, counters, 20 stages, scaling finalized |
| Offline/time | D12/D14 final; one contradiction (Sweep trusted time vs no server) |
| Other kingdom systems | Specified at MVP depth (Hatol, Ugnayan, expeditions, heirs, missions); can be staged |
| UI | 26 screens specified; aligned with SYS for starvation/offline |

## 4. Blockers and contradictions
| ID | What is missing/contradictory | Why it blocks | Smallest resolution | Docs to update |
|---|---|---|---|---|
| B1 | SYS §27 Sweep clock rule (1) requires a trusted server time endpoint; SYS §0 excludes a server; text says "dependency awaiting approval" [V] | Implementer cannot know whether to build a time endpoint; Sweep allowance logic branches on it | Decide MVP = offline-only path (rules 2–5 without server sync) with accepted residual risk, or approve a time endpoint | SYS §27, §17 |
| B2 | Daily missions: "Reset 04:00 device-local" (SYS §24) while Sweep uses a fixed anchorOffset and "missions keep their own rule until their own decision" [V]; UI shows "missions refreshed safely" with no rule | Reset/clock rollback behavior of dailies, weeklies, login calendar undefined | One rule: reuse the Sweep dayIndex/`max(wall,lastSeen)` rule for all daily resets | SYS §24, §27, UI §19 |
| B3 | Repeat-clear drops (Aral, equipment, token, boss gear) "Open (not decided)" (SYS §17) [V] | Reward tables for Sweep/replay cannot be implemented | Decide: no drops on repeat (simplest) or specify drop table | SYS §17, §12 |
| B4 | Whether wounded troops may fight during recovery "Open (not decided)" (SYS §17) [V] | Affects army availability calculation in every battle and ArmyCap logic | Decide yes/no (state rule only) | SYS §15, §17 |

## 5. Required MVP systems (all sufficiently specified [V] unless noted)
Resources/ledger with single `spend/earn` function; 10 buildings with KL gating and one builder (second at RL10); Palay/Pop/food/starvation per D14 (5-min settlement, remainder `settleRemainderMs`, compounded decline, clamp); credited offline window (D12); seeded deterministic battle simulator; ArmyCap (D3); troop training/wounded (SYS §14–15); hero data (20), summoning with pity, skills, equipment, leveling (SYS §8–12); campaign 20 stages with stars; Sweep allowance (D2); JSON save with schemaVersion/migrations/3 backups/hash; welcome-back sheet; core UI screens. [I] unit tests for settlement split-equivalence and battle determinism are needed as acceptance tests.
Technical contracts still missing but derivable [I]: battle seed derivation (per stage/attempt), concrete JSON schemas (SYS §31 is illustrative), config/data file layout, debug/headless harness (SYS §31 pure function mentioned; no analytics spec — post-prototype telemetry).

## 6. Post-prototype balance decisions
−5%/h decline and floor 50 (D14); starvation penalty balance across army compositions; casual 2–3 session pacing vs SYS §2 targets (D11/D12); RL XP target inconsistency (~50,000 XP to RL20 vs ~1,000 XP/day; SYS §1) [U — effect on RL10 second-builder timing unverified]; hero XP/Husay supply and recommended-level vs level cap (D8, documented unresolved); gacha rates/pity; expedition value; trade arbitrage; cost growth ×1.45/time ×1.9; Dynasty value (SYS §30).

## 7. Deferred systems and features
Per SYS §0 and §29: real-money purchases, ads, PvP, alliances, server, multiple settlements, Historical Legends heroes; trusted-time/clock protection (D14); cap-reducing housing mechanics; Pista ng Ani and other Events beyond a stub; Achievements; Login calendar polish; art/audio beyond placeholders; cloud save.

## 8. Recommended first playable scope [R]
**Must include:** Dalisay settlement; buildings Bahay-Hari, Palayan, Kahuyan, Tahanan, Kamalig, Sanayan, Minahan, Pandayan, Bulwagan (Pantalan optional until KL3); resources/pop/food/starvation; T1–T2 troops (T3 if Stage 15 reached); heroes: all 20 as data, a subset (≈8, the five-class set) with art placeholders; summoning with tokens; hero level/skills/equipment basic; campaign **Stages 1–10** (Ch.1–2) with stars and Sweep; wounded recovery; offline return sheet; JSON save/load with backups.
**Placeholder content OK:** hero art/names (already placeholder), enemy visuals, Hatol/Ugnayan petitions (3–5 items), expeditions (1–2), events, audio.
**Can be disabled:** Dynasty/heirs, Trade (Pantalan), Diplomacy beyond Ugnayan display, Daily missions weeklies, Login calendar, Achievements, Events.
**Minimum UI:** Dashboard, Building/Upgrade, Hero Collection/Profile/Upgrade, Panawagan, Army, Campaign Map, Battle Prep/Results, Welcome-back sheet, Settings, Tutorial, Error catalog.
**Minimum save/load:** autosave (30 s/transaction/pause), `lastSavedUtc`, `settleRemainderMs`, 3 backups, hash, schemaVersion with migration hook, load-failure recovery dialog.
Full Stage 1–20 and all systems are a **second milestone**, not removal.

## 9. Implementation dependency map
| Phase | Build | Depends on | Independent tests | Completion |
|---|---|---|---|---|
| 0 | Data/config layout, ledger, save format, seeded PRNG, schemas | Freeze + blockers | Save/load/migration, ledger atomicity | Round-trip save with hash/backups |
| 1 | Time & settlement: 5-min steps, remainder, credited window, population/starvation | P0 | Split-equivalence, boundary, floor/clamp, backward-clock tests | Matches D14 §13 rules |
| 2 | Kingdom: buildings, builder, production, storage caps | P0, P1 | Cost/time tables, KL gating | Coherent resource loop offline/online |
| 3 | Battle simulator + ArmyCap + troops/wounded | P0 | Determinism with seed, formula unit tests, starvation modifier once | Reproducible results; stage 1–10 balance target |
| 4 | Heroes: roster, leveling, skills, equipment, summoning/pity | P0, P3 | Pity, XP tables | Hero strengthens army measurably |
| 5 | Campaign, stars, rewards, Sweep allowance | P3, P4, B1/B3/B4 resolved | Allowance bank/reset tests | Stage 1→10 playable loop |
| 6 | UI shell, offline-return sheet, tutorial | P1–P5 | Screen flows, empty/error states | End-to-end first session |
| 7 | Secondary systems (Hatol, Ugnayan, expeditions, missions) | P2, P5 | Per-system | Optional milestone |
| 8 | Headless balance harness/telemetry | P3 | 10k-run sweeps | Playtest data available |

## 10. Recommended remaining decisions
Only the four blockers: (B1) Sweep time source in a server-less MVP, (B2) one clock rule for daily resets, (B3) repeat-clear drop policy, (B4) wounded-troops-in-battle rule. Optional doc-only tidy-ups (not decisions): D8 recommended-level wording; seed-derivation note; concrete schema list. [R] no further balance decisions before prototype.

## 11. Final recommendation — **CONDITIONALLY READY**
Ready to freeze design and begin Phases 0–3 (save/ledger, settlement, kingdom, battle) now. Resolve B1–B4 before building Phase 5 (campaign rewards/Sweep) and daily missions. Balance concerns are post-prototype. Uncertainties: D2–D7 bodies and Phase 1A report not re-read; GAME_BIBLE only checked at heading level; RL XP inconsistency not quantified; no engine/implementation exists to verify feasibility.

### Counts
Blockers 4 (B1–B4) · Required MVP systems 13 (ledger, buildings, pop/starvation, offline window, battle sim, ArmyCap, training/wounded, heroes, campaign, Sweep, save/load, welcome-back sheet, core UI) plus 3 missing derivable contracts (seed derivation, concrete schemas, data layout) · Post-prototype items 10 · Deferred items 14 [counted from §§4–7].
