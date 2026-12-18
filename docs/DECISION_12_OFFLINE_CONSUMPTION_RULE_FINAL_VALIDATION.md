# DECISION 12 — OFFLINE CONSUMPTION RULE: FINAL VALIDATION (INVESTIGATION ONLY)

Status: **FINALIZED — OPTION C APPROVED.** See §13 (Final Decision Record). Sections 1–12 are the original investigation and are preserved unchanged; where they say "not approved", "proposed" or "recommended", §13 supersedes them. No specification, decision report, formula or game code was changed by this decision; Option C is **not implemented**.
Evidence labels: **[VD]** verified documentation · **[RS]** reproduced simulation (Decision 9–11 results re-run) · **[NS]** new simulation (Decision 12) · **[TA]** theoretical assessment · **[PD]** proposed design direction · **[UA]** unverified assumption.
Sources read: Decision 9–11 reports; SYS §4, §5, §7, §14, §15, §22, §27, §28; GAME_BIBLE audience table. Scratchpad: `eco12_TEMP.py`, `d12_TEMP.py`, `d12run_TEMP.py` (adds a session-time option to the Decision 11 model); outputs `d12_out.json`, `d12_corner.json`, `tab12_*.md`.

## 1. Executive summary
- **Option C is safe enough to recommend as a candidate rule, subject to conditions (§10).** The only C-specific weakness found is the ArmyCap corner case, and it is small and conditional: at most ≈ 119 Palay/day (≈ 1.7–2.4% of daily Palay production) when Palayan is at Kingdom Level and the army is at the highest observed ArmyCap; ≈ 644 Palay/day (≈ 11%) only if the player also leaves Palayan one level below KL **and** holds an army at cap [TA, from model formulas]. It reduces a *loss*; it never creates a net gain.
- **Production bonuses remove or shrink the corner:** the break-even Palayan bonus is 4.3% (KL5), 1.6% (KL7), 3.5% (KL8), 0% (KL10) at Palayan = KL; 18–23% if Palayan is one level behind [TA]. In simulation deficit days under C fall from 7 → 0 (1 session) as the bonus rises from 0% to 15% [NS].
- **It does not affect normal progression:** in the simulated profiles consumption exceeds production on 1 (3 sessions), 3 (2 sessions) and 7 (1 session) of 119 days under C — early-game, not cap-filling armies [NS].
- **Real-time systems stay consistent:** C changes only the consumption/starvation ledger. Construction, expeditions, training, wounded recovery, heir growth, trade cooldowns and daily/sweep clocks already use real timestamps and need no second clock; population growth is the only item needing a one-line decision (§6).
- **Clock and save risks are unaffected by the choice.** Forward-clock compression works under B, C and D alike for jumps ≤ the cap; rollback, multi-device and save-restore risks cannot be closed without server infrastructure (SYS already accepts this as residual risk) [VD/TA].
- **B and D do not offer a meaningful advantage over C** once schedule shape is tested: with two sessions at 7:00/15:00 (gaps 8+16 h) Stage 20 is day 57 (B), 48 (D4) and 45 (C); with gaps 4+20 h Stage 20 is not reached (B, D4) versus day 49 (C) [NS]. D has a dead zone between the cap and cap+G; B punishes missed days with starvation.
- **One-session play is supported but much slower under C** (KL10 d80, Stage 20 d83 vs d27.5/d36 for 3 sessions); the 24-hour sustainable army (256–1,102) is retained; at KL10 only C can sustain a Stage-20-sized army (≈ 915 troops) on one login a day (B 370, D4 726, D8 493) [TA].

