# DECISION 11 — SUPPORTED ACTIVITY RANGE AND OFFLINE/BUILDER RULE SELECTION (INVESTIGATION ONLY)

Status: **Investigation complete, awaiting review.** No rule, value, formula or design document was changed. Decisions 1–10 are not modified or reopened. Everything marked [P] is a proposal, not an approved rule.
Labels: **[F]** documented fact · **[U]** undefined in the documents · **[A]** simulation assumption · **[M]** measured by the model (`eco11_TEMP.py`, `d11_TEMP.py`, `d11run_TEMP.py`; outputs `d11_out.json`, `d11_cap.json`, `d11_boundary.json`) · **[T]** theoretical exploit/boundary assessment (analysis, not simulated) · **[P]** proposal.
Model basis: Decision 10's model plus three switches (missed days, a second builder from a chosen day, session-time daily events) and a fix so the sweep allowance accrues +10 per missed day (Decision 2). With the switches off it reproduces Decision 10 (casual S5 d49→d8; normal S20 d36; 2-session S20 d46/d44; 3-session KL10 d27.5). Runs use 120 days so casual reaches KL10. Mission points are fixed at 80 for all session counts [A], as in Decision 10.

## 1. Executive summary
- **[M] Offline rule choice matters only for one-session play.** Two- and three-session players are within 0–2 days of identical outcomes across rules B, A, C and D (e.g. 3 sessions S20 d36 under all; 2 sessions S20 d46 asymmetric vs d44 paused). Casual (1 session) moves from S5 d58 / S10 d77 / S15 and S20 not reached in 120 days (asymmetric) to S5 d7 / S10 d36 / S15 d65 / S20 d83 (paused).
- **[M/F] Options A (frozen) and C (paused consumption) give nearly identical campaign results here but are not equivalent systems [T].** Measured differences: casual KL10 d80.6 vs d80.1, S20 d84 vs d83. They differ in what stops during credited-time expiry: construction, expeditions, training/recovery timers, population growth, event/daily clocks. A needs a second "game clock" for everything; C only clips consumption.
- **[T] No consumption-avoidance exploit exists while Palay production per hour exceeds consumption per hour** (true for any army at or below the 24-hour sustainable size). The only perverse incentive appears for an army larger than that: ArmyCap is 0.69–1.06× the 24-hour sustainable army (no production bonuses) at KL5–KL10 [M]; the deficit at the top of that range is ≈ 10 Palay/h at KL8 and vanishes with any production bonus ≥ ≈ 4% [T].
- **[M] A missed day costs about one day of KL progress in every session pattern (+1 day per missed day); activity pattern matters through total sessions, not their distribution.** Under asymmetric accounting a missed day also causes starvation (62–420 h over the runs; 0–7 h under paused or grace rules). So B is proportional for Kingdom Level (KL) but disproportionate for army health.
- **[M] Three sessions are not an excessive advantage in production** (credited production 23.8 vs 22.7 h/day vs 11.0 h/day for 1 session) **but are a large advantage in builder starts** (KL10 d27.5 vs d40.4 vs d80.1). The gap is the builder cadence, not the economy.
- **[M] Builder:** queue depth 1 ≈ a second builder from day 0 (identical KL results): KL10 d14.9 / d20.9 / d41.1 for 3 / 2 / 1 sessions, about half manual-restart times. The documented RL10 second builder (model unlock: d19 / d24–25 / d32–37 for 3 / 2 / 1 sessions) shortens KL10 by 3 / 7 / 21 days (asymmetric rule).
- **[P] Directions for review (not selected):** (1) state the offline consumption rule; paused consumption after the credited time is the safest and fairest candidate in this analysis (§10); (2) keep the single builder with manual starts, preserve the RL10 second builder; (3) treat 2–3 sessions/day as the design range, with 1 session explicitly "supported, slower" only if rule C or a grace rule is adopted.

## 2. Existing documented rules [F]
Offline production `min(elapsed, 8 h + 0.5 h×KamaligL)` (SYS §4, §27) · storage overflow lost · food/upkeep `0.2×Pop + 0.25×Troops`/h with starvation penalties (SYS §7) — **no offline treatment** · single builder queue, second at RL10, cancel refunds 80% (SYS §3, §5) · welcome-back sheet lists capped resources, completed timers and healed troops (UI §25) · UI "Add to queue (when 2nd builder at RL10)" and "Queued" toast (UI §6–7) · RL XP sources: building completion `10×level`, stage first clear `40+10×stage`, daily mission 30, repeat win 10, expedition 20/40/60, achievement 100; `XP_to_next = 80×RL^1.5` (≈ 8,885 XP cumulative to reach RL10); the SYS target "~1,000 XP/day → RL≈20 by Day 30" is stated as *Playtest* · SYS §2 pacing: casual 3 sessions/day KL5 d7, KL7 d14, KL9 d21, KL10 d30 · sweep allowance accrues 10/day, bank max 20 (Decision 2) · wounded restored after 20 min; 75% of losses wounded (SYS §15).
**[U]:** offline consumption/starvation; whether one builder can queue ahead; whether the UI "Queued" toast implies a queue for a single builder; minimum supported activity; behaviour on clock rollback beyond "0 gain and flag".

