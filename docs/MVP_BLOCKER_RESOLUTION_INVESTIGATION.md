# MVP Blocker Resolution Investigation

Status: **Investigation only. Nothing finalized; no design document modified.** Labels: **[APPROVED]** existing approved rule · **[OPEN]** documented but unresolved · **[CALC]** verified calculation (this report, arithmetic on documented formulas) · **[SIM]** simulation assumption from earlier reports · **[REC]** recommendation · **[U]** unverified.

## 1. Executive summary
- **A (Sweep clock):** a server is **not mandatory**. Decision 2 already marks the time endpoint "outside MVP scope"; its offline rules (2)–(5) work without it. The conflict is wording: SYS §27 rule (1) is written as if a server exists. **Clarification** suffices.
- **B (Daily reset):** daily missions (device-local 04:00) can be reset repeatedly by timezone changes; Sweep cannot (fixed anchor). Recommend reusing the Sweep `dayIndex` for all daily resets. Needs a **small approval** because SYS §24 explicitly defers daily missions to "their own decision".
- **C (Repeat rewards):** D2 fixes repeat rewards to 40% Palay/Kahoy/Ginto, 25% hero XP, Ruler XP 10. Aral, tokens, equipment and boss gear on repeats are undefined. Recommend **none** (D2's list is exhaustive). Needs a **small decision**.
- **D (Wounded):** D2's own validation modelled wounded troops as **unavailable until recovered**. Recommend formalizing that. Small decision with strong existing evidence.
- **Ruler XP / RL10:** RL10 needs **8,884 cumulative XP** [CALC]. At D11's modelled ≈470 XP/day it arrives ≈day 19 (3 sessions), 24–25 (2), 32–37 (1) [SIM]. The "1,000 XP/day" target is unsupported by documented sources; the 50k estimate is arithmetically ≈53.7k. **Post-prototype balance concern, not an MVP blocker**; documentation should be clarified.

## 2. Documents inspected (targeted sections only)
`MVP_DESIGN_FREEZE_READINESS_AUDIT.md` (blockers §4); SYS §1, §12, §14–15, §17, §24, §27 and §5 builder line; UI grep for wounded/clock/daily-reset lines (UI §§2, 10, 12–13, 19, 23, 24, 25); `DECISION_2_SWEEP_VALIDATION.md` (§9 final record, §1/§4 risk text, lines 40–55, 142, 210); D8 (lines 18–20, 34, 66, 116); D9 (lines 18, 27, 106); `DECISION_10_OFFLINE_ACCOUNTING_CASUAL_PACING.md` (the actual filename; lines 32, 169 only); D11 (lines 17, 154–160, 196–204, 237, 246); D12, D13 (§5–6), D14 (§13) from earlier work this session. D3, D6 via grep. `GAME_BIBLE.md` was **not** consulted for rewards [U]. The requested name `DECISION_10_OFFLINE_ACCOUNTING_BUILDER_RULES.md` does not exist.

## 3. Blocker A — Sweep time source
1. **Current requirement [APPROVED, D2 §9.2]:** server UTC authoritative when online, "**needs a time endpoint, outside MVP scope**"; fixed UTC-offset anchor; monotonic clock in-session; rollback ignored; unverified forward jumps credit ≤ 1 reset/launch; multi-day absence → `min(20, bank+10×days)`; server reconciliation removes surplus credit. Open item 2 in D2 §: "time endpoint = new infrastructure (approval)".
2. **Mandatory?** No. It is a **proposed protection**; rules (2)(3) are the offline-first path. [CALC from D2 §9.3] offline unverified relaunch ×5 with +30 d gives +10 per relaunch; server cannot be assumed.
3. **Client protections documented [APPROVED]:** fixed `anchorOffset` (no tz hopping); monotonic in-session time; `now = max(wallClock, lastSeenUtc)` (rollback grants/removes nothing); ≤ 1 reset per launch for unverified jumps; bank cap 20.
4. **Remaining exploits [APPROVED residual]:** advance device clock + relaunch = +10 attempts per launch (≈11% of KL10 daily production each, D2 §27 text); save restore/rollback; multi-device. Net D2 bypass table: no bypass by stage/method; the server-reconcile removal branch is **untested** [D2].
5. **Contradiction?** SYS §27 (1) vs SYS §0 is a **documentation inconsistency**, not a contradiction of D2 (D2 itself says outside MVP). Side effect: a genuine multi-day absence earns only one reset per launch without a trusted clock [I from rule 3] — players returning after 3 days get +10, not +20/+30.
6. **[REC] smallest MVP rule:** keep D2 rules (2)–(4) with the offline limit "≤ 1 reset per launch"; mark rule (1) and (5) as **post-MVP / only if a time endpoint is ever approved**; state plainly the residual exploit. Compatible with D2 (rule values unchanged), D12/D14 (clock risks accepted; `lastSavedUtc` never lowered), and SYS §0. No backend introduced.
**Resolution type:** clarification (wording), plus confirmation that "≤ 1 reset per launch" is acceptable for returning players.

## 4. Blocker B — Daily mission reset
| System | Rule [APPROVED/OPEN] | Tz change effect |
|---|---|---|
| Sweep allowance | `dayIndex = ⌊(trustedUtc − anchorOffset − 04:00)/24h⌋`, offset fixed at game start (D2/SYS §27) | None (fixed anchor) |
| Daily missions, weekly, login calendar | "Reset 04:00 device-local" (SYS §24); UI §19 "missions refreshed safely"; SYS §27 says missions "keep their own rule until their own decision" [OPEN] | Device-local boundary moves with timezone: [I] an eastward/westward change can cross 04:00 twice in a day or skip it — repeated reset possible; also local-clock edits |
1. Missions pay: 5×20 activity points; chests Ginto, Aral, Husay, tokens, Perlas (SYS §24). Value of an extra reset ≈ one extra mission set per tz hop [I]; not quantified.
2. Same policy needed? Yes — two different clocks in one game gives the Sweep fix no point and confusing UI ("Daily reset" notification, UI §23).
3. **Derivable without new system [REC]:** reuse the existing `dayIndex`/`anchorOffset`/`max(wallClock,lastSeenUtc)` rule for daily missions, weeklies (`weekIndex = ⌊dayIndex/7⌋` [A], needs approval) and the login calendar. Hatol (every 8 h real time), expeditions and timers are unaffected.
4. **Players who travel:** reset occurs at 04:00 in the **home timezone captured at start**, possibly at an odd local hour; accepted limitation. Changing device clock still yields ≤ 1 reset/launch (as Sweep).
**Compatibility:** D2 unchanged; D12 (daily clocks stay real-time); D14 §13 (backward clock grants no credit). **Resolution:** small design decision (SYS §24 explicitly defers it).

## 5. Blocker C — Repeat-clear rewards
First-clear table [APPROVED, SYS §17]: Ginto `80+30s`; Palay/Kahoy `60+25s`; Aral Small `2+⌊s/3⌋`; 1 Panawagan Token (boss 10); equipment per §12 (≈30% Karaniwan, 8% Bihira, boss-only Dakila, rate unspecified); hero XP `50+20s` per army hero; Ruler XP `40+10s`.
| Reward | Current documented behaviour | Exploit/impact | Essential to MVP? | [REC] repeat behaviour |
|---|---|---|---|---|
| Palay/Kahoy/Ginto | 40% with allowance, none at 0 [APPROVED D2] | D2 §9.3 net ≤4,784 VU/day (10.6% of KL10) [SIM]; Stage 15 self-limiting | Yes | Unchanged |
| Hero XP | 25% of first-clear per army hero [APPROVED] | ≤2,625/day (Stage 15) [SIM] | Yes | Unchanged |
| Ruler XP | 10 per reward-earning repeat [APPROVED reading, D2 §9.1 flags as "my reading"] | ≤100/day [CALC] | Yes | Confirm: awarded only while allowance remains |
| Aral | Not in D2 list; first clear only [OPEN: D8 line 20, D2 line 55 "no drop table"] | If added, new sink-free faucet; D8 values 103 Aral S ≈ 10,300 XP one-time [D8] | No | **None** on repeats |
| Tokens (Panawagan) | First clear only (SYS §17 "Rewards (first clear)") | Repeats would farm summons (pity, rarity) | No | **None** |
| Equipment | §12 "drops from campaign stages" — silent on repeat [OPEN] | If each of 10 sweeps rolls: 3 Karaniwan + 0.8 Bihira/day ≈ 408 + 857 VU/day ≈ 1,265 VU/day (≈2.8% KL10 production) [CALC, assumes per-clear rolls, VU from SYS §4 crafting costs]; Dakila boss-only unquantifiable (no rate) | No: crafting at Pandayan exists; D8 models gear by purchase | **None** on repeats (equipment from first clear + crafting) |
| Boss gear | Dakila boss-only, rate undefined [OPEN] | Unquantified | No | First clear only; define rate in a later gear decision |
| Sweep vs manual | Same allowance, same rewards [APPROVED] | D2 bypass table closed | Yes | Unchanged |
| First-clear rewards | Unchanged [APPROVED] | — | Yes | Unchanged |
**[REC]:** repeats grant **only** what D2 enumerates; every other drop is first-clear only. Compatible with D2 (multipliers and allowance untouched), D6/D8 (gear modelled via crafting; drop rates already flagged unmodelled). **Resolution:** small design decision (a one-line rule). First-clear equipment drop **rates per clear** are separately undefined [OPEN] — non-blocking if gear is craftable.

## 6. Blocker D — Wounded troops
1. **Documented [APPROVED SYS §15]:** 75% of lost troops become wounded, restored after 20 min (+10 pp with Pagpapala); remaining 25% lost; wounded still consume food. UI §10 shows wounded timer, §12/13 wounded/food warning, "wounded return timer (20 min)". Whether wounded are **deployable** is [OPEN] (SYS §17, D2 line 142, D9 line 27).
2. **Evidence:** D2 §9.3 modelled "wounded unavailable until recovered" ("Available after" 89.5% / 80.9% / 74.1% / 30.4% after 10 sweeps) [SIM]; D2 relied on that for the 10.6% net result. D3 did not simulate wounded [D3 line 114].
3. **If wounded could fight:** recovery becomes meaningless, and D2's unbounded-loop concern (25–79 sweeps per 20 min) returns for the unrewarded part (replay still possible) [I]; they would also change D2's modelled casualty economics (not recomputed).
4. **If blocked:** [CALC from D2] after 10 sweeps 11–26% of troops are unavailable for 20 min; early-game stages have unlimited manual attempts so players wait ≤ 20 min or train replacements. Bottleneck minor; Stage 15 sweep is self-limiting by design.
5. **[REC]:** wounded troops are **not deployable** until recovered; they remain counted toward upkeep and (as trained troops) not toward the *deployable* number; ArmyCap formula unchanged. Recovery timer runs in real time (consistent with D12/D14 real-time list). **Open detail [U]:** whether each battle's wounded have an independent 20-min timer (assumed in D2's model) versus a shared timer; UI shows a single chip. Needs clarification alongside the rule. **Resolution:** small design decision.

