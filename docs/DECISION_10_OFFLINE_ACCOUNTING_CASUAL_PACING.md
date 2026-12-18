# DECISION 10 — OFFLINE ACCOUNTING AND CASUAL-PACING RULES (INVESTIGATION ONLY)

Status: **Investigation complete, awaiting review.** No rule, value, formula or design document was changed. Decisions 1–9 are not modified or reopened. Everything marked [P] is a proposal for consideration, not an approved rule.
Labels: **[F]** documented fact (with source) · **[U]** undefined or ambiguous in the documents · **[A]** simulation assumption · **[M]** measured by the scratchpad model (`eco10_TEMP.py`, `d10_TEMP.py`, `d10run_TEMP.py`; output `d10_out.json`) · **[H]** hypothetical scenario · **[P]** proposal. The baseline (1 slot, manual restart, asymmetric) reproduces Decisions 8/9 exactly (casual KL5/7 d29.5/48.6, S5 d49; normal clears 5/16/26/36; optimal 5/10/17/22).

## 1. Executive summary
- **[F/U] The documents define offline *production* but not offline *consumption*.** Offline gain is `min(elapsed, cap)` for resource production (SYS §4, §27). Food/upkeep (SYS §7) is stated per hour with no offline treatment; the UI welcome-back sheet (UI §25) lists resources "capped", completed timers and healed troops, which implies construction and wounded recovery run in real time. The asymmetric reading used in Decisions 8/9 is one interpretation, not a documented rule.
- **[M] The offline rule matters almost only for one-session players.** Normal and optimal credit 23.6–23.8 h/day of production, so the rule changes their clear days by 0–2 days. Casual (1 session) changes from Stage 5 on day 49 (asymmetric) to day 8 (consumption paused or frozen). A 4–8 h grace period gives intermediate results (S5 day 8 / day 39).
- **[F/U] The builder queue is not a documented queue-ahead.** SYS §5 says "single builder queue (second at RL10)"; UI mentions a Builder card with "queue", "Add to queue (when 2nd builder at RL10)" and a "Queued" toast. No document says a single builder can hold queued orders. One build start per session is therefore a consequence of a single builder plus no queue-ahead, not an arbitrary Decision 8/9 invention — but it is *interpretation* [U].
- **[M] The builder rule dominates Kingdom Level (KL) pacing for every profile.** One queued order (depth 1) moves KL10 from day 27.5 to 14.9 (normal) and from not reached (>69) to day 41 (casual). The SYS pacing target (KL5 d7, KL7 d14, KL9 d21, KL10 d30 at 3 sessions/day) is matched by manual restart (9.9/16.6/23.6/27.5) and missed by queue depth 1 (≈ half those days). The Phase 1 target therefore appears to presuppose no queue-ahead [inference, A].
- **[M] Session count is the largest pacing driver.** With mission points fixed at 80: 3 sessions KL10 d27.5, Stage 20 d36; 2 sessions KL10 d40.4, Stage 20 d46; 1 session KL10 not reached, Stage 5 d58 (asymmetric) or d7 (paused consumption), Stage 15 d65 under paused consumption.
- **No pattern is selected here.** The model supports 2–3 sessions/day under the current rules; 1 session/day is functionally supported only if consumption is paused (or a grace rule is adopted) *and* the pacing expectation is accepted (KL10 not reached within 69 days with manual restart).