## 3. Offline accounting comparisons
Definitions [A]: **B** asymmetric (production `min(g,cap)`, consumption full `g`); **A** frozen (production, consumption, construction, population growth progress only for credited time); **C** paused (production and consumption both `min(g,cap)`; construction/expeditions/pop growth in real time); **D** hybrid (consumption `min(g, cap+G)`), G = 4 or 8 h.
| Sessions | Rule | KL5/7/8/10 (day) | Clears S5/10/15/20 | Army d30 / d60 | Starvation h | Overflow lost | Credited prod. h/day |
|---|---|---|---|---|---|---|---|
| 1 | B asym | 29.5/48.6/59.7/80.1 | 58/77/—/— | 93 / 38 | 1.2 | 0 | 11.0 |
| 1 | A frozen | 29.5/49.6/59.7/80.6 | 7/36/65/84 | 98 / 214 | 0 | 11,129 | 11.0 |
| 1 | C paused | 29.5/49.6/59.7/80.1 | 7/36/65/83 | 98 / 214 | 0 | 11,582 | 11.0 |
| 1 | D grace4 | 29.5/49.6/59.7/80.1 | 7/62/79/110 | 245 / 222 | 0 | 3,777 | 11.0 |
| 1 | D grace8 | 29.5/49.6/59.7/80.1 | 36/76/—/— | 172 / 111 | 0 | 1,286 | 11.0 |
| 2 | B asym | 14.9/24.9/30.0/40.4 | 5/27/38/46 | 410 / 879 | 1.3 | 98,646 | 22.7 |
| 2 | A frozen | 14.9/24.9/30.0/40.4 | 5/20/35/44 | 498 / 880 | 0 | 98,322 | 22.7 |
| 2 | C paused | 14.9/24.9/30.0/40.4 | 5/20/35/44 | 498 / 880 | 0 | 98,322 | 22.7 |
| 2 | D grace4 | 14.9/24.9/30.0/40.4 | 5/27/38/46 | 410 / 879 | 1.3 | 98,646 | 22.7 |
| 2 | D grace8 | 14.9/24.9/30.0/40.4 | 5/27/38/46 | 410 / 879 | 1.3 | 98,646 | 22.7 |
| 3 | B asym | 9.9/16.6/20.0/27.5 | 5/16/26/36 | 204 / 876 | 0 | 115,240 | 23.8 |
| 3 | A frozen | 9.9/16.6/20.0/27.5 | 5/14/26/36 | 255 / 877 | 0 | 114,658 | 23.8 |
| 3 | C paused | 9.9/16.6/20.0/27.5 | 5/14/26/36 | 255 / 877 | 0 | 114,658 | 23.8 |
| 3 | D grace4 | 9.9/16.6/20.0/27.5 | 5/16/26/36 | 204 / 876 | 0 | 115,240 | 23.8 |
| 3 | D grace8 | 9.9/16.6/20.0/27.5 | 5/16/26/36 | 204 / 876 | 0 | 115,240 | 23.8 |
Reading [M]:
- 2–3 sessions: rule effect is limited to Stage 10 (27→20 days for 2 sessions; 16→14 for 3). Armies stay healthy (d60 army ≈ 880 in every case).
- 1 session: B leaves a ≈ 38–93-troop army; C/A reach 214 by day 60; grace 4 h gives S5 d7, S10 d62, S20 d110; grace 8 h gives S5 d36, S10 d76 and no S15/S20 (approaches B).
- Hybrid grace is "free" for gaps ≤ cap+G: with 2 or 3 sessions the longest gap (≈ 11–13 h) never exceeds cap+4, so D4 ≡ B for them.
- Overflow: 2-session players overflow ≈ 98k Palay, 3-session ≈ 115k, in the 120-day run — storage cap, not consumption, is the leak. Casual 0–12k.
**A versus C equivalence [T + M].** Same resource flows; differences in *other* systems:
| System | A frozen | C paused |
|---|---|---|
| Construction timers | stall after cap (Hari L10 14 h vs cap 13 h would need two sessions) | run in real time (matches UI "completed timers") |
| Expeditions, training, wounded recovery | stall beyond cap | real time (trivial at ≤ 1 h/day) |
| Population growth / starvation | frozen | grows in real time with no food charge (saturates in ≈ 10 h) |
| Daily/sweep/event clocks (wall-clock, Decision 2 / §27) | need a second clock or an exemption | unaffected |
| Implementation | game-time clock for all timers | clip consumption at settlement |
| Measured campaign difference | casual KL10 d80.6, S20 d84 | casual KL10 d80.1, S20 d83 |
They are **not equivalent**; they only look equivalent in campaign days because builds and recovery are short relative to the cap.