## 7. Ruler XP and RL10 builder progression
**Documented [APPROVED SYS §1/§5]:** `XP_to_next(RL)=80×RL^1.5`; sources: building completion `10×new level`, stage first clear `40+10s`, repeat win 10, daily mission 30, expedition 20/40/60, summon 5, achievement 100; RL10 = second builder (free); target "~1,000 XP/day → RL≈20 by Day 30. *Playtest.*"
**[CALC]:**
- Cumulative XP to **RL10 = 8,884**; to RL20 = **53,708** (SYS says "≈50,000": minor mismatch).
- 1,000 XP/day × 30 days = 30,000 → RL16, not RL20 [CALC]; the documented 50k-vs-30k inconsistency is real.
- One-time pools: all 10 buildings to L10 ≈ 5,400 XP (540 per building, `Σ10×L`, L2–10; exact starting-level XP unverified [U]) + all 20 first clears 2,900 = **≈8,300 XP**, i.e. ≈93% of RL10 from finite sources; the rest must come from recurring sources.
- Recurring ceiling documented: dailies 5×30 = 150 + repeat clears ≤10×10 = 100 + expeditions (slot- and time-limited) + summons 5 each. A 1,000/day target would need ≈750 from expeditions/summons — not supported by documented rates [I].
**Existing model [SIM, D11 line 200]:** ≈470 RL XP/day (3 sessions) → RL10 at day **19** (3 sessions) / **24–25** (2) / **32–37** (1). D11 excluded summons and achievements. Second builder effect vs manual: KL10 −3 / −7 / −21 days.
**Answers:** (1) 8,884 XP. (2) ≈day 19 / 24–25 / 32–37 [SIM]; ≈day 9 at the unsupported 1,000/day target. (3) Available mid-game, after KL10 pacing for 3 sessions is nearly achieved (SYS §2 target KL10 day 30 vs manual model day 27.5; second builder arrives day 19 against a manual-restart KL10 of day ≈27.5 [SIM, D11]) — so it helps late, not early; for 1-session players it arrives around KL8–10. (4) The single builder with manual starts is the intended pacing mechanism (D11: SYS §2 targets match manual restart); it is a **pacing constraint, not a failure**; the RL10 builder modestly relieves it. (5) **Not an MVP blocker**: it changes timing only, uses documented formulas, needs playtest data, and no implementation dependency. **Documentation clarification (non-decision):** replace "1,000 XP/day / ~50,000" with measured targets after playtest. Unchanged: formulas, RL10 unlock.

