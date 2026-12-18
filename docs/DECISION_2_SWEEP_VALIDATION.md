# DECISION 2 — SWEEP ECONOMY VALIDATION
*STATUS: **APPROVED — Option A with the final rules in §9; docs updated (SYS §10/§16/§17/§27, UI §11/§12/§24). Sections 1–8 are the pre-approval analysis; §9 supersedes them where they differ.** Original header: analysis only. GAME_BIBLE, SYSTEMS_SPECIFICATION and UI_UX_BLUEPRINT are **not** modified. Nothing here is implemented. Refs: SYS = Systems Specification, REP = PHASE_1A_VALIDATION_REPORT.*

## 1. Current-System Baseline

**Documented rules in play** — Sweep: 3★ stages only, instant, same simulator, same casualty rules, no limit, no stamina (SYS §15, §17). First clear: Ginto `80+30s`, Palay and Kahoy `60+25s` each, Aral Small `2+⌊s/3⌋`, 1 token (bosses 10). Repeat: **40% of the resource reward** (SYS §17). Hero battle XP `50+20s`, **half on repeats** (SYS §10). Casualties: 75% wounded (back in 20 min), 25% dead (SYS §15). VU: Palay 1, Kahoy 1.2, Bakal 2.5, Ginto 5 (SYS §4).

| Stage | First-clear resources (VU) | Repeat @40% (VU) | Hero XP/sweep (3 heroes, half) | Aral if repeats drop it |
|---|---|---|---|---|
| 1 | 737 | 295 | 105 | 200 XP |
| 5 | 1,557 | 623 | 225 | 300 |
| 10 | 2,582 | 1,033 | 375 | 500 |
| 15 | 3,607 | 1,443 | 525 | 700 |
| 20 | 4,632 | 1,853 | 675 | 800 |

**Key findings (measured)**
1. **Era-matched armies cannot Sweep their own stage.** The strongest army the cap allows (Stages 5/10/15: cap 330/420/600) cannot reach 3★ (≥ 60% HP, ≤ 6 rounds) at its own stage. Sweep exists only for over-leveled players replaying lower stages. Stage 20 cannot be swept even by a Dakila Pantas L50 with the cap army (1,334 T3: 63% HP, 7 rounds).
2. **Matched/weak repeats lose resources at every stage but Stage 1.** Casualties are 58–78% of the army (T1/T2/T3 troops cost 18–60 VU each):

| Stage | Army | n | HP left | Dead | Replace (VU) | Net @40% |
|---|---|---|---|---|---|---|
| 1 | weak/matched (era) | 75 | 41% | 11 | 184 | +111 |
| 1 | 3★ (era) | 135 | 83% | 6 | 97 | +198 |
| 5 | weak / matched | 295 / 325 | 27% / 42% | 54 / 48 | 992 / 879 | −369 / −256 |
| 10 | weak / matched | 365 / 410 | 23% / 42% | 71 / 60 | 2,616 / 2,207 | −1,583 / −1,175 |
| 15 | weak / matched | 495 / 550 | 25% / 41% | 93 / 81 | 6,030 / 5,266 | −4,587 / −3,823 |
| 20 | weak / matched | 985 / 1,100 | 22% / 40% | 192 / 164 | 12,435 / 10,627 | −10,582 / −8,774 |

3. **Over-matched ("late-game farmer") armies profit.** A KL10 farmer (Dakila Pantas L50 + Bihira lieutenant, Sibat, all Talim) chooses the troop tier and size that minimize replacement cost while still reaching 3★:

| Stage | Best army | HP left | Dead / sweep | Replace (VU) | Net @40% | Break-even repeat % | Sweeps per 20-min window |
|---|---|---|---|---|---|---|---|
| 1 | 860 T1 | 99% | ~2.3 | 42 | **+253** | 5.7% | 79 |
| 5 | 1,200 T2 | 98% | ~5.5 | 203 | **+420** | 13.0% | 33 |
| 10 | 1,320 T3 | 98% | ~8 | 503 | **+530** | 19.5% | 25 |
| 15 | 1,320 T3 | 91% | ~29 | 1,866 | −423 | 51.7% | 6 |
| 20 | not 3★-eligible | — | — | — | — | — | — |

   (The +226/sweep in REP X1 was one non-optimal T3-300 army at Stage 5; the optimized value is +420.)