## 4. Exploit and boundary-case analysis
**Net Palay by login pattern [T, analytic]**, KL5, 400 troops, Pop 267, Palayan L5 174.5 Palay/h, cap 10.5 h (Kamalig L5), consumption 153.4/h:
| Login pattern (24 h unless noted) | Hours | Production credited h | B asym | A/C paused | D grace 4 h | D grace 8 h |
|---|---|---|---|---|---|---|
| 1 login/24h | 24 | 10.5 | -1,849 | +222 | -392 | -1,006 |
| 2 logins 12+12 | 24 | 21.0 | -17 | +443 | -17 | -17 |
| 2 logins 16+8 | 24 | 18.5 | -453 | +390 | -223 | -453 |
| 3 logins 8+8+8 | 24 | 24.0 | +506 | +506 | +506 | +506 |
| 3 logins 5+8+11 (like 13:00/21:00/08:00) | 24 | 23.5 | +419 | +496 | +419 | +419 |
| 24 logins hourly | 24 | 24.0 | +506 | +506 | +506 | +506 |
| miss a day (48h gap) | 48 | 10.5 | -5,531 | +222 | -392 | -1,006 |
| 72h absence | 72 | 10.5 | -9,213 | +222 | -392 | -1,006 |
- Net Palay is highest when credited hours are highest in every rule; **no rule rewards logging out** when production exceeds consumption. Under C, A the net per gap is `min(g,cap)×(p−c)`: always ≥ 0 for p > c and increasing in `g` up to cap.
- B: one login/day nets −1,849 Palay/day for this army; a 48 h gap −5,531, 72 h −9,213 (starvation, Pop −5%/h). Missed days are punished by hours of unpaid upkeep.
- D4/D8 shrink but do not remove that penalty; there is a cliff at `cap+G` (returning earlier is better), so D adds a "return before X hours" incentive.
- **Repeated login/logout [T].** Each settlement is `min(gap, cap)`; splitting an absence into many short logins gives the same credit as continuous play: no extra gain. Short sessions are fine under every rule (e.g. hourly login = 24 credited hours).
- **Going offline to avoid upkeep [T/M].** In the model ArmyCap/sustainable-army ratio is 0.89–1.06 (KL5), 0.87–1.02 (KL7), 0.82–1.05 (KL8), 0.69–0.90 (KL10) over all hero profiles seen in Decision 8 [M]. At ratio >1 under C an oversize army loses less Palay per day offline than online (cost ∝ credited hours); the magnitude is small (KL8 maximum ≈ −10/h, ≈ 3% of consumption) and disappears with any Palayan bonus ≥ 4% (advisor, Hagdanan +8%, ruler 0.5%/RL). It is therefore a theoretical corner, not a campaign-level exploit [T].
- **Clock manipulation [T, based on SYS §27].** A forward wall-clock jump >10 min is treated as offline time and capped at the offline cap: every jump of ≤ cap hours grants that many hours of production *and* (under A/C/B alike for g ≤ cap) matching consumption, while construction and expedition timers also advance. Repeated jumps therefore compress time under **every** rule; the consumption rule changes nothing for jumps ≤ cap. For g > cap, B charges full-g upkeep with capped production (a mild deterrent); C/A/D do not. This risk predates Decision 11 and is outside the offline rule choice; Decision 2 already treats the device clock as non-authoritative for sweeps.
- **Backward clock [T].** SYS §27 gives 0 gain and a flag; if `lastSaved` is not reset afterwards, the next honest return could earn at most the cap — no gain, but the reset rule is [U].
- **Storage overflow while offline [M].** Production stops at cap under every rule; overflow loss is unaffected by consumption rules (±1%).
- **Starvation offline [U/M].** B starvation hours: 0–3 (regular 2–3 sessions), 62–420 with missed days; combat penalties (−10% ATK/DEF) are not modeled.
**Test cases not run** (theoretical only): multi-device sessions, save-restore rollbacks, DST/time-zone changes, mid-session crash, and server-time failure of the sweep clock.