## 8. Consolidated blocker matrix
| Item | Status | Evidence | Classification after review | Resolution type |
|---|---|---|---|---|
| A Sweep clock | Wording conflict, D2 consistent | D2 §9.2; SYS §0, §27 | Not a hard blocker | Clarification |
| B Daily reset | Genuine gap | SYS §24, §27; D2 §9.2 | Blocker (small) | New small decision |
| C Repeat drops | Open | SYS §17; D2 line 55; D8 line 20 | Blocker (small) | New small decision |
| D Wounded deployability | Open; D2 model assumes unavailable | SYS §15, §17; D2 §9.3 | Blocker (small) | New small decision (strong evidence) |
| Ruler XP/RL10 | Inconsistent target | SYS §1; D11 | POST-PROTOTYPE | Doc clarification |

## 9. Clarification vs new decision
- **Clarification only:** A; RL XP wording (50k / 1,000-per-day labelled as unvalidated targets).
- **Small decisions needed:** B (shared reset clock, weekly index), C (repeats grant only D2's list), D (wounded not deployable + timer model).
- Nothing requires reopening D2, D3, D12, D14.

## 10. Recommended next steps
1. Approve (or amend) the three small rules B, C, D and the A wording.
2. Then a single **documentation alignment** pass (SYS §15, §17, §24, §27; UI §19, §23).
3. Then freeze the MVP design; record RL XP and equipment-drop rates as playtest items.
Limitations: no new simulations run; arithmetic only; GAME_BIBLE not consulted; building starting-level XP and expedition XP rates unverified.