## 2. Existing documented rules [F]
| Topic | Rule | Source |
|---|---|---|
| Offline production | Production credited = hourly rate × `min(elapsed, cap)`; cap `8 h + 0.5 h × KamaligL` (13 h at L10) | SYS §4; §27 save/time |
| Storage | `1,500 + 1,000×1.35^(L−1)`; overflow lost, production stops at cap | SYS §4 |
| Food/upkeep | `0.2×Pop + 0.25×Troops` Palay/h; troops include wounded; Palay 0 → Pop −5%/h, troops −10% ATK/DEF | SYS §7 |
| Offline gain on load | `min(now − last, offlineCap)`; clock moved back = 0 gain; forward jump >10 min treated as offline (capped) | SYS §27 |
| Construction | Single builder queue, second builder at RL10; cancel refunds 80%; times `5 min ×1.9^(L−2)` for Hari | SYS §3/§5 |
| Welcome-back sheet | After ≥5 min: resources gained (capped), completed timers, healed troops, expeditions ready, one Collect button | UI §25 |
| Training | One training queue; time `n × t × (1−0.04×(SanayanL−1))` | SYS §14 |
| Wounded | 75% of losses wounded, restored automatically after 20 min; wounded still eat | SYS §15 |
| Target pacing | Casual, 3 sessions/day: Day 7 KL5, 14 KL7, 21 KL9, 30 KL10 | SYS §2 |
| Game Bible audience | "5–10 min sessions, offline progress, clear goals" | GAME_BIBLE audience table |

## 3. Missing or ambiguous rules [U]
1. Whether food, upkeep and starvation continue past the offline production cap (and whether Pop −5%/h applies while the player is away).
2. Whether population growth, expeditions, training and wounded recovery use the same credited window as production (UI implies real-time completion of timers).
3. Whether a single builder can hold queued orders; whether queued costs are paid at enqueue or at start; what the "Queued" toast and "Add to queue" refer to.
4. Whether RL10 second builder is attained in the modeled timeframe (ruler level not modeled).
5. Whether 1 session/day is an intended segment. The documents name "short sessions" and "offline progress" (Game Bible) and a 3-session pacing table (SYS §2) but never state a minimum supported activity.
6. Whether wounded troops may fight during recovery [U, inherited].
7. Starvation battle penalties (troops −10% ATK/DEF) while the player is away.