## 5. One-, two- and three-session activity comparisons [M]
Per-session assumptions [A]: sessions at 12:00 (1), 08:00/20:00 (2), 08:00/13:00/21:00 (3); expedition counts per slot per day 1/1/1, 2/2/2, 3/3/2; 80 mission points; sweeps with the net-value policy; hero supply as Decisions 8–10.
| Metric | 1 session | 2 sessions | 3 sessions |
|---|---|---|---|
| KL5/7/8/10 (day, manual restart) | 29.5 / 48.6 / 59.7 / 80.1 | 14.9 / 24.9 / 30.0 / 40.4 | 9.9 / 16.6 / 20.0 / 27.5 |
| Campaign clears S10/15/20, rule B | 77 / — / — | 27 / 38 / 46 | 16 / 26 / 36 |
| Campaign clears S10/15/20, rule C | 36 / 65 / 83 | 20 / 35 / 44 | 14 / 26 / 36 |
| Credited production h/day | 11.0 | 22.7 | 23.8 |
| Builder idle h until KL10 (manual) | 1,861 | 909 | 598 |
| Army d30 / d60, rule B | 93 / 38 | 410 / 879 | 204 / 876 |
| Army d30 / d60, rule C | 98 / 214 | 498 / 880 | 255 / 877 |
**Answers**
1. *Can one-session players maintain a viable army?* Under B, no (army 38 at d60, S5 on d58). Under C or grace 4 h, yes (214 troops by d60; S10 d36 or d62; S20 d83 under C; d110 with grace 4 h; not reached with grace 8 h). Rule-dependent [M].
2. *Does two-session play provide a reasonable experience?* KL10 d40, S20 d44–46, armies healthy under every rule; slower than the SYS table (KL10 d30) by ≈ 10 days. Reasonable on this model; whether 10 days late is acceptable is a design call.
3. *Does three-session play create excessive advantages?* Production is only +5% over 2 sessions; the KL pace gap is 47% (manual restart) because of builder starts (3 vs 2 per day). Queue depth 1 leaves the gap at 40% (d14.9 vs d20.9); depth 2 narrows it to 19% (d12.5 vs d14.9) [M].
4. *Missed day?* See §6.
5. *Disproportionate punishment of irregular schedules?* KL: no (§6). Army health under B: yes.
6. *Supported range?* The model supports 2–3 sessions under every rule and 1 session only under C/A or a grace rule; see §10.
**Trade-offs of supporting one session [P-neutral].** Pros: matches "short sessions, offline progress" (Game Bible); avoids starvation traps; no value changes under C. Cons: KL10 d80 and S20 d83 (vs d27.5/d36), a wider pace gap between 1 and 3 sessions (≈ 2.9×), and C's "free offline upkeep" semantics. Designing around 2–3 sessions keeps the SYS table closer (3 sessions) and avoids deciding what 1 session should mean, but leaves it with a stalled early game under B.
**Consistency across KL [M].** In every session pattern the rule effect concentrates at KL2–KL6 (casual S5/S10, 2-session S10) and vanishes after KL7 for 2–3 sessions; sustainable-army ratios (§4) are similar across KL5–KL8 (0.8–1.06) and looser at KL10 (0.69–0.90), so the findings are not specific to one KL.