## 2. Existing offline rules and relevant specifications [VD]
| Item | Rule | Source |
|---|---|---|
| Offline production | `min(now − last, 8 h + 0.5 h × KamaligL)` (13 h at L10) | SYS §4, §27 |
| Food/upkeep | `0.2×Pop + 0.25×Troops` per hour; Palay 0 → Pop −5%/h, troops −10% ATK/DEF; **no offline treatment** | SYS §7 |
| Pop growth | `+max(1, 3% × Pop)`/h if Palay > 0 | SYS §7 |
| Time handling | `lastSavedUtc`; `now < last` → 0 gain + flag; monotonic clock while running; wall-clock forward jump > 10 min treated as offline (capped); autosave every 30 s | SYS §27 |
| Sweep/daily clocks | Device clock not authoritative; trusted server time endpoint **does not exist in the MVP**; offline: `now = max(wallClock, lastSeenUtc)`, at most 1 reset per launch without a trusted source; bank accrues `+10×days`; "an offline-only client cannot be made exploit-proof… accepted" | SYS §27 |
| Saves | Local only; 3 rolling backups; SHA-256 error detection, not anti-cheat; export/import code is post-MVP | SYS §27 |
| Builder | Single queue, second at RL10 (baseline, unchanged) | SYS §5 |
| Timers | Wounded 20 min; heir stages 0–3/3–7/7–14/≥14 d "real time"; trade 2 h cooldown; expeditions 1/4/8 h with durability; training time per unit | SYS §14–§22 |
| Audience | "Short sessions, offline progress, clear goals" | GAME_BIBLE |
**Not documented [UA]:** whether food/upkeep continue offline; whether pop growth uses real or credited time; starvation severity while away.

## 3. Option C validation
Proposed rule [PD]: production credited `min(g, cap)`; food and upkeep charged `min(g, cap)` (the same credited duration); starvation and population decline use the credited window only; every other timer uses real elapsed time.
Checks:
1. **Consumption/production symmetry [TA].** Net Palay per absence `g`: `min(g,cap)×(p−c)`. Non-decreasing in `g` up to the cap, then flat, whenever `p ≥ c`. No login pattern yields more than the credited maximum; hourly logins equal continuous play.
2. **Reproduction of Decision 11 [RS].** 1 session S5/S10/S15/S20 = d7/36/65/83; 2 sessions d5/20/35/44; 3 sessions d5/14/26/36 (D11 values unchanged).
3. **Advantage for active players [RS].** None: 3-session runs differ from B by ≤ 2 days (S10 16→14).
4. **Starvation [RS/NS].** 0 starvation hours in every C run, including missed-day patterns (B: 62–420 h).
5. **Storage overflow [RS].** Unchanged by the rule (±1%); casual 11k Palay overflow over 120 days.
6. **Sustainable army [TA].** One login/day without bonuses: B 24–370, D4 141–726, D8 81–493, **C 256–1,102** (KL1–10). C therefore preserves the 24-hour sustainable army for everyone; B/D force one-session players below stage requirements (Stage 20 needs ≈ 915 troops).
7. **What C does not do [TA].** It does not equalize *accumulation*: a 1-session player credits ≈ 11 h/day, so the army grows ≈ 45% as fast; progress stays slow (§9).
Verdict: C is internally consistent on the checked criteria. Residual items are the ArmyCap corner (§4) and unspecified details (§6, §11).