4. **Nothing binds the farming rate except taps.** Wounded troops return in 20 min, but 25–79 consecutive sweeps fit in one window, so ≈ 1,800–5,700 sweeps/day are possible in theory (Stage 10: 530 VU × 1,800 ≈ 954k VU/day ≈ **21×** KL10 production of 45,135 VU/day). Time saved per Sweep is unquantifiable (battle length at 1×/4×/Skip is **missing**).
5. **A Stage 10 sweep ≈ 17 min of full KL10 production** (530 VU vs 1,880 VU/h).
6. **Casualties never matter for farmers:** ≈ 0.1–0.6% of a 1,334 army dies per sweep.

## 2. Methodology and Assumptions
| Item | Assumption (flagged; none are canon) |
|---|---|
| Tools | `sw.py`, `sw2.py`, `sw3.py` in the scratchpad (reuse `bs.py`, `hero.py`, `eco.py`); deterministic battles (no ±5% roll) |
| 3★ | Interpreted as **all of**: win, ≥ 60% HP left, ≤ 6 rounds (SYS §16 is ambiguous) |
| Era armies | Dakila Mandirigma + Bihira lieutenant, XP-limited levels (L7 @KL2, L11 @KL4, L19 @KL8), Sibat, all Talim; Stage 1 = Bagwis L1 alone, Hanay, 50/50 Bantay/Talim; Stage 20 era = Dakila Pantas L50 |
| Farmer | Dakila Pantas L50 + Bihira Mandirigma lieutenant, KL10, Sanayan L10, cap 1,334; picks tier/size to minimize replacement cost subject to 3★ |
| Dead replacement | Paid in VU at unit cost; replacement is immediate (generous to the farmer); wounded unavailable until recovered |
| Reward | Repeat = r × first-clear Palay/Kahoy/Ginto (no Bakal in the table); no Aral/equipment/tokens unless stated |
| Production comparator | Base output of 4 producers at level = KL, no advisors/tax: KL1 10.2k, KL2 12.0k, KL4 16.7k, KL8 32.4k, **KL10 45.1k VU/day** |
| Practical cap | **300 sweeps/day** as a tap-limited "dedicated farmer" (my assumption, not a documented value) |
| Not simulated | Equipment drop value, Aral value (VU), Perlas, tokens, boss-only Dakila gear on repeats (no drop table exists) |

## 3. Results — Options A, B, C

### Option A — Daily Sweep limit (shared across all stages; reward unchanged at 40%)
| Daily limit | Best stage | Net VU/day | % of KL10 production | Hero XP/day (Stage 10, 3 heroes) | Bank cap 2N burst day |
|---|---|---|---|---|---|
| 5 | 10 | 2,649 | 5.9% | 1,875 | 10 sweeps = 5.3k VU |
| **10** | 10 | **5,298** | **11.7%** | 3,750 | 20 sweeps = 10.6k VU (23%) |
| 15 | 10 | 7,947 | 17.6% | 5,625 | 30 sweeps = 15.9k VU (35%) |

- **Shared pool**: farmer concentrates on Stage 10 (best net); a per-stage limit would be N × stages and multiply the output (≈ ×3 across profitable stages), so the pool must be shared.
- **Carry-over**: capped bank (≤ 2N) changes burst size only; long-run average stays ≤ N/day. Without carry-over a missed day is lost (frustration).
- **Progression impact**: income +6–18% of production at KL10 (≈ 15% at KL4 on Stage 1: 253 × 10 = 2.5k of 16.7k). Hero XP at N=10 ≈ 3.75k/day ≈ **the whole estimated normal Aral supply (≈ 4k/day, REP §1.5)** — i.e., it would double hero XP supply. Not a bug, but it must be a conscious decision (it overlaps the open XP-supply finding H3). With drops (if Aral dropped on repeats): +5k XP/day more (**missing rule**).

### Option B — Reduced repeat rewards, unlimited attempts
| Repeat % | Net/sweep: S1 / S5 / S10 / S15 | Best-stage daily at 300 sweeps | vs KL10 production |
|---|---|---|---|
| 25% | +142 / +187 / +142 / −964 | 56k VU | **124%** |
| 40% | +253 / +420 / +530 / −423 | 159k VU | **352%** |
| 50% | +327 / +576 / +788 / −62 | 236k VU | **524%** |