## 6. Missed-day and irregular-activity analysis [M]
Patterns [A] (events at the first session of the day): regular; one missed day per week (days 6, 13, …); three missed days (10–12); two missed days every 10; light days (session 1 only on even days; for 2–3 sessions).
| Sessions | Rule | Pattern | KL7 / KL10 | Clears S10/15/20 | Starvation h | Army d30/60 |
|---|---|---|---|---|---|---|
| 1 | B asym | regular | 49.6 / 80.1 | 77/—/— | 2.9 | 77/162 |
| 1 | B asym | miss 1 day/week | 57.6 / 93.1 | 88/—/— | 232.9 | 73/175 |
| 1 | B asym | miss 3 days (10-12) | 52.6 / 83.1 | 80/—/— | 69.0 | 55/133 |
| 1 | B asym | miss 2 days/10 | 61.6 / 98.1 | 82/—/— | 419.5 | 32/53 |
| 1 | C paused | regular | 49.6 / 80.1 | 43/65/83 | 0 | 319/216 |
| 1 | C paused | miss 1 day/week | 57.6 / 93.1 | 33/75/98 | 0 | 390/526 |
| 1 | C paused | miss 3 days (10-12) | 52.6 / 83.1 | 32/68/86 | 0 | 253/532 |
| 1 | C paused | miss 2 days/10 | 61.6 / 98.1 | 35/85/104 | 0 | 190/488 |
| 1 | D grace4 | regular | 49.6 / 80.1 | 62/79/— | 0 | 245/222 |
| 1 | D grace4 | miss 1 day/week | 57.6 / 93.1 | 75/92/— | 0 | 142/244 |
| 1 | D grace4 | miss 3 days (10-12) | 52.6 / 83.1 | 65/82/— | 0 | 261/264 |
| 1 | D grace4 | miss 2 days/10 | 61.6 / 98.1 | 76/97/— | 0 | 242/391 |
| 2 | B asym | regular | 24.9 / 40.4 | 25/38/45 | 0 | 406/879 |
| 2 | B asym | miss 1 day/week | 28.9 / 46.4 | 23/40/56 | 113.2 | 487/885 |
| 2 | B asym | miss 3 days (10-12) | 27.9 / 43.4 | 28/41/48 | 68.6 | 488/882 |
| 2 | B asym | miss 2 days/10 | 30.9 / 48.4 | 23/45/60 | 257.7 | 177/831 |
| 2 | B asym | light days (1 session on even days) | 33.4 / 53.9 | 27/57/73 | 222.2 | 326/769 |
| 2 | C paused | regular | 24.9 / 40.4 | 20/35/44 | 0 | 500/879 |
| 2 | C paused | miss 1 day/week | 28.9 / 46.4 | 23/40/51 | 0 | 556/885 |
| 2 | C paused | miss 3 days (10-12) | 27.9 / 43.4 | 23/38/47 | 0 | 562/882 |
| 2 | C paused | miss 2 days/10 | 30.9 / 48.4 | 14/43/53 | 0 | 480/909 |
| 2 | C paused | light days (1 session on even days) | 33.4 / 53.9 | 27/47/58 | 0 | 487/641 |
| 2 | D grace4 | regular | 24.9 / 40.4 | 25/38/45 | 0 | 406/879 |
| 2 | D grace4 | miss 1 day/week | 28.9 / 46.4 | 25/44/53 | 1.9 | 427/886 |
| 2 | D grace4 | miss 3 days (10-12) | 27.9 / 43.4 | 28/41/48 | 0 | 488/882 |
| 2 | D grace4 | miss 2 days/10 | 30.9 / 48.4 | 33/46/60 | 0.7 | 328/831 |
| 2 | D grace4 | light days (1 session on even days) | 33.4 / 53.9 | 29/53/69 | 0 | 376/874 |
| 3 | B asym | regular | 16.6 / 27.5 | 16/25/36 | 0 | 361/877 |
| 3 | B asym | miss 1 day/week | 18.6 / 31.5 | 16/30/40 | 61.8 | 506/880 |
| 3 | B asym | miss 3 days (10-12) | 19.6 / 30.5 | 15/28/39 | 70.9 | 651/879 |
| 3 | B asym | miss 2 days/10 | 20.6 / 33.5 | 20/30/40 | 186.2 | 255/906 |
| 3 | B asym | light days (1 session on even days) | 25.4 / 40.9 | 23/43/59 | 175.9 | 466/880 |
| 3 | C paused | regular | 16.6 / 27.5 | 14/26/36 | 0 | 223/876 |
| 3 | C paused | miss 1 day/week | 18.6 / 31.5 | 18/30/42 | 0 | 506/880 |
| 3 | C paused | miss 3 days (10-12) | 19.6 / 30.5 | 17/28/39 | 0 | 651/880 |
| 3 | C paused | miss 2 days/10 | 20.6 / 33.5 | 13/31/43 | 0 | 499/906 |
| 3 | C paused | light days (1 session on even days) | 25.4 / 40.9 | 23/37/50 | 0 | 487/879 |
| 3 | D grace4 | regular | 16.6 / 27.5 | 16/25/36 | 0 | 361/877 |
| 3 | D grace4 | miss 1 day/week | 18.6 / 31.5 | 18/30/42 | 0 | 505/879 |
| 3 | D grace4 | miss 3 days (10-12) | 19.6 / 30.5 | 19/28/39 | 1.4 | 651/880 |
| 3 | D grace4 | miss 2 days/10 | 20.6 / 33.5 | 20/32/44 | 0 | 451/906 |
| 3 | D grace4 | light days (1 session on even days) | 25.4 / 40.9 | 21/39/51 | 0.7 | 480/880 |
Reading [M]:
- **KL cost per missed day ≈ +1 day, for all session counts and rules:** 3 sessions KL10 27.5 → 31.5 (4 misses), 2 sessions 40.4 → 46.4 (6 misses), 1 session 80.1 → 93.1 (13 misses). KL pace is proportional to sessions made, not disproportionate.
- **Light days (alternating)** produce KL10 d40.9 for a 3-session player ≈ the regular 2-session pace (d40.4): pace tracks average sessions/day, not the schedule shape.
- **Army health differs by rule:** B starvation 62–420 h with misses (62–186 for 3 sessions, 69–258 for 2, 69–420 for 1), C 0, D4 0–7 for 2–3 sessions; D4/D8 for 1 session leave late clears (S20 d110 / not reached in 120 days) because the credited production is the limit.
- **Sweep allowance:** the bank accrues +10 per missed day (max 20), so a single missed day loses no sweeps; two or more consecutive misses can exceed the bank [M, model fix].
- **Verdict:** B penalises irregular play mainly through starvation and army shrinkage; C and D add essentially nothing to the missed-day cost beyond lost sessions.