## 4. ArmyCap exploit analysis
Definitions: `p = 90×1.18^(PalayanL−1)×(1+bonus)` Palay/h; `c = 0.2×Pop + 0.25×Army`; credited hours `cap = 8+0.5×KamaligL`. Observed ArmyCap per KL from Decision 8 profiles [RS]: KL5 431–514, KL7 584–688, KL8 650–833, KL10 762–1,101 (S20 up to 1,101).
| KL | 24 h break-even army n* | Observed ArmyCap | c/p at cap (min–max) | Break-even bonus b* at max cap | Deficit/h at max cap | Avoided/day, 1 login (cap h credited) | % of daily production |
|---|---|---|---|---|---|---|---|
| 5 | 484 | 431–514 | 0.92–1.04 | 4.3% | 7.5 | 101 | 2.4% |
| 7 | 673 | 584–688 | 0.91–1.02 | 1.6% | 3.8 | 47 | 0.8% |
| 8 | 793 | 650–833 | 0.88–1.04 | 3.5% | 9.9 | 119 | 1.7% |
| 10 | 1,102 | 762–1,101 | 0.79–1.00 | 0% | 0 | 0 | 0% |
Palayan one level below KL (hypothetical under-investment): c/p at max cap 1.23 (KL5), 1.20 (KL7), 1.22 (KL8), 1.18 (KL10); b* 23% / 20% / 22% / 18%; avoided/day up to 460 / 511 / 644 / 668 (8–13% of that day's production) [TA].
1. **Which combinations?** An army near the upper ArmyCap range (high Pamumuno: `Pam* ≈ 17` fills n* at KL5, ≈ 49 at KL8, ≈ 90 at KL10 — observed caps correspond to Pam ≈ 9 (KL5) to ≈ 90 (KL10, Pantas S20 profile)), at KL5/7/8, with Palayan at or below KL and no production bonuses. Kamalig level only sets credited hours: at KL8 max cap the avoided amount is 153/day (Kamalig 1) to 109/day (Kamalig 10).
2. **Meaningful advantage?** At Palayan = KL: ≤ 119 Palay/day ≈ 20 T1 troops-day of upkeep — below 2.4% of production. It is a loss reduction (the army is still a net drain), not income.
3. **Bonuses.** Any Palayan bonus ≥ 4.3% (Hagdanan +8%, advisor up to +14%, ruler 0.5%/RL, Pista +25% are all additive) closes it at Palayan = KL. Simulation: deficit days under C 7 → 4 → 2 → 0 for bonus 0 → 4 → 8 → 15% (1 session) [NS]. With Palayan one level behind, bonuses 18–23% are needed.
4. **Normal progression?** No. The corner needs an army at cap; the simulated armies are at `need+3` ≤ cap, and consumption/production stays 0.62–0.83 under C [NS]. Only deliberately cap-filling armies, mainly high-Pamumuno Pantas/Mamamana lines at KL5–KL8, approach it.
5. **Login-frequency manipulation?** Yes in principle but only for a deficit army: loss/day = `cap×D/gap_days` (KL8 max cap, D = 9.9/h): 119 (daily login), 60 (every 2 days), 40 (3), 17 (weekly) versus 238/day if online 24 h [TA]. Surplus armies (p > c) lose production faster than they save upkeep, so there is no incentive to log out.
6. **Larger with longer offline periods?** Yes, but bounded by the online loss: ≤ 24×D = 238 Palay/day (3.5% of production) at KL8 max; the player forgoes the same days of production and stage progress.
7. **Remedy?** Options: (a) document as an accepted limitation; (b) a "deficit floor" (charge `g` if net balance negative) — adds a discontinuity and a state-dependent rule; (c) tune ArmyCap/Palayan bonuses later. [PD]: (a), because the advantage is a few percent, self-limiting and not a source of net income.
**Theoretical vs demonstrated [TA vs NS]:** the corner is demonstrated analytically; **no simulated profile exhibits it** (deficit days occur only in early levels). It has not been tested with a player that fills ArmyCap with high-Pamumuno heroes — [UA].

## 5. Palayan production bonus sensitivity [NS]
Cell = clears S10/S15/S20 (days where consumption exceeded production), model `pal_mult = 1 + bonus`, 120 days, other assumptions as Decision 11.
| Sessions | Rule | +0% | +4% | +8% | +15% | +25% |
|---|---|---|---|---|---|---|
| 1 | B asym | 77/—/— (64) | 77/—/— (58) | 77/—/— (58) | 76/—/— (50) | 69/113/— (69) |
| 1 | C paused | 36/65/83 (7) | 36/65/83 (4) | 36/55/78 (2) | 36/64/79 (0) | 36/64/79 (0) |
| 1 | D grace4 | 62/79/110 (50) | 59/78/96 (50) | 59/77/94 (40) | 54/77/92 (17) | 49/70/92 (9) |
| 2 | B asym | 27/38/46 (13) | 25/35/43 (11) | 21/35/43 (9) | 22/33/41 (9) | 20/27/37 (5) |
| 2 | C paused | 20/35/44 (3) | 20/32/41 (3) | 12/25/44 (1) | 12/23/37 (1) | 12/22/35 (0) |
| 2 | D grace4 | 27/38/46 (13) | 25/35/43 (11) | 21/35/43 (9) | 22/33/41 (9) | 20/27/37 (5) |
| 3 | B asym | 16/26/36 (2) | 16/26/35 (2) | 14/25/32 (1) | 11/22/30 (0) | 11/19/30 (0) |
| 3 | C paused | 14/26/36 (1) | 11/26/35 (0) | 11/23/31 (0) | 11/22/30 (0) | 11/22/29 (0) |
| 3 | D grace4 | 16/26/36 (2) | 16/26/35 (2) | 14/25/32 (1) | 11/22/30 (0) | 11/19/30 (0) |
Reading:
- C keeps deficit days at 0–7 and one-session progress stable at 36/55–65/78–83 from 0 to 25% bonus; bonuses help B/D proportionally (B 1 session still never reaches S15 below 25%).
- Bonuses do not change the C vs B/D ordering; they close the ArmyCap corner (0 deficit days at ≥ 15% bonus for 1 session; 5% or fewer days elsewhere).
- Results are noisy (±2–4 days) because of path-dependent sweeps and army rebuild [UA on noise size].

## 6. Real-time system interaction analysis
| System | Current basis [VD] | Under C [PD] | Inconsistency? |
|---|---|---|---|
| Construction | Real timers (UI welcome-back "completed timers") | Unchanged | None |
| Expeditions | Real timers 1/4/8 h | Unchanged | None |
| Training queue | Real time per unit | Unchanged (≤ 1 h/day) | None |
| Wounded recovery | 20 min real | Unchanged | None |
| Heir growth, trade cooldown, event timers | Real time | Unchanged | None |
| Daily/sweep clocks | Separate 04:00-anchored clock (SYS §27) | Unchanged | None |
| Production (all resources) | `min(g, cap)` | Unchanged | None |
| **Food/upkeep + starvation** | not defined | `min(g, cap)` | By design |
| **Population growth** | 3%/h if Palay > 0 | **Decision needed:** real elapsed time (recommended) or credited | See below |
Population growth from 50% to 100% of cap takes ≈ 23 h at 3%/h; using real time versus credited time changes pop by at most the difference between 24 h and the credited 8.5–13 h (≤ one growth step), which changes food by ≤ 0.2×Δpop ≈ 10–30 Palay/h at most and tax Ginto by 0.08×Δpop — negligible [TA]. [PD]: use real elapsed time (no second clock), starvation penalties pause with consumption.
**Narrative check [TA]:** "after the harvest window ends the kingdom neither produces nor eats; ships, builders and recovery keep going." No contradiction appears in the specifications. A second game clock (Option A) is therefore not required; Decision 11 measured only ≈ 1 day difference between A and C.

## 7. Clock, multi-device and save-restore risks
| Risk | Current protection [VD] | Effect of B/C/D | Can the offline client prevent it? |
|---|---|---|---|
| Forward clock jump | > 10 min = offline, capped per jump | Repeated jumps ≤ cap compress time under all rules; B charges the same consumption as C for jumps ≤ cap | No — only partial detection (compare wall-clock delta with a monotonic reference such as Android `elapsedRealtime` within one boot) [TA]; SYS already accepts ≈ 11% of KL10 daily production per cheat launch for sweeps (+10 attempts) |
| Backward clock | `now < last` → 0 gain + flag | None | Yes for gain; reset behaviour afterwards [UA] |
| Repeated launches | Autosave every 30 s; each launch settles `min(gap, cap)` | None; short gaps credit tiny amounts | Yes |
| Multiple devices | Local only; no sync in MVP | None | Not applicable; export/import (post-MVP) creates divergent copies, no merge [TA] |
| Save rollback/restore | 3 rolling backups, SHA-256 (error detection only) | None; restoring an older save reverts spending as well as gains | No; needs server authority (SYS §29 "server-authoritative-ready") |
| Login/logout cycles | — | Credited = elapsed; no gain from splitting | Yes |
Quantification [TA]: a player who jumps forward by the cap hours k times per real day gets `k × cap` credited hours (e.g. 5 × 13 h = 65 h) of production *and* matching consumption; the sinks are the storage cap and spendable Palay. B's full-`g` consumption penalises only jumps greater than the cap, which a cheater will not use, so B's deterrent value is ≈ 0. **Limitation:** without a trusted server time source these risks cannot be reliably prevented; SYS §27 records this and accepts it for the single-player MVP.

## 8. Comparison of Options B, C and D
Clears are S10/S15/S20 (days), 120-day runs, 80 mission points [RS].
| Criterion | B asymmetric | C paused | D grace (4 h / 8 h) |
|---|---|---|---|
| Sustainable army, 1 login/day, KL1→10 | 24 → 370 | **256 → 1,102** | 141 → 726 / 81 → 493 |
| Missed-day consequence | Starvation 62–420 h per run, army shrinks | None beyond lost session (≈ +1 day KL) | 0–7 h (D4); more for D8 |
| Resource accumulation | Same production; extra upkeep | Same production; upkeep matches credited | Between B and C |
| Exploit potential | Mild deterrent for jumps > cap only; no corner case | ArmyCap corner (≤ 2.4% of production) | Return-time dead zone |
| 1 session | 77/—/— | **36/65/83** | 62/79/110 · 76/—/— |
| 2 sessions (8/20) | 27/38/46 | **20/35/44** | = B |
| 3 sessions | 16/26/36 | **14/26/36** | = B |
| System complexity | None | Low (clip consumption at settlement) | Medium (extra parameter) |
| Compatibility | No spec change; undocumented consumption stays implicit | Fits SYS §27 formula `min(now − last, cap)` | New parameter |
**Schedule-shape test (2 and 3 sessions) [NS]**
| Sessions / times (gaps) | Rule | Clears S10/15/20 | Army d30/d60 | Starvation h | Credited h/day |
|---|---|---|---|---|---|
| 2: 8/20 (gaps 12+12) | B asym | 27/38/46 | 410/879 | 1.3 | 22.7 |
| 2: 8/20 (gaps 12+12) | C paused | 20/35/44 | 498/880 | 0 | 22.7 |
| 2: 8/20 (gaps 12+12) | D grace4 | 27/38/46 | 410/879 | 1.3 | 22.7 |
| 2: 8/20 (gaps 12+12) | D grace8 | 27/38/46 | 410/879 | 1.3 | 22.7 |
| 2: 7/15 (gaps 8+16) | B asym | 30/45/57 | 295/880 | 12.5 | 20.0 |
| 2: 7/15 (gaps 8+16) | C paused | 20/37/45 | 484/880 | 0 | 20.0 |
| 2: 7/15 (gaps 8+16) | D grace4 | 22/40/48 | 332/879 | 0 | 20.0 |
| 2: 7/15 (gaps 8+16) | D grace8 | 30/45/57 | 295/880 | 12.5 | 20.0 |
| 2: 6/10 (gaps 4+20) | B asym | 37/110/— | 65/711 | 0.1 | 16.1 |
| 2: 6/10 (gaps 4+20) | C paused | 12/37/49 | 469/880 | 0 | 16.1 |
| 2: 6/10 (gaps 4+20) | D grace4 | 27/47/— | 260/892 | 0 | 16.1 |
| 2: 6/10 (gaps 4+20) | D grace8 | 37/110/— | 173/711 | 0 | 16.1 |
| 3: 8/13/21 (5+8+11) | B asym | 16/26/36 | 204/876 | 0 | 23.8 |
| 3: 8/13/21 (5+8+11) | C paused | 14/26/36 | 255/877 | 0 | 23.8 |
| 3: 8/13/21 (5+8+11) | D grace4 | 16/26/36 | 204/876 | 0 | 23.8 |
| 3: 8/13/21 (5+8+11) | D grace8 | 16/26/36 | 204/876 | 0 | 23.8 |
| 3: 7/8/22 (1+14+9) | B asym | 16/28/39 | 572/879 | 0 | 22.3 |
| 3: 7/8/22 (1+14+9) | C paused | 12/27/35 | 737/877 | 0 | 22.3 |
| 3: 7/8/22 (1+14+9) | D grace4 | 20/28/39 | 572/876 | 0 | 22.3 |
| 3: 7/8/22 (1+14+9) | D grace8 | 16/28/39 | 572/879 | 0 | 22.3 |
- **B and D are sensitive to when the two sessions fall:** 2 sessions at 8/20 → S20 d46; at 7/15 → d57 (B), d48 (D4); at 6/10 → not reached (B, D4, D8). C gives d44 / d45 / d49 and 0 starvation in all three.
- **Hybrid grace return-time cliff [TA/NS].** Net Palay for the KL5 example (400 troops, cap 10.5 h): D4 +222 at the cap, −9 at 12 h, −392 at 14.5 h and *flat* thereafter; D8 reaches −1,006 and is flat beyond 18.5 h. Marginal cost of staying away is −c per hour between `cap` and `cap+G`, then 0: a dead zone where returning late is penalised but staying away longer is not. C has no dead zone (flat after the cap); B has no plateau (−153/h indefinitely).
- **Clustered 3 sessions** (7/8/22) cost 2.4 days in KL10 (29.9 vs 27.5) under every rule — the pace effect comes from builder starts, not offline accounting [NS].
Neither B nor D provides a meaningful advantage over C other than a stronger "check in" incentive (B) and the absence of the ArmyCap corner (B: none; D: reduced).

## 9. Supported activity range assessment
| Statement | Justified? | Evidence |
|---|---|---|
| One session/day is supported but slower under Option C | **Yes, with the caveat "slower" ≈ 2.3–2.9×** | Army sustainability retained (256–1,102); S10 d36, S20 d83, KL10 d80 vs 3 sessions d14/d36/d27.5 [RS]; with the RL10 second builder KL10 d59 [RS]; relies on mission-point and expedition assumptions [UA] |
| Two sessions/day provide a reasonable progression experience | **Yes under C** | KL10 d40, S20 d44–49 across schedule shapes, army ≈ 880 by d60, no starvation [RS/NS]; ≈ 10 days behind the SYS §2 table; "reasonable" is a design judgement |
| Three sessions/day are faster without balance changes | **Yes for KL, partly for campaign** | KL5/7/9/10 d9.9/16.6/23.6/27.5 vs SYS d7/14/21/30; Stage 20 d36 vs SYS "Day 30: KL10 + Stage 20" (≈ 6 days late) [RS] |
Constraints respected [PD]: no daily login requirement, no extra rewards for more sessions; the model's pace differences come from builder starts and mission/expedition volume; sweep allowance already accrues without login (Decision 2). Do not set 3 sessions as a target.

## 10. Recommendation and supporting evidence [PD — not approved]
**Recommended option: C — paused consumption after the credited duration**, with these conditions:
1. Food/upkeep, starvation and population decline use `min(g, cap)`; all unrelated timers use real elapsed time (no second clock).
2. Population growth uses real elapsed time (or document the credited alternative; effect negligible).
3. Document the ArmyCap corner as an accepted limitation (≤ ≈ 119 Palay/day at Palayan = KL), and re-check it when Palayan bonuses (advisors, decrees) and ArmyCap per hero are finalized.
4. State the clock/save limitations as already accepted in SYS §27; do not market the rule as exploit-proof.
5. Specify the supported activity range as "2–3 sessions typical, 1 session supported but slower" without login requirements.
6. Keep the existing builder baseline (manual starts, second builder at RL10).
Evidence: §3–§8. Alternatives if you prefer a stronger check-in incentive: D4 (accept the dead zone and schedule-shape penalties) or B with explicit expectations (accept starvation and a stalled 1-session game).

## 11. Remaining risks and unresolved questions
- Starvation effects on combat while away and exact pop-decline rule [UA].
- Real behaviour of ArmyCap for max-Pamumuno armies [UA]; Palayan bonus availability at KL5–KL8 [UA].
- Backward-clock recovery (reset `lastSaved`), forward-jump detection, multi-device and rollback: not solvable offline [TA].
- Model noise (±2–4 days) and assumptions: mission points 80, expedition counts, net-value sweep policy, one stage/day processing [UA].
- Whether pop growth should be real-time or credited (negligible).
- RL10 timing (model day 19–37) versus the SYS target 1,000 RL XP/day [UA, reported in Decision 11].

## 12. Final decision options for user approval
*(Original wording preserved. Outcome: **option 1, Adopt Option C, was approved with the conditions in §13.** Options 2–5 were not selected.)*
1. **Adopt Option C** (with conditions 1–6) as the proposed rule — recommended.
2. **Adopt Option D** with a defined grace (e.g. 4 h) — accepts a return-time dead zone and schedule-shape sensitivity.
3. **Keep Option B** and state that one session/day is unsupported — accepts the starvation-prone 1-session experience (S5 d58, 62–420 starvation hours with missed days).
4. **Adopt C but add a deficit-floor guard** (charge full `g` when production < consumption) — closes the corner, adds a discontinuity; not recommended.
5. **Defer** until Palayan bonus and ArmyCap per hero data exist.
No option is approved or finalized by this report.


## 13. FINAL DECISION RECORD — OPTION C APPROVED (FINALIZED)
Approved by the user after review of this report. Investigation results, comparisons and unresolved questions in §1–§12 are unchanged; no simulation result or assumption was altered.

### 13.1 Approved offline accounting rule (FINALIZED)
1. Production receives offline credit up to the existing Kamalig-based cap: `min(elapsed, 8 h + 0.5 h × KamaligL)`.
2. Food consumption continues during the credited offline duration.
3. Army upkeep continues during the credited offline duration.
4. Food consumption and army upkeep **pause** after the credited duration, until the player returns.
5. Starvation effects apply only during the credited consumption window.
6. Population growth continues in real time.
7. Construction, expeditions, training, wounded recovery, heir growth, trade cooldowns and daily/Sweep clocks retain their existing real-time behaviour.
8. **No second game clock** is introduced.

### 13.2 Approved supporting conditions
- **ArmyCap corner case:** the identified conditional loss-reduction opportunity (§4) is accepted as an **MVP limitation**. No deficit guard and no additional economy mechanic is introduced.
- **Clock and save limitations:** forward-clock jumps, save restoration/rollback, multi-device copies and related offline limitations (§7) are documented as **accepted MVP risks** under the existing offline architecture (SYS §27). They are **not claimed to be fully prevented**. No server infrastructure is introduced and timekeeping is not redesigned.
- **Supported activity range:** 2–3 sessions per day = typical progression basis; 1 session per day = supported, but slower. No login requirements, session rewards or mechanics intended to force additional sessions.
- **Builder:** one builder with manual construction starts; documented second builder at Ruler Level 10; no queue-ahead change.

### 13.3 Items retained for future re-evaluation (not part of the approved rule)
- Re-evaluate the ArmyCap corner case when Palayan production bonuses (advisors, decrees, Hagdanan, ruler perks) and ArmyCap per hero are finalized (§4, §5).
- Starvation effects on combat while away, and the exact population-decline behaviour within the credited window [UA].
- Backward-clock recovery (resetting `lastSaved`), forward-jump detection, multi-device and rollback behaviour: not solvable offline (§7); revisit only if server infrastructure is approved.
- Model assumptions and noise (±2–4 days): mission points, expedition counts, net-value sweep policy, one stage/day processing, RL10 timing versus the SYS RL XP target (§11).
- The SYS §2 pacing gap at 2 sessions (≈ 10 days) and at Stage 20 for 3 sessions (≈ 6 days) are recorded observations, not changes.

### 13.4 Scope of this finalization
Only this report was edited. **Specifications are not yet updated:** SYSTEMS_SPECIFICATION §4, §7, §27 and any UI text must be aligned to this rule in a separately authorized step; Option C is not implemented and no game code was written. Decisions 1–11, GAME_BIBLE, SYSTEMS_SPECIFICATION and UI_UX_BLUEPRINT are unmodified.