## 4. Offline accounting scenarios and calculations
**Definitions [H]** (Decision 10 labelling; the three requested scenarios plus Decision-9-style variants):
- **O2 asymmetric** — production credited `min(elapsed, cap)`; food/upkeep for the full elapsed time. (Decisions 8/9 model.)
- **O1 frozen world (symmetric)** — production, food/upkeep, population growth and construction timers advance only for the credited duration; time beyond the cap is skipped for everything.
- **O3 production capped, consumption paused after credited time** — production and food/upkeep both stop when credited time ends; population growth and construction still run in real time (Decision 9's "2c").
- **OE hybrid** — upkeep/food continue for G hours beyond the production cap, then pause (G = 4, 8).
- **OC higher cap** — production cap +4 / +8 h with asymmetric consumption.
In the model O1 and O3 give the same resource flows; the only difference is whether population growth and construction pause. Under O1 construction pausing past the cap would contradict the UI "completed timers" line for long builds (Hari L10 14 h > 13 h cap); O3 and O1 produce the same results in this model because builds are short relative to cap.
| Rule (all else baseline, 1 slot manual) | Casual: KL5/7/8/10 · clear S5/10/15/20 | Normal | Optimal |
|---|---|---|---|
| O2 asymmetric (current model) | 29.5/48.6/59.7/— · 49/—/—/— | 9.9/16.6/20.0/27.5 · 5/16/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| O1 frozen world (all clocks credited-only) | 29.5/49.6/59.7/— · 8/45/69/— | 9.9/16.6/20.0/27.5 · 5/14/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| O3 production capped, upkeep/food paused after cap | 29.5/49.6/59.7/— · 8/45/69/— | 9.9/16.6/20.0/27.5 · 5/14/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| OE hybrid: upkeep continues 4 h past cap | 29.5/49.6/59.7/— · 8/62/—/— | 9.9/16.6/20.0/27.5 · 5/16/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| OE hybrid: upkeep continues 8 h past cap | 29.5/49.6/59.7/— · 39/—/—/— | 9.9/16.6/20.0/27.5 · 5/16/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| OC offline cap +4 h (asym) | 26.5/48.6/58.7/— · 26/58/—/— | 9.9/16.6/20.0/27.5 · 5/14/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| OC offline cap +8 h (asym) | 29.5/48.6/59.7/— · 17/59/—/— | 9.9/16.6/20.0/27.5 · 5/14/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| Rule | Casual army day 30 / 60 | Casual starvation h | Casual overflow lost | Normal army d30/60 | Normal overflow lost | Optimal overflow lost |
|---|---|---|---|---|---|---|
| O2 asymmetric (current model) | 85 / 114 | 5.6 | 0 | 204 / 876 | 36,822 | 54,568 |
| O1 frozen world (all clocks credited-only) | 121 / 479 | 0 | 1,376 | 255 / 877 | 36,203 | 55,794 |
| O3 production capped, upkeep/food paused after cap | 121 / 479 | 0 | 1,374 | 255 / 877 | 36,203 | 55,794 |
| OE hybrid: upkeep continues 4 h past cap | 217 / 234 | 0 | 0 | 204 / 876 | 36,822 | 54,568 |
| OE hybrid: upkeep continues 8 h past cap | 168 / 92 | 0 | 0 | 204 / 876 | 36,822 | 54,568 |
| OC offline cap +4 h (asym) | 200 / 354 | 10.3 | 70 | 255 / 876 | 36,493 | 56,155 |
| OC offline cap +8 h (asym) | 288 / 402 | 34.2 | 311 | 255 / 876 | 36,493 | 56,155 |
Reading [M]:
- Normal/optimal: production is credited 23.6–23.8 h/day (they check in 3–5 times), so the rule changes nothing material (normal S10 day 16 → 14 under O1/O3; clears 26/36 unchanged).
- Casual: O1/O3 moves Stage 5 from day 49 to day 8, Stage 10 to day 45, Stage 15 to day 69; the 4 h grace gives S5 day 8 but S10 day 62; 8 h grace gives S5 day 39 (grace of 8 h approaches the asymmetric case, because credited cap ≈ 8–12 h and the day has 24 h). Cap +4 / +8 h helps S5 (26 / 17 days) but not S10 (58 / 59).
- Casual still does not reach KL10 in 69 days under any offline rule (builder cadence, §5); Stages 16+ need KL7 (day 48.6–49.6).
- Overflow [M]: normal loses 36k Palay to the storage cap and optimal 55k over 69 days regardless of rule; casual loses 0–1.4k.
**Sustainable army** (analytic [M], Palayan/Tahanan/Kamalig L = KL, no production bonuses [A]; credited hours = 8 + 0.5×KL for a 1-session player):
| KL | Asymmetric, production only | + daily chest (100 Palay) | + sweeps (40%, Stage 2, 10/day: 440) | Consumption paused / 24 h credited |
|---|---|---|---|---|
| 1 | 24 | 40 | 114 | 256 |
| 3 | 47 | 64 | 137 | 350 |
| 5 | 92 | 108 | 182 | 484 |
| 7 | 167 | 183 | 257 | 673 |
| 10 | 370 | 386 | 460 | 1,102 |
Decision 9's table (first and last columns) is reproduced exactly; its second and third columns are new because Decision 9 omitted non-production Palay (chest, sweeps), which raises the sustainable army by 16 to ≈ 90 troops. Stage 3 needs 182 troops (SYS §16) and ArmyCap is 435–1,000 at KL5–KL10.
**Other offline systems [F/M].** Training time ≤ 0.29 h/day (casual), 0.99 (normal), 0.83 (optimal) — always shorter than any plausible credited window; wounded recovery 20 min. Neither is affected by the choice between the offline scenarios in practice. Construction: 61–68 busy hours in total up to KL10 (§5).

## 5. Builder queue investigation
**What the documents specify [F].** One builder queue (SYS §5); second builder free at RL10 (SYS §3); cancel refunds 80%; the UI shows a Builder card with a timer, "queue" interaction, "Builder busy… Add to queue (when 2nd builder at RL10)". **Not specified [U]:** queue depth for the single builder, cost timing, and whether the player must start each upgrade. Construction progress while offline: UI §25 lists "completed timers" on return, so construction progresses offline in real time [F-implied].
**What the simulation assumes [A].** One slot; a new order can start only at a session; costs paid at start. This is inherited from the Phase 1A `eco.py` and was reused unchanged in Decisions 8/9; it is *not* explicitly stated anywhere in the design documents.
**Scenarios [M/H].** Queue depth = extra orders that can be placed in one session; cost paid at enqueue [A]; two slots = sensitivity only (no purchases or monetization).
| Builder rule | Casual (asym): KL5/7/8/10 · clears | Casual (O3) | Normal (asym) | Optimal (asym) |
|---|---|---|---|---|
| B1 one slot, manual restart (model) | 29.5/48.6/59.7/— · 49/—/—/— | 29.5/49.6/59.7/— · 8/45/69/— | 9.9/16.6/20.0/27.5 · 5/16/26/36 | 5.9/10.0/12.0/16.9 · 5/10/17/22 |
| B2 one slot + queue depth 1 | 15.5/25.6/30.7/41.1 · 31/48/—/— | 15.5/25.6/30.7/41.1 · 7/20/40/51 | 5.4/8.6/10.5/14.9 · 6/11/16/21 | 3.5/5.5/7.0/11.9 · 6/11/16/21 |
| B2 one slot + queue depth 2 | 10.5/16.6/20.7/30.1 · 24/37/—/— | 10.5/17.6/20.7/29.1 · 7/16/31/40 | 3.9/6.0/7.5/12.5 · 6/12/17/22 | 2.9/5.0/6.5/11.9 · 6/12/17/22 |
| B3 two slots, manual | 15.5/25.6/30.7/41.1 · 31/48/—/— | 15.5/25.6/30.7/41.1 · 7/20/40/51 | 5.4/8.6/10.5/14.9 · 6/11/16/21 | 3.5/5.5/7.0/11.9 · 6/11/16/21 |
| B3 two slots + queue depth 1 | 10.5/16.6/20.7/30.1 · 25/36/—/— | 10.5/17.6/20.7/29.1 · 7/16/29/40 | 3.9/6.0/7.5/12.5 · 6/12/17/22 | 2.9/5.0/6.5/11.9 · 6/12/17/22 |
| Builder rule | Casual builder busy h / idle h (to KL10 or day 69) | Normal busy/idle h | Optimal busy/idle h |
|---|---|---|---|
| B1 one slot, manual restart (model) | 24 / 1632 | 61 / 598 | 61 / 345 |
| B2 one slot + queue depth 1 | 68 / 918 | 68 / 290 | 64 / 222 |
| B2 one slot + queue depth 2 | 66 / 656 | 65 / 234 | 65 / 221 |
| B3 two slots, manual | 47 / 939 | 45 / 313 | 53 / 233 |
| B3 two slots + queue depth 1 | 48 / 674 | 50 / 249 | 56 / 230 |
Reading [M]:
- Manual restart: the builder is busy only 24–61 h in total; it sits idle 345–1,632 h waiting for the player (resources rarely block: 0–1 failed starts at checks). Construction time is not the limiter; session frequency is.
- Queue depth 1 ≈ two slots (two starts per session): casual KL10 day 41 (vs not reached); normal 14.9 (vs 27.5); optimal 11.9 (vs 16.9).
- Queue depth 2: casual KL10 day 30; normal 12.5. Normal and optimal then reach KL10 well before Stages 15–20 are affordable; stage clears become the pacing limit (normal S20 d21–22).
- Side effects [M]: faster KL raises Palay overflow (normal 61–73k vs 37k) and shifts the bottleneck to the army economy of Decision 9.
- Paced against SYS §2 targets: manual restart fits (KL10 d27.5 vs d30); queue depth 1 does not (d14.9).

## 6. One-, two- and three-session comparison
Setup [A]: sessions at 12:00 (1), 08:00/20:00 (2), 08:00/13:00/21:00 (3); expedition counts per slot per day 1/1/1, 2/2/2, 3/3/2 (Coastal/Strait/Open); mission points fixed at 80 for the three-way comparison (Decision 8/9 casual used 60); all other assumptions as Decisions 8/9.
| Pattern (mission points fixed) | Rule | KL5/7/8/10 · clears S5/10/15/20 | Army d30/60 | Overflow lost | Builder idle h | Starvation h |
|---|---|---|---|---|---|---|
| 1 session(s), 60 pts | asym | 29.5/48.6/59.7/— · 49/—/—/— | 85 / 114 | 0 | 1632 | 5.6 |
| 1 session(s), 60 pts | O3 | 29.5/49.6/59.7/— · 8/45/69/— | 121 / 479 | 1,374 | 1632 | 0 |
| 1 session(s), 80 pts | asym | 29.5/48.6/59.7/— · 58/—/—/— | 93 / 38 | 0 | 1632 | 1.2 |
| 1 session(s), 80 pts | O3 | 29.5/49.6/59.7/— · 7/36/65/— | 98 / 214 | 1,583 | 1632 | 0 |
| 2 session(s), 80 pts | asym | 14.9/24.9/30.0/40.4 · 5/27/38/46 | 410 / 879 | 19,443 | 909 | 1.3 |
| 2 session(s), 80 pts | O3 | 14.9/24.9/30.0/40.4 · 5/20/35/44 | 498 / 880 | 18,711 | 909 | 0 |
| 3 session(s), 80 pts | asym | 9.9/16.6/20.0/27.5 · 5/16/26/36 | 204 / 876 | 36,822 | 598 | 0 |
| 3 session(s), 80 pts | O3 | 9.9/16.6/20.0/27.5 · 5/14/26/36 | 255 / 877 | 36,203 | 598 | 0 |
Reading [M]:
- KL and campaign pace scale with sessions, not with the offline rule: KL10 d27.5 (3), d40.4 (2), not reached (1).
- Under paused consumption 1 session reaches Stage 10 on d36 (80 pts) / d45 (60 pts) and Stage 15 on d65 / d69.
- 2 sessions are close to the asymmetric/paused difference only on S10 (27 vs 20).
- Builder idle time is the dominant waiting time: 1632 h (1 session), 909 (2), 598 (3) up to KL10/day 69; training/recovery waiting is negligible.
- Path dependence: casual S5 under the asymmetric rule varies with the assumed mission points (d49 at 60 points, d58 at 80) — the asymmetric casual result is fragile; the paused-consumption result is stable (d7–d8).
**Trade-offs of supporting 1-session/day [P-neutral].** Supporting it means (a) deciding a consumption rule that keeps a small army sustainable, (b) accepting very slow KL unless a queue-ahead exists, (c) a retention argument (Game Bible: short sessions, offline progress) against a pacing risk (more generous offline rules and queues compress the SYS §2 timetable for 2–3 session players too). Designing around 2–3 sessions keeps SYS §2 targets and requires no new rule, but leaves a 1-session player with a long climb that the documents never call intended or unintended.

## 7. Decision 9 findings verification
| Decision 9 claim | Result |
|---|---|
| Casual sustainable army at KL1–KL10 (24 … 370) | **Verified analytically** (identical formula and values). **Corrected in scope:** it omits chest and sweep Palay; with those the sustainable casual army is 40–386 (chest) and 114–460 (chest + sweeps). The simulated plateau (≈109 troops for 30 days) lies between the production-only and sweep-adjusted values. |
| Tutorial's 80-troop army exceeds sustainable level | **Verified analytically** (KL1 sustainable 24 production-only; 114 with chest+sweeps; day-1 consumption 1,295 vs production 720). **Not reproduced as starvation:** the casual simulation shows 0 starvation hours in days 0–9; the army collapses from 109 (day 1) to 18 (day 3) because sweep casualties of 9/120/116 troops under the net-value policy [A]. The starvation exposure is therefore a latent risk, not a measured early-game event. |
| Average credited production ≈ 10 h, range 8–16.2 | **Mean verified** (9.9–10.0 h/day). **Range corrected:** the 16.2 h maximum occurs only on day 0 (the model starts at t=0 and the first session is at 12:00, crediting 8 h before and 8 h after it); days 1–69 range 8.0–12.x h (cap 8 + 0.5×KamaligL). The 16.2 is a start-up artefact. |
| Stage 5 day 49 → day 8 under "symmetric" accounting | **Reproduced** (O1 = O3 = day 8) but **relabelled:** Decision 9's "2c" is the *paused-consumption* scenario (O3), not a frozen world; O1 gives the same result. **Caveat:** the day-49 baseline depends on assumptions (day 58 at 80 mission points; day 64 if daily events happen at the first session instead of 04:00). The day-8 result is stable (day 7–9). |
| One build start per session | **Verified as an assumption of the model** (one slot, manual restart, costs at start), inherited from Phase 1A; consistent with SYS §5 ("single builder queue") but not stated as a rule. |
| Offline rules affect casual only | **Verified:** normal/optimal clears differ by 0–2 days across O1/O2/O3/hybrid/cap options; only S10 moves for normal (16 → 14). |
| Cross-check: daily events at first session instead of 04:00 | Casual KL5/7 · clears | Normal clears |
|---|---|---|
| asym | 29.5/49.6/59.7/— · 64/—/—/— | 9.9/16.6/20.0/27.5 · 5/16/25/36 |
| O3 | 29.5/49.6/59.7/— · 9/46/69/— | 9.9/16.6/20.0/27.5 · 5/14/26/36 |
Results that cannot be reproduced from existing data: none of the Decision 9 numbers failed to reproduce; the starvation-driven early collapse is *not* what the data show (see tutorial row).

## 8. Exploit and economy risks
- **Clock manipulation [F + analysis].** SYS §27 caps offline gain at `min(elapsed, cap)` and treats forward jumps >10 min as offline (capped). Under any consumption rule a forward-clock player gains at most one cap window per settlement; under the paused/frozen rules the matching consumption is also credited, so no net profit beyond legitimate offline play. Under the asymmetric rule a forward jump charges full elapsed upkeep, penalising the cheat. *Residual risk:* repeated 8–13 h jumps could compress time (production, construction) regardless of the consumption rule; this predates Decision 10 and is outside the offline-accounting choice.
- **"Idle army is free" under O1/O3 [M/H].** With consumption paused past the cap, a large army costs nothing during long absences. In the model this only matters for 1-session players (credited 8–12 h vs 24 h); normal/optimal are at ≈24 h credited anyway. It gives no gain beyond the credited window, so it does not create a farm.
- **Starvation offline under the asymmetric rule [U].** Pop −5%/h and −10% ATK/DEF could reach a player during a 24 h absence; the model records 5.6 starvation hours (casual) but does not apply the combat penalty. Its severity is unmeasured.
- **Queue depth [M/H].** Compresses KL timelines (normal KL10 d14.9), increases storage overflow (+66–99%), moves spending ahead (costs locked at enqueue); the 80% cancel refund (SYS §5) prevents free enqueue-cancel loops but costs 20%.
- **Hybrid grace rules [H].** Add one more parameter and a boundary effect: a player who returns exactly after the grace window gets the best outcome, creating a minor "optimal return time" incentive.

## 9. Design options and trade-offs [P — none selected]
| Option | Player experience | Economy | Exploit risk | Casual vs active | Compatibility |
|---|---|---|---|---|---|
| **A Symmetric (frozen)** | Time away is simply not billed beyond the cap; welcome-back stays simple | Casual army sustainable; normal/optimal unchanged | Low; construction freeze conflicts with UI "completed timers" | Big casual gain, none for active | Needs rule text in SYS §4/§7/§27; no value change |
| **B Asymmetric retained, 1 session unsupported** | Absent players pay for time away; "check in" pressure | Casual army ≈ 24–370 vs 182–900 needed; S5 d49 | None new; starvation severity unmeasured | Casual penalised; active unchanged | No change; must document the unsupported segment; conflicts with Game Bible "offline progress" tone unless stated |
| **C Higher cap (+4 / +8 h)** | Longer credited window | Casual S5 d26 / d17; S10 still d58–59; more storage overflow for all | Low | Helps casual partially; active unchanged | Changes Kamalig/offline design values |
| **D Production capped, consumption paused** | Consumption stops when credited time ends | Same flows as A; casual S5 d8, S10 d45 | Low | Largest casual gain; none for active | Rule clarification only (no values changed) |
| **E Hybrid grace (4–8 h)** | Short unpaid absence tolerated, long absences cost | 4 h: S5 d8, S10 d62; 8 h: S5 d39 | Boundary incentive | Intermediate | New parameter; needs tuning |
**Builder queue alternatives (independent of the offline options)**
| Alternative | Player experience | Economy | Exploit risk | Casual vs active | Compatibility |
|---|---|---|---|---|---|
| **B1 One slot, manual restart** | Must open the game to start each upgrade | KL pace matches SYS §2 (KL10 d27.5, 3 sessions) | None | Casual KL10 not reached (>69 d); optimal KL10 d16.9 | Consistent with SYS §5 and current targets |
| **B2 One slot + queue depth 1–2** | Plan next upgrade(s) per session | KL10 normal d14.9 / d12.5; casual d41 / d30; overflow rises | Cost lock-in; 80% cancel refund | Largest casual KL gain; compresses everyone's timeline | Would require retuning SYS §2 pacing and possibly cost/time curves (Decision for later) |
| **B3 Two slots (sensitivity)** | Parallel construction | Same KL as depth 1 in the model | Overlaps with RL10 second builder (SYS §3) | Same as B2 | Conflicts with the RL10 second-builder reward unless it is the same thing; no purchases considered |
The most generous option is not automatically best: A/D leave normal/optimal untouched but make casual armies free of offline upkeep (a rule change with no cost to others), while B2/B3 shift *every* profile's pacing and the Decision 3–9 timelines.

## 10. Recommended rules for consideration [P]
1. **State the offline consumption rule explicitly** (the missing rule is the root of the casual finding). Candidates in order of effect on others: D/A (no effect on 3–5 session players), E (parameter), C (value change), B (document the limitation). Preference is a design call for the user; this report provides the evidence only.
2. **Treat the builder queue as a separate decision.** Keeping manual restart preserves the SYS §2 pacing; any queue depth requires revisiting Decisions 3–9 pacing assumptions (KL10 would arrive about 2× earlier at 3 sessions/day).
3. **Declare the supported activity range** (e.g. "2–3 sessions"; "1 session supported but slower") in the design documents before tuning numbers.
4. **Do not change values** until 1–3 are decided.

## 11. Unresolved questions
Starvation severity and battle effect while away; whether construction/expeditions pause beyond the offline cap; queue depth, cost timing and the meaning of the UI "Queued" toast; RL10 second-builder timing (ruler level not modelled); intended minimum activity; whether daily events/rewards are claimable without a session (the model applies them at 04:00 — a cross-check at the first session gives casual S5 d64 vs d49 under the asymmetric rule); effect of Palay bonuses (advisors, decrees) on sustainability (none modeled); sweep-casualty design (Decision 2) producing the early army collapse; expedition and mission assumptions inherited from Decision 8.

## 12. Final findings
1. [F/U] Offline production is documented; offline consumption, population and starvation are not.
2. [M] The offline rule has a large effect only for 1-session players; for 2–5 sessions it is within 0–2 days (normal S10 16 → 14).
3. [M] Under paused/frozen consumption the casual army is sustainable (Stage 5 day 8); under asymmetric accounting it is not (day 49, fragile to assumptions).
4. [F/U] The builder queue-ahead is not documented; manual restart matches the SYS pacing table; queue depth 1 roughly halves KL times for all profiles.
5. [M] Session frequency is the largest pacing factor (KL10 d27.5 / d40.4 / not reached for 3 / 2 / 1 sessions); builder idle time (waiting for the player), not construction or training time, dominates waiting.
6. Decision 9 findings reproduce with three corrections: the 16.2 h maximum is a day-0 artefact; the "symmetric" scenario is paused consumption; sustainability tables omit chest/sweep Palay. The tutorial-starvation inference is not supported by the simulation (army collapse is from sweep casualties).
7. [P] Proposed next decision: **"Supported activity range and offline/builder rule selection"** — choose the consumption rule, builder queue depth and supported session range, then re-tune pacing only if needed.

Scratchpad scripts (temporary, not game code): `eco10_TEMP.py`, `d10_TEMP.py`, `d10run_TEMP.py`; outputs `d10_out.json`, `tab10_*.md`.