## 7. Builder queue and construction pacing [M]
**What the documents say [F/U]:** single builder queue; RL10 free second builder; UI "Add to queue" tied to the second builder; no explicit queue-ahead for one builder.
**Scenarios [A]:** manual = one start per session; queue depth *k* = up to *k* extra orders placed per session, costs paid at enqueue; two slots = parallel builders from day 0 (sensitivity); RL10 = second builder from the model's RL10 day (RL XP from documented sources: buildings, stage clears, missions, expeditions, repeats; summon and achievements excluded), plus fixed unlock days 7/14/21/28 as sensitivity.
| Sessions | Builder rule (offline rule B unless noted) | KL5/7/8/10 (day) | Clears S5/10/15/20 | RL10 day (model) | Builder idle h |
|---|---|---|---|---|---|
| 1 | manual | 29.5/48.6/59.7/80.1 | 58/77/—/— | 37 | 1861 |
| 1 | queue1 | 15.5/25.6/30.7/41.1 | 31/48/—/— | 29 | 918 |
| 1 | queue2 | 10.5/16.6/20.7/30.1 | 24/35/—/— | 24 | 652 |
| 1 | two slots | 15.5/25.6/30.7/41.1 | 31/48/—/— | 29 | 939 |
| 1 | RL10 from model day 37 | 29.5/43.6/48.7/59.1 | 48/65/—/— | 37 | 1372 |
| 1 | second builder from day 7 | 18.5/28.6/33.7/44.1 | 33/44/—/— | 30 | 1013 |
| 1 | second builder from day 14 | 22.5/31.6/36.7/48.1 | 37/52/—/— | 33 | 1107 |
| 1 | second builder from day 21 | 25.5/35.6/40.7/51.1 | 40/57/—/— | 34 | 1181 |
| 1 | second builder from day 28 | 29.5/38.6/43.7/55.1 | 44/55/—/— | 35 | 1275 |
| 2 | manual | 14.9/24.9/30.0/40.4 | 5/27/38/46 | 25 | 909 |
| 2 | queue1 | 7.9/12.9/15.5/20.9 | 6/16/22/27 | 18 | 434 |
| 2 | queue2 | 5.4/8.9/10.5/14.9 | 6/11/17/23 | 14 | 292 |
| 2 | two slots | 7.9/12.9/15.5/20.9 | 6/16/22/27 | 17 | 455 |
| 2 | RL10 from model day 25 | 14.9/24.9/28.0/33.4 | 5/27/34/40 | 25 | 754 |
| 2 | second builder from day 7 | 11.4/16.4/19.0/24.4 | 5/17/25/33 | 20 | 539 |
| 2 | second builder from day 14 | 14.9/19.9/22.5/27.9 | 5/22/30/36 | 22 | 623 |
| 2 | second builder from day 21 | 14.9/23.4/26.0/31.4 | 5/24/32/38 | 24 | 707 |
| 2 | second builder from day 28 | 14.9/24.9/29.5/34.9 | 5/27/37/43 | 25 | 788 |
| 3 | manual | 9.9/16.6/20.0/27.5 | 5/16/26/36 | 19 | 598 |
| 3 | queue1 | 5.4/8.6/10.5/14.9 | 6/11/16/21 | 13 | 290 |
| 3 | queue2 | 3.9/6.0/7.5/12.5 | 6/12/17/22 | 13 | 234 |
| 3 | two slots | 5.4/8.6/10.5/14.9 | 6/11/16/21 | 13 | 313 |
| 3 | RL10 from model day 19 | 9.9/16.6/19.7/24.5 | 5/16/25/34 | 19 | 538 |
| 3 | second builder from day 7 | 8.6/12.0/13.7/18.5 | 5/10/20/25 | 16 | 398 |
| 3 | second builder from day 14 | 9.9/15.6/17.5/21.9 | 5/16/25/31 | 18 | 480 |
| 3 | second builder from day 21 | 9.9/16.6/20.0/25.5 | 5/16/25/30 | 19 | 560 |
| 3 | second builder from day 28 | 9.9/16.6/20.0/27.5 | 5/16/26/34 | 19 | 598 |
| Casual, rule C | KL5/7/8/10 | Clears S5/10/15/20 | RL10 day (model) |
|---|---|---|---|
| manual | 29.5/49.6/59.7/80.1 | 7/36/65/83 | 32 |
| queue1 | 15.5/25.6/30.7/41.1 | 7/19/39/50 | 25 |
| queue2 | 10.5/17.6/20.7/29.1 | 7/14/29/42 | 21 |
| two slots | 15.5/25.6/30.7/41.1 | 7/19/39/50 | 25 |
| RL10 from model day 32 | 29.5/41.6/46.7/57.1 | 7/36/55/66 | 32 |
| second builder from day 7 | 18.5/28.6/33.7/44.1 | 7/18/43/55 | 27 |
| second builder from day 14 | 22.5/32.6/37.7/48.1 | 7/27/46/58 | 28 |
| second builder from day 21 | 25.5/35.6/40.7/51.1 | 7/38/54/64 | 30 |
| second builder from day 28 | 29.5/39.6/44.7/55.1 | 7/33/53/69 | 31 |
Reading [M]:
- **Completion requires interaction only for the next start.** Manual: the builder works only 61–68 h in total until KL10 (any profile) and sits idle 598–1,861 h waiting for the player; resources rarely block (§4 of Decision 10).
- **Queue depth 1 ≈ two slots from day 0** (identical KL5/7/8/10): 3 sessions KL10 d14.9 (−46%), 2 sessions d20.9 (−48%), 1 session d41.1 (−49%).
- **Existing pacing depends on manual starts.** SYS §2 targets (KL5 d7, KL7 d14, KL9 d21, KL10 d30) match manual restart (d9.9/16.6/23.6/27.5, 3 sessions) and are missed by ≈ half under a queue; queue depth 2 reaches KL10 on d12.5 (2.4× faster). Queues would shift the bottleneck to army/stage pacing: normal S20 d21–22 versus KL10 d12.5–14.9.
- **Meaningful decisions** [T]: a queue-ahead does not remove the choice of *what* to build (the order and prerequisites remain), but it removes the need to return and restart; it allows spending to be locked ahead (cost paid at enqueue [A]) and reduces idle time (290 vs 598 h for 3 sessions).
- **RL10 second builder** unlocks at model day 19 / 24–25 / 32–37 for 3 / 2 / 1 sessions. Effect vs manual: 3 sessions KL10 d24.5 (−3), S20 d34 (−2); 2 sessions KL10 d33.4 (−7), S20 d40 (−6); 1 session KL10 d59.1 (−21). The acceleration is substantial for low-session play, modest for 3 sessions. **Model RL10 timing is slower than the SYS target of 1,000 RL XP/day (≈ day 9)**: the model produces ≈ 470 RL XP/day (3 sessions) [M]. The SYS also lists "≈ 50,000 XP to RL20" while 1,000 XP/day × 30 days ≈ 30,000 — an internal inconsistency in the documents, reported not corrected.
**Not recommended to change here:** no builder purchases or monetization were evaluated.

