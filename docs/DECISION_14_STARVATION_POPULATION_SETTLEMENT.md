# Decision 14 — Starvation, Population and Resource Settlement Rules

Status: **FINALIZED — APPROVED** (see §13 Final Decision Record, which supersedes provisional recommendations in §§1–12 and in Decisions 14A/14B). §§1–12 are the preserved original investigation (previously: INVESTIGATION REPORT — NOT FINALIZED). D12 (Option C) and D13 are treated as authoritative and unchanged. No spec, combat, cost or stat value was edited.
Evidence labels: **[DOC]** documented rule, **[SIM-NEW]** new simulation (`scratchpad/d14_TEMP.py`), **[THEORY]** theoretical assessment, **[FIND]** documentation finding, **[PROP]** proposal. No game code exists, so there is no "existing code behavior" except that the scratchpad battle engine `d3.py` has no starvation/morale term [FIND].

## 1. Executive summary
- **Settlement:** use **one deterministic settlement routine for online and offline**, run in fixed **5-minute steps** (reference-accurate, ≤ 288 steps per 24 h, trivial cost). Hourly settlement is not recommended: it overstates starvation time (up to +0.8 h in tests) and makes split sessions differ from one long session.
- **Activation:** starvation is a **state** = "Palay is 0 and production < consumption in the current step". Immediate at Palay = 0; applies only to steps inside the credited window.
- **Recovery:** ends **immediately** when Palay > 0 after a step. No threshold, no new timer.
- **Population:** decline −5%/h (prorated per step, floor 50) only while starving inside the credited window; growth resumes the same step Palay > 0, in real time. No extra recovery mechanic is needed: growth already provides it.
- **Penalty:** SYS §7 "−10% ATK/DEF" and SYS §16 "Morale = 0.9" are **the same effect described twice** (recommended). Stacked they would be 0.81 (net strength ≈ 0.76–0.78 vs 0.86–0.88). Needs one canonical wording; no formula change.
- **D12 compatible:** yes, all recommendations stay inside the credited window and add no clock.

## 2. Existing documented rules [DOC]
- SYS §7: growth `+max(1,3%×Pop)`/h if Palay>0 and Pop<cap; food `0.2×Pop+0.25×Troops`/h; "If Palay = 0: Pop −5%/h (min 50) and all troops −10% ATK/DEF"; tax `0.08×Pop` Ginto/h. D13 block: consumption/starvation only inside credited window; population growth real-time; three open details (granularity, Palay=0 at window end, pop recovery).
- SYS §16: `ATKmod_g`/`DEFmod_g` include `× Morale` (0.9 if starving). UI shows "Troops −10% — Palay is 0".
- SYS §4/§27 and D12: credited window `min(elapsed, 8 h+0.5 h×KamaligL)`; food/upkeep run then pause; construction, training, wounded, heir, cooldowns, Sweep real-time.
- The existing text is **state-based** (Palay = 0), not event- or duration-based.

## 3. Settlement granularity analysis
Reference = 1-minute stepping [SIM-NEW]. Case: KL5-like (Pop 267, 400 troops, c = 153.4/h), 10 h window.

| Scenario | 1 min ref (Pop / starve h) | 5 min | 1 h |
|---|---|---|---|
| Palay positive | 360.4 / 0 | 360.3 / 0 | 358.8 / 0 |
| Zero early (P=100, p=60) | 176.1 / 8.95 | 175.3 / 9.0 | 173.3 / 9 |
| Zero mid (P=470) | 238.0 / 5.18 | 236.6 / 5.25 | 220.9 / 6 |
| Zero late (P=850) | 317.9 / 1.57 | 317.4 / 1.58 | 305.3 / 2 |
| Zero near boundary (P=460, p=0) | 205.0 / 7.05 | 204.3 / 7.08 | 187.9 / 8 |

| Option | Accuracy | Determinism | Complexity | Notes |
|---|---|---|---|---|
| A Hourly | Pop error up to ≈ −17 (−7%); starvation hours rounded up ≤ 1 h | Yes | Lowest | Fractional hours need rounding rules; split sessions diverge |
| B 5-min steps | Pop error ≤ 1.5 (<1%) | Yes | Low (≤ 288 steps/day) | Needs fixed step order |
| C Aggregate + event ordering (closed form to exact zero time) | Exact for P; pop decline needs piecewise exponential | Yes, but float-sensitive | Highest | Pop feedback (decline lowers consumption) makes closed form awkward |