- Profitability exists at **any** repeat % above the break-even (5.7% S1, 13.0% S5, 19.5% S10, 51.7% S15). Only ≤ 5% would be unprofitable everywhere, which makes repeat clears pointless (≈ 37 VU at Stage 1) and depends on current unit costs.
- Casualties **cannot** be relied on to cap the loop: overkill armies lose ≈ 1–2%.
- Theoretical unbounded output (wounded cycle) is 40×–100× the 300-sweep figure. **Option B cannot satisfy "no unlimited profitable loop" and "repeats still useful" together.**

### Option C — Hybrid (allowance at 40%, reduced after; first clear separate)
| Allowance N | Rate after | Allowance VU | Overflow VU (300-sweep cap) | Total/day | % of KL10 production |
|---|---|---|---|---|---|
| 5 | 10% | 2,649 | 9,404 | 12,053 | 26.7% |
| 10 | 10% | 5,298 | 9,244 | 14,542 | 32.2% |
| 15 | 10% | 7,947 | 9,085 | 17,032 | 37.7% |
| 10 | 15% | 5,298 | 19,931 | 25,229 | 55.9% |
| 5 / 10 | **0%** | 2,649 / 5,298 | 0 | 2,649 / 5,298 | 5.9% / 11.7% |

- Any non-zero overflow rate above 5.7% is farmable at Stage 1 (+32 VU/sweep at 10% × ~295 sweeps). Only 0% (≡ Option A) or ≤ 5% (fragile) is safe; at 5% overflow is worth ≈ 0.
- Therefore C reduces to A in every safe configuration, with extra rules (two reward tiers in UI).

## 4. Comparison

| Metric | Option A (limit) | Option B (reduced %) | Option C (hybrid) |
|---|---|---|---|
| Farming prevention | **Strong** — hard ceiling, 6–18% of production | **None** — profitable at ≥ 6–20% depending on stage; 124–524% of production | Weak–moderate unless overflow ≤ 5% (then ≡ A) |
| Player convenience | Good for 10/day; visible counter | Highest freedom, but rewards trivial/limits inflation | Good, but confusing two reward tiers |
| Progression speed | +6–18% income, hero XP ≈ +100% at N=10 | Unbounded (breaks campaign pacing) | +27–56% (10–15% overflow) |
| Economic stability | **High** | Low | Medium–low |
| Implementation complexity | Low (counter + reset) | Low, but needs tuning forever | Medium (two tiers) |
| Player frustration risk | Low–medium (daily cap; mitigated by bank) | Low early, high when players discover farming is mandatory | Medium (reward drop-off feels punitive) |

## 5. Recommended Design — Option A (shared daily allowance with a small bank)

Chosen because it is the only option whose ceiling is **independent of troop costs, hero strength and tap rate**; every other design relies on casualty cost, which overkill armies drive to ≈ 0. Fits mobile play: 10 sweeps/day ≈ one short session; nothing is forced; first clears and normal production keep their purpose (Sweep ≈ +12% of production at KL10).

## 6. Proposed Exact Rules and Values (**proposals — need your approval**)
| # | Rule | Value |
|---|---|---|
| R1 | Daily Sweep allowance (shared by all stages and by manual replays) | **10** |
| R2 | Reset time | with daily missions (04:00 device-local); see X2 clock dependency |
| R3 | Bank | unused allowance carries over; **max bank 20** (start-of-day allowance = min(20, bank+10)) |
| R4 | Repeat resources | **40%** of first-clear Palay/Kahoy/Ginto (unchanged canon) |
| R5 | After allowance is spent | Sweep disabled; manual replays give **no** repeat rewards (no XP, no drops) — so the allowance cannot be bypassed by replaying |
| R6 | Eligibility | 3★ with all three conditions (win, ≥ 60% HP, ≤ 6 rounds); Sweep re-simulates with the current army and is **unavailable if the result isn't 3★-grade** |
| R7 | Casualties | unchanged (same engine, 75% wounded / 25% dead); **no artificial casualties** |
| R8 | Hero XP on Sweep | **option 1:** canon "half" (Stage 10: 375 XP/sweep; 3.75k/day at N=10) · **option 2:** 25% (Stage 15: 262 XP/sweep; 2.6k/day) |
| R9 | Aral, equipment, tokens, boss-only gear on Sweep | **none** (first clear and normal play only); bosses' 10 tokens first clear only |
| R10 | Monetization | extra Sweeps are **not** purchasable (consistent with SYS §28) |
| R11 | UI | counter on Campaign Map and Battle Prep ("Sweeps today 7/10 · bank 14"), reset time shown |