## 8. Decision 10 cross-validation
| Check | Result |
|---|---|
| Casual S5 d49 → d8 | **Reproduced**: d49 (60 pts, daily events) / d58 (80 pts) / d64 (session-time events) under B, d7–d9 under C/A. The B number depends on assumptions (±15 days); the C number is stable. |
| Normal S20 d36 | **Reproduced** under all rules (d36 for B, A, C, D). |
| 2- and 3-session timelines | **Reproduced**: KL10 d40.4 / d27.5; S20 d46 (B) and d44 (C) for 2 sessions; d36 for 3. |
| Offline cap effect | **Reproduced** (re-run, rule B): cap +4 h / +8 h: 1 session S5 d26 / d6, S10 d68 / d53, S20 d— / d92; 2 sessions S10 d27 → d20; 3 sessions S10 d16 → d14. |
| Builder queue acceleration | **Reproduced** (depth 1: KL10 d14.9 / d20.9 / d41.1). |
| Missed days / irregular activity | **New** (§6); not available in Decision 10. |
| KL consistency | See §5; findings hold at KL5–KL10. |
| Small differences | Decision 10's casual C session-time S5/S10 d9/d46 vs d8/d45 here, because the sweep allowance now accrues per missed day (Decision 2 semantics) — a 1-day effect. |
| Sessions | Offline cap | KL5/7/8/10 | Clears S5/10/15/20 | Credited h/day | Army d30/60 |
|---|---|---|---|---|---|
| 1 | +0h | 29.5/48.6/59.7/80.1 | 58/77/—/— | 11.0 | 93/38 |
| 1 | +4h | 28.5/48.6/58.7/80.1 | 26/68/79/— | 15.1 | 190/355 |
| 1 | +8h | 28.5/49.6/59.7/80.1 | 6/53/77/92 | 19.0 | 302/353 |
| 2 | +0h | 14.9/24.9/30.0/40.4 | 5/27/38/46 | 22.7 | 410/879 |
| 2 | +4h | 14.9/24.9/30.0/40.4 | 5/20/35/44 | 24.0 | 509/880 |
| 2 | +8h | 14.9/24.9/30.0/40.4 | 5/20/35/44 | 24.0 | 509/880 |
| 3 | +0h | 9.9/16.6/20.0/27.5 | 5/16/26/36 | 23.8 | 204/876 |
| 3 | +4h | 9.9/16.6/20.0/27.5 | 5/14/26/36 | 24.0 | 255/876 |
| 3 | +8h | 9.9/16.6/20.0/27.5 | 5/14/26/36 | 24.0 | 255/876 |
**Directly supported by simulation outputs:** §3 tables, §5, §6, §7, §8. **Theoretical exploit assessments [T]:** §4 clock manipulation, backward clock, multi-device, ArmyCap/sustainable-army corner case, A-versus-C semantic differences other than the measured two-day casual difference.