**Repeated sessions vs one long [SIM-NEW]:** with 1-min steps 10 h = 5+5 = 3.5+6.5 (identical to 0.1 pop). With hourly steps 3.5+6.5 differs (Pop 230.1 vs 220.9; starve 5.5 vs 6 h), and flooring session hours gives 5 h vs 6 h. Fine steps are therefore also exploit-neutral regarding session splitting. Residual: the 5-min step must carry its remainder (use true elapsed minutes, last step prorated) [PROP].
**Same method online/offline:** yes. Online = same function with ≤ 5-min elapsed per tick, credited window not binding. One code path avoids online/offline drift [PROP].
Rounding: keep Palay/Pop as floats internally, display floored; round only for display. Population stored fractional [PROP].

## 4. Palay depletion and starvation activation
Rules compared:
1. **Immediate at P=0 (recommended).** Matches existing state wording; simple.
2. Next-interval: delays penalty; adds a grace not in the docs.
3. After a hold-period: new timer; rejected.
- Mid-window: the remaining credited steps apply starvation (pop decline), consistent with SYS §7 [DOC+PROP].
- Production during starvation is consumed first (P stays 0 while p < c). Starving is "P=0 and p<c this step"; if p ≥ c Palay stays/turns positive and starvation ends.
- Exactly 0 at a boundary: use P ≤ 0 after consumption with a tiny epsilon (0.001); starvation counts from the next step if P is exactly 0 and p ≥ c [PROP].
- **Return while Palay = 0:** keeps state-based penalty (troops −10%, growth blocked) until production makes P>0. Production restarts in real time on return (D12) so recovery requires player action (build Palayan, reduce troops) if p < c. Because consumption resumes on return, the penalty applies online [DOC-consistent, resolves D13 open item 2 under state-based reading].
- Return after consumption paused: if Palay > 0 at window end, no starvation; no penalty while away.
- Starvation must not continue after consumption pauses: pop decline stops at window end [D12]. The penalty flag, being state-based, stays visible only if P=0 at that moment.
- Cases: d12 "starve then pop falls so p ≥ c" [SIM-NEW]: p=120 vs c=153.4 at P=0 starved all 10 h, pop 267→162 (floor 50 not reached), c fell to ~118 so the loop reaches equilibrium only near p≈c.

## 5. Starvation recovery
| Option | Combat | Pop growth | Management | Long-absence return | Complexity |
|---|---|---|---|---|---|
| Ends when Palay > 0 (recommended) | Penalty off at once | Resumes at once | Predictable | Fair: recovers as production catches up | None |
| Ends next interval | ≤ 5 min lag, harmless | ≤ 5 min lag | Slightly opaque | Same | Low |
| Recovery threshold (e.g. P ≥ X) | Penalty persists after Palay returns | Delayed | Needs a tuned value; new state | Punitive | Needs a new value |
[THEORY] Threshold rule would require an unapproved value; with 5-min steps the immediate rule already behaves like next-interval. Palay flicker (0↔tiny) is bounded: each step only flips when P crosses 0 with p≈c; harmless because penalty is state-based.
Flicker mitigation if testing finds it noisy: show UI state with a 1-step latch only (display, not mechanic) [PROP].

## 6. Population growth and decline
- Growth: real-time, every step, if P>0 and Pop<cap (`+max(1,3%×Pop)`/h prorated). Not limited by credited window [D12].
- Decline: only during starving steps inside credited window; −5%/h prorated by step: `Pop ×= (1−0.05·dt)`, floor 50 [PROP—interpretation of "−5%/h"; hourly-compound vs per-step may differ ≤ 1%].
- Starts immediately when starving; stops as soon as P>0 (recovery rule §5).
- **Natural recovery:** yes via normal growth once P>0 (3%/h: 50→100 ≈ 24 h [THEORY]). No new mechanic.
- Caps: if cap falls (building demolished) pop above cap is not culled; growth blocked, decline from starvation only [PROP, not documented].
- Building effects: Tahanan/Hari cap unchanged; Palayan raises p; nothing else touches pop.
- Note: both pop and food use real-time Pop. When away beyond window, pop continues growth only if P>0; at P=0 at window end pop growth is blocked while away (state-based) — this is a **consequence** of the state rule, see Q2 in §10.

## 7. Combat penalty and morale analysis
Options: (1) same penalty described twice, (2) two stacking penalties, (3) different effects.
- Evidence [DOC/FIND]: both are triggered by "starving", both 0.9 on ATK and DEF, UI shows only −10%. No other Morale source exists in the docs. → **(1)** is the only reading consistent with the UI and the §7 summary.
- Double-application effect [THEORY, using SYS damage form `ATK·100/(100+DEF)`]:

| Enemy DEF term | Single 0.9: net strength | Stacked 0.81 |
|---|---|---|
| 20 | 0.885 | 0.784 |
| 50 | 0.870 | 0.759 |
| 100 | 0.855 | 0.733 |
(net = damage dealt ratio × damage taken ratio). Stacking gives roughly an additional ~10–12% power loss. No battle simulation was run: scratchpad `d3.py` has no morale term [FIND], so balance validation is not claimed.
- **Recommended canonical reading:** Morale 0.9 is the single starvation multiplier applied once per group in §16; §7 should say "applies Morale 0.9 (−10% ATK/DEF)". Sections needing alignment (not edited): SYS §7 starvation row, SYS §16 formulas note, UI starvation warning and message table (lines ~223, ~399), GAME_BIBLE only if it repeats the rule.
- If Morale is later used by heroes/skills, rename starvation to a distinct `StarvationMod` to avoid ambiguity [PROP].

## 8. Scenario simulation results
Label [SIM-NEW] unless stated. Config: Pop 267, 400 troops, c=153.4/h, window 10 h.
| Scenario | Result |
|---|---|
| Palay stays positive | no starvation; pop 267→360 |
| Zero early | starvation ≈ 9 h; pop 267→176 |
| Zero mid | ≈ 5.2 h; pop → 238 |
| Zero late | ≈ 1.6 h; pop → 318 (growth first, then decline) |
| Production restores Palay (p=160) | starvation 0 after start; pop 360 |
| Return while zero | state remains, penalty on, growth blocked until P>0 [THEORY under rule §4] |
| Return after pause, P>0 | no penalty, growth continues real-time [THEORY] |
| Split vs long | identical at 1 min; hourly differs (§3) |
| Pop decline / recovery | decline to ~162 under p=120; recovery by growth at 3%/h after P>0 [THEORY] |
Earlier D12 reproduced results (production net `min(g,cap)(p−c)`) are unchanged [reproduced reference].

## 9. Recommended rules and alternatives [PROP, not final]
1. Settlement: single function, 5-min fixed steps, true elapsed time, prorated last step; ordering per step: production → consumption → starvation check → population change (grow if P>0, decline if starving).
2. Activation: P=0 ∧ p<c → starving immediately; only in credited window.
3. Recovery: immediate on P>0.
4. Pop: decline −5%/h prorated, floor 50; growth real-time, resumes immediately; no new mechanic.
5. Penalty: one −10% (Morale 0.9), applied once.
Alternatives: hourly settlement (simpler, less accurate, split-sensitive); closed-form aggregate (exact but fragile); recovery threshold; cap-culling for over-cap pop.

## 10. Unresolved questions
1. Whether pop growth at window end with P=0 is blocked while away (state rule) or only online.
2. Whether penalty flag persists at return while P=0 — decided state-based by this proposal; user confirmation needed.
3. Order of production vs consumption within a step (affects P≈0 edge only, ≤ one step).
4. Over-cap pop handling.
5. Backward clock: does `lastSavedUtc` reset? (inherited from D13; unresolved).
6. Balance validation of the 0.9 penalty in battle: no simulation exists.
7. Quantity "−5%/h" compounding convention.

## 11. Implementation implications
- One `settle(state, elapsedMinutes, creditedMinutes)` routine; ≤ 288 steps/day; unit tests: split-equivalence, boundary-zero, recovery flicker, floor-50.
- Palay/Pop stored as floats; UI rounds. Save `lastSavedUtc`; clock/save risks remain accepted MVP risks, not claimed prevented.
- No server; no new timer or resource.

## 12. Final decision options for user approval
- **A (recommended):** 5-min unified settlement + immediate activation/recovery + prorated decline + single Morale 0.9 (−10%) reading.
- **B:** Hourly unified settlement (cheaper, but accept split-session and rounding drift).
- **C:** A, plus recovery threshold (needs a new value).
- **D:** Treat −10% and Morale as stacking (0.81) — not recommended; needs balance validation.
Finalizing and any spec alignment require separate approval (D14 alignment pass).

## 13. FINAL DECISION RECORD — FINALIZED — APPROVED
Approved by the user after review of D14, D14A and D14B. Where this section differs from §§1–12 (e.g. D14 §6 per-step `(1−0.05dt)`, §10 open questions) or from provisional wording in D14A/D14B, **§13 governs**. D12 (Option C) and D13 remain authoritative; nothing here extends consumption/starvation beyond the credited offline window.