## 7. Acceptance Criteria (measurable)
| # | Criterion | Check | Expected with R1–R11 |
|---|---|---|---|
| 1 | No unlimited profitable loop | Max daily net from repeats for any army ≤ 15% of that KL's daily production | 11.7% at KL10; ≤ 15% at KL4 |
| 2 | Allowance bypass impossible | After allowance, repeat reward = 0 for Sweep **and** manual replays | R5 |
| 3 | First clear meaningful | First-clear reward ≥ 2.5× repeat reward and first clears unaffected | 2.5× by canon |
| 4 | Repeats useful | 10 sweeps/day yield ≥ 5% of daily production | 11.7% |
| 5 | Troop recovery relevant | Wounded/dead rules unchanged; non-farmer (matched/weak) repeats stay net-negative | Table §1.2 |
| 6 | Normal production relevant | Ratio sweeps/production ≤ 15% at every KL; production not replaced | 6–18% |
| 7 | Campaign not trivialized | Sweep never unlocks stages; Stage 20 not sweepable; 3★ prerequisite | Verified |
| 8 | XP not distorted | Sweep-derived hero XP ≤ 100% of baseline Aral supply/day | Option 1: 94% at Stage 10 but **131% at Stage 15**; option 2: ≤ 66% |

## 8. Remaining Questions Requiring Your Approval
1. Allowance size (5 / **10** / 15) and bank cap (none / **20**).
2. **Manual replays**: apply the same allowance (recommended) or leave them unrewarded?
3. **Hero XP on Sweep**: half (canon) or 25%? This interacts with the open XP-supply decision.
4. **Aral/equipment/token/boss-gear drops on repeats**: none (recommended) or a reduced chance?
5. **3★ definition** (all three conditions) — confirm; SYS §16/§17 are ambiguous.
6. **Reset clock**: device clock (exposes X2 clock-forward reset of the allowance) or a monotonic rule?
7. **Missing parameters:** battle animation length (time saved), whether wounded troops can fight before recovery, whether Sweep can be used with a different army than the saved one.
8. Whether to keep Sweep MVP-scope at all (alternative: remove it and keep manual replays under the same allowance).

*Stopped as instructed. No documents other than this report were created or changed (3 scratch scripts added outside the project).*

---

## 9. Final Approval, Validation and Documentation Record

### 9.1 Approved rules (final)
10 attempts/day, shared by all stages and by Sweep + manual replay; bank max 20; reset 04:00; first-clear rewards unchanged; repeat resources 40%; **repeat hero XP 25% of first-clear XP** (`0.25×(50+20s)` per army hero; canon "half" removed); casualties unchanged; after the allowance: no repeat rewards (replays allowed, stars still count). **★★★ = victory + ≥ 60% total army HP + victory ≤ 6 rounds, same battle** (only Sweep-eligible rating). Ruler XP 10 on repeats follows the allowance (my reading of "no further repeat-clear rewards").
*Interpretation flag:* "25% of normal repeat-clear XP" was read as 25% of first-clear XP (the approved Option-2 value). If it meant 25% of canon's half (12.5%), every XP figure below halves.

### 9.2 Clock / reset (specified in SYS §27; not exploit-proof offline)
Server UTC authoritative when online (**needs a time endpoint, outside MVP scope**); fixed UTC-offset anchor (no time-zone hopping); monotonic clock within a session; rollback ignored; unverified forward jumps credit ≤ 1 reset/launch; multi-day absence → `min(20, bank+10×days)`; on sync, surplus credit removed (floor 0). Residual: offline clock-forward + relaunch = +10 attempts/launch.

### 9.3 Validation results (`sw4.py`, scratchpad; reference model of the rules, not game code)
| Check | Result |
|---|---|
| 10/day, 30 days, spend daily | 300 attempts (= 10×30) |
| Play every 2nd day (bank 20) | 300 (bank adds burst only, no extra total) |
| Play every 3rd day | 200 (overflow beyond bank lost) |
| 7 days away (verified) | bank 20 (not 70) |
| 25 attempts mixing Sweep/manual over stages 1/5/10/15 | **10 rewarded** — no bypass by stage or method |
| Clock rollback 6 days | bank/last-seen unchanged |
| Offline unverified relaunch ×5 with +30 d | +10 per relaunch (residual risk confirmed) |
| Server reconcile (surplus-credit removal) | arithmetic only; the exercised case had no surplus, so the removal branch is **untested** |