## 9. Design options and trade-offs [P — none selected]
| Option | Player experience | Progression impact | Economy impact | Exploit risk | Implementation complexity | Compatibility |
|---|---|---|---|---|---|---|
| **A Symmetric/frozen offline accounting** | "Away time beyond the cap doesn't count" | Casual S5 d7 (vs d58); 2–3 sessions unchanged | Same resource flows as C | Low; second game clock raises save/load risk | High: game-time clock for all timers | Conflicts with UI "completed timers" and wall-clock sweep/daily clocks (needs exemptions) |
| **B Retain asymmetric, document expectations** | "Check in or your army starves" | Casual stuck (S5 d58, army 38); missed days punished | No value change; 0–420 starvation h | No avoidance exploit; mild deterrent for clock jumps > cap | None | Preserves all decisions; contradicts "offline progress" tone unless stated |
| **C Paused consumption after cap** | "Away time is free after the cap" | Casual S5 d7, S10 d36; 2–3 sessions ≈ unchanged | Casual overflow 11k; ArmyCap corner (§4) | Low (theoretical corner only) | Low: clip consumption at settlement | Rule clarification only; no value or decision change |
| **D Hybrid grace (4–8 h)** | Short grace, then pause | Casual S5 d7 (4 h) / d36 (8 h); late S10 d62–76, S20 d110 / not reached | Between B and C | Cliff at cap+G (incentive to return in time) | Medium: one new parameter | New parameter; needs tuning |
| **Retain asymmetric + explicit 1-session unsupported (B + docs)** | Casual told to play ≥ 2 sessions | As B | None | None | Documentation only | Needs Game Bible audience statement revisited |
| **Builder: manual, single (current)** | Return to restart upgrades | SYS §2 pace; casual KL10 d80 | No change | None | None | Fully compatible |
| **Builder: queue-ahead depth 1–2** | Plan ahead per session | KL10 ≈ ½ / ⅓ of manual days; stage clears become the limit | Overflow +20–30%; costs locked early | Cost lock-in; 80% cancel refund | Medium (queue UI, cost timing) | Breaks SYS §2 pacing; retune needed (Decisions 3–10 timelines shift) |
| **Preserve RL10 second builder** | Reward for ruler progress | KL10 −3 / −7 / −21 days (3 / 2 / 1 sessions) | Modest | None | Already documented | Compatible; RL XP rates may need playtest |

## 10. Recommended direction [P — for review]
1. **Offline rule:** among the options, **C (paused consumption after the credited time)** is the safest and fairest in this evidence: no avoidance exploit at ArmyCap armies, no loss for 2–3 session players, removes starvation from missed days, minimal implementation, no value change. **D with a short grace** is a reasonable fallback if the design wants a "check-in" incentive; B is the most punishing and A the most complex. This is a recommendation to evaluate, not an approved rule.
2. **Builder:** keep **one builder with manual starts** and **preserve the RL10 second builder**; a queue-ahead roughly halves every KL timeline and breaks the documented pacing, so it should be a separate future decision if wanted.
3. **Activity range:** use **2–3 sessions/day as the design basis** (SYS §2 pace at 3 sessions; ≈ 10 days slower at 2), and treat **1 session/day** as supported-but-slower only if C or a grace rule is adopted (S10 d36, KL10 d80). The documents should state this range.
4. No numerical economy changes are recommended on this evidence.

## 11. Unresolved questions
Starvation severity and battle effects while away; whether population growth and expeditions use real time; reset rule after a backward clock jump; multi-device and save-restore behaviour; RL XP rate versus the SYS "1,000 XP/day" target and the 50k vs 30k inconsistency; whether the UI "Queued" toast implies single-builder queueing; ArmyCap versus production bonuses (advisors, decrees, Hagdanan) in real play; intended minimum activity; sweep casualty policy (Decision 2) and its early-army effect; expedition and mission assumptions inherited from Decision 8.

## 12. Final findings
1. [M] Offline accounting changes outcomes only for one-session play; for 2–3 sessions the difference is 0–7 days at S10 and none at S15–S20.
2. [M/T] Paused consumption (C) and frozen accounting (A) are not equivalent systems; A requires a second game clock; measured campaign difference ≈ 1 day.
3. [T] No offline-upkeep-avoidance exploit exists for armies up to the 24 h sustainable size; the ArmyCap corner is small and bonus-dependent. Clock-forward compression exists under every rule and predates this decision.
4. [M] A missed day costs ≈ 1 day of KL progress in all patterns; B adds starvation (62–420 h) that C/D avoid.
5. [M] Session count drives KL through builder starts; 3 sessions are not an excessive production advantage (+5%) but are a ≈ 2.9× builder-start advantage over 1 session.
6. [M] Queue depth 1 ≈ second builder from day 0 ≈ half the KL days; SYS pacing appears to presuppose manual starts. RL10 second builder is a documented, material acceleration (−21 days at KL10 for 1 session, −3 for 3 sessions).
7. [P] Proposed next decision: **"Adopt the offline consumption rule and state the supported activity range"** — decide among B/C/D, then document the range; leave the builder unchanged unless a queue is explicitly requested.

Scratchpad scripts (temporary, not game code): `eco11_TEMP.py`, `d11_TEMP.py`, `d11run_TEMP.py`; outputs `d11_out.json`, `d11_cap.json`, `d11_boundary.json`, `tab11_*.md`.