### 13.1 Final rules
**A. Settlement interval.** Fixed 5-minute steps, one routine shared by online and offline. The sub-step remainder is carried between sessions; results must not depend on session splitting; settlement is deterministic.
**B. Production and consumption.** Per step: production first, then consumption, as the net amount (`P' = max(0, P + p·dt − c·dt)`). Starvation begins when Palay reaches zero and production is below consumption; it ends as soon as Palay is positive. Starvation accrues only within the credited offline window (D12); online time is real-time.
**C. Population decline.** `Pop × 0.95^(dt in hours)` while starving, prorated per step; population kept fractional during settlement; floor 50. Rate (−5%/h) and floor are **unchanged for MVP**. Gameplay balance of both is **unvalidated** and subject to playtesting.
**D. Population growth.** Blocked while Palay is zero; resumes when Palay is positive; calculated in real time (D12); clamped to the applicable population cap (`Pop = min(cap, Pop + growth)`). Existing population is **never automatically removed** if above the cap. Above-cap population is an **unsupported MVP scenario** (no documented mechanic lowers the cap).
**E. Starvation combat effect.** One starvation combat modifier only. SYS §7 "−10% ATK/DEF" and SYS §16 `Morale = 0.9` are two descriptions of the same effect, not separate multipliers; never stacked (no 0.81). Balance across all army compositions is **unvalidated**.
**F. Settlement remainder save field (design requirement only; no implementation authorized).** Name `settleRemainderMs`; integer; valid range `[0, 300000)`; persisted atomically with the associated settlement results; old saves default to 0 via the `schemaVersion` migration.
**G. Backward clock.** Negative elapsed time grants zero offline credit and sets a clock-change flag. `lastSavedUtc` is never lowered because of a backward clock change. Retained for MVP.

### 13.2 Evidence supporting each rule
| Rule | Evidence | Type |
|---|---|---|
| A | D14 §3: hourly vs 1-min ref; D14A §2: 5-min worst-case Pop ≤0.7, starvation ≤0.07 h, split spread ≤0.4 (0 with carry) | New simulation |
| B | D14A §6: net order A matches 1-min ref; consume-first order starves forever at p=c, P=0 | New simulation |
| C | D14A §3, D14B §3: compounded split-invariant, identical at 1/5/60-min steps; integer rounding stalls (117 vs 78 after 24 h) | New simulation (mathematical) |
| D | D14B §4: unclamped formula overshoots cap (129.5→133.38); no cap-reducing mechanic found in SYS/Bible; D14A §4 state table, post-window growth test | Documentation finding + simulation |
| E | D14A §5: `d3.py` has no morale/starvation term; surrogate `battle()` runs at stages 5/10/15: single 0.9 vs stacked 0.81 | Code-verified absence + surrogate simulation |
| F | D14A §2 (carry removes split dependence); D14B §5: 500/500 split/crash-replay matches; float minutes drift (1199 vs 1200) | New simulation (arithmetic only; no save code) |
| G | SYS §27 existing rule; D14B §6 reasoning (lowering `lastSavedUtc` permits replay) | Documentation + theoretical (not simulated) |

### 13.3 Mathematical validation vs gameplay validation
- **Mathematically validated:** step-size and split independence of compounded decline; 5-min accuracy vs 1-min reference; ordering behaviour at p=c; integer remainder determinism; cap overshoot without clamp.
- **NOT gameplay-validated:** −5%/h rate; floor 50 (early settlement at Pop 100 reaches floor in 13.5 h; regrowth 50→cap 267 ≈ 57 h at 3%/h is unplayed); the offline loss bound (35–49% within an 8.5–13 h window) as a fun/fair outcome; combat penalty balance across compositions (surrogate force only); backward-clock policy effects on legitimate players.

### 13.4 Accepted MVP limitations
- Client is not claimed exploit-proof; no trusted time, no server (D12/D13).
- A wrongly advanced device clock can delay offline credit until real time catches up (rule G).
- Clock/save rollback and forward jumps ≤ the cap are accepted risks (SYS §27, D12).
- Above-cap population is unsupported; no culling and no cap-reducing mechanic is specified.
- Combat penalty verified only on a surrogate force; engine has no starvation term.
- Remainder field, migration and settlement routine are design requirements only; no code exists.
- Model simplifications: single resource, constant troop count, no building/equipment changes in simulations.

### 13.5 Deferred questions and future playtest requirements
- Trusted-time and clock-manipulation protection; wider timekeeping policy (UI "Device time changed; timers adjusted" wording versus settlement) — future technical decision.
- Playtest: −5%/h and floor 50 for early/mid/late settlements; population regrowth pace; starvation frequency for casual 1–3 session players; combat penalty across army compositions and stages; whether any over-cap path appears if housing-reducing mechanics are ever added (requires a new decision).
- Spec alignment (SYS §7, §16, §27; UI starvation and clock text) is a separate task awaiting approval; not performed here.

### 13.6 Supersession record
This record supersedes: D14 §9 recommendation text and §10 open questions (population-recovery, over-cap, order, backward clock, decline compounding all resolved above); D14A §8 "Recommended rules" and §9 uncertainties 1–7 as to the items above; D14B §8–§10 recommendations and §9 questions. D14A/D14B reports are unchanged and remain the evidence record. Open items not resolved here: see §13.5.

Status: **FINALIZED — APPROVED.** No spec, UI, Bible, D12, D13, D14A or D14B file was modified.