**10 consecutive Sweeps/day, farmer armies (no replacement mid-batch, dead replaced after):**
| Stage | Army | 3★-grade wins | Dead / wounded (20 min) | Available after | Gross | Replace | **Net/day** | % of KL10 production (45,135) |
|---|---|---|---|---|---|---|---|---|
| 1 | 860 T1 | 10/10 | 23 / 68 | 89.5% | 2,948 | 418 | **2,530** | 5.6% |
| 5 | 1,200 T2 | 10/10 | 57 / 172 | 80.9% | 6,228 | 2,122 | **4,106** | 9.1% |
| 10 | 1,320 T3 | 10/10 | 86 / 257 | 74.1% | 10,328 | 5,544 | **4,784** | **10.6%** |
| 15 | 1,320 T3 | 5/10 (6 wins) | 230 / 689 | 30.4% | 14,428 | 14,862 | **−434** | −1.0% |

- Max net with 10 attempts = **4,784 VU/day (10.6%)**; a bank-20 burst day ≈ 9.6k (21%), but the average cannot exceed 10/day. Meets criterion ≤ 15%.
- Casualties are the engine's own; the recovery rule matters: after 10 sweeps 11–26% of troops are wounded/unavailable, and **Stage 15 sweeping depletes the army** (only 6 wins, 5 are 3★-grade) so Sweep there is self-limiting.
- *Not artificially increased:* the corrected net (4,784) is lower than the earlier single-sweep estimate (5,298) only because the army shrinks across a real batch.

### 9.4 Hero XP at 25% (3 army heroes; first-clear XP unchanged)
| Stage | XP/sweep | 10 attempts/day | Bank-20 burst | % of normal supply (≈ 4k/day*) | Canon "half" would be |
|---|---|---|---|---|---|
| 1 | 52.5 | 525 | 1,050 | 13% | 1,050 |
| 5 | 112.5 | 1,125 | 2,250 | 28% | 2,250 |
| 10 | 187.5 | 1,875 | 3,750 | 47% | 3,750 |
| 15 | 262.5 | **2,625 (max)** | 5,250 | 66% | 5,250 |
| 20 | not sweepable | — | — | — | — |
\*Normal supply ≈ 4k/day is the REP §1.5 estimate (an assumption, itself open under finding H3).

Time to the documented targets (total XP for 3 heroes: L30 = 237k, L40 = 486k): baseline 59 d / 122 d → with Sweep at Stage 5: 46 / 95 d · Stage 10: 40 / 83 d · Stage 15: 36 / 73 d. Sweep XP shortens progression by 22–40% but the L30/L40 targets still need most of 30 days of normal play, so normal progression stays relevant; hero XP is now useful without replacing it (≤ 66% of baseline supply, within criterion 8).

### 9.5 Bypass review
| Vector | Status |
|---|---|
| Switch stages / switch Sweep ↔ manual | Closed (single counter) |
| Replay after allowance | Closed (no rewards) |
| Defeat loops / star farming | No rewards on defeat; stars never consume allowance |
| Time-zone hopping | Closed (fixed anchor) |
| Clock rollback | Closed |
| Offline clock-forward + relaunch | **Open** (+10/launch); impact ≤ 10.6% of KL10 production per relaunch |
| Repeat drops (Aral/gear/tokens/boss gear) | **Undecided** — would reopen farming if enabled |
| Time endpoint | Not in MVP scope; online rule inactive until approved |

### 9.6 Files changed
`SYSTEMS_SPECIFICATION.md` (§10 XP, §16 stars, §17 allowance block, §27 clock bullet + save `sweep` field), `UI_UX_BLUEPRINT.md` (§11, §12, new repeat-clear banner, §24 two rows), this report. `GAME_BIBLE.md`: no change needed (no Sweep content).

### 9.7 Remaining risks / open items
1. Offline clock-forward residual (unfixable without a time source). 2. Time endpoint = new infrastructure (approval). 3. Drops on repeat clears undecided. 4. XP supply baseline (H3) still open. 5. Wounded availability during recovery undefined. 6. Daily missions still use the old device-clock rule. 7. "25%" interpretation (25% of first-clear vs 12.5%). 8. Reconcile-removal branch untested.
