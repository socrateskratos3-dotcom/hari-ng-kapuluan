# Decision 14B — Population Boundaries and Settlement Save-State Validation

Status: **INVESTIGATION REPORT — NOT FINALIZED.** D12/D13 authoritative. D14, D14A, SYS, UI, GAME_BIBLE untouched.
Labels: **[DOC]** documented, **[CODE]** verified code behavior (no game code exists; scratchpad models only), **[SIM-NEW]** new simulation, **[ASSUME]**, **[REC]** recommendation, **[OPEN]**.

## 1. Executive summary
- Decline `Pop × 0.95^(dt_h)` is **mathematically sound and step/split-independent** (identical to 0.1 at 1-, 5-, 60-min steps). Rate and floor 50 are **not shown unbalanced** but gameplay balance is unvalidated. **Retain provisionally; do not change; re-check at playtest [REC].**
- The credited window bounds starvation decline offline to ~35% (8.5 h, KL1) – 49% (13 h, KL10) of population; 24/48 h declines are only reachable online/repeated absences.
- **Over cap:** no document or mechanic lowers the cap (no downgrade/demolish/equipment/modifier on housing exists) → over-cap is **unreachable in the documented MVP**. Rule recommended anyway: growth stops, existing population is not removed.
- **Remainder field:** recommended as an **integer milliseconds** field `settleRemainderMs ∈ [0, 300000)`; absent → 0. 500/500 random split and crash-replay tests matched the single-session result exactly.
- **Backward clock:** keep "0 gain + flag" (SYS §27); do **not** lower `lastSavedUtc` below its stored value without accepting a replay risk; full timekeeping is **deferred**.
- **Combat:** one starvation modifier only (§7).

## 2. Files and code inspected
Docs: D14, D14A, D12, D13 (via prior reading this session; not re-read in full), `SYSTEMS_SPECIFICATION.md` lines 99–185 (pop/food/cap), 500–515 (§27), 586–600 (save schema), grep of §16; `UI_UX_BLUEPRINT.md` grep for population/clock lines (74–75, 320, 400). Scratchpad: `d14a_TEMP.py` (reused logic), new `d14b_TEMP.py`. No game code exists; no repository scan.

## 3. Population decline rate and floor
**Math [SIM-NEW]** (compounded, floor 50; identical at 1/5/60-min steps within 0.1):

| Start | 1 h | 5 h | 10 h | 16 h | 24 h | 48 h | Hours to floor |
|---|---|---|---|---|---|---|---|
| 100 (early, cap 130) | 95.0 | 77.4 | 59.9 | 50 | 50 | 50 | 13.5 |
| 267 (mid, L5) | 253.7 | 206.6 | 159.9 | 117.5 | 78.0 | 50 | 32.7 |
| 617 (late, L10) | 586.2 | 477.4 | 369.4 | 271.6 | 180.2 | 52.6 | 49.0 |

- Split test: 200 random splits of a 10 h starvation with 5-min carry; max deviation from the 1-min reference over the same settled minutes: 0.00001. Exact for compounded decline [SIM-NEW]; the step size is irrelevant to the compounded rule except rounding.
- Multiple periods (5 h starve – recovery r – 5 h, cap 267): r=0 → 159.9; r=2 h → 169.7; r≥10 h → 206.6 (cap regained, second period identical). No reference state; results depend only on Pop at each moment [SIM-NEW].
- **Early game:** Pop 100 reaches the floor in 13.5 h; the floor (50) is half the starting pop. Growth back (3%/h): 50→130 takes 32 h, 50→267 57 h, 50→617 85 h [SIM-NEW, unclamped]. Recovery is slow relative to decline: a 13 h starving absence at KL10 can cost days of regrowth. That is a design judgement (punitive-vs-soft), **not** a defect.
- **Gameplay balance [ASSUME/UNVALIDATED]:** −5%/h is documented [DOC] but never playtested; the credited window caps offline loss (35–49%). Consequence for tax: Ginto 0.08×Pop falls with Pop.
- Floor: with floor 50, Pop can't reach 0. Without floor, compounded never hits 0 but would tend to vanishingly small. Floor = 50 is below every cap (min 130) so there is no conflict. **Recommend retain both values provisionally; flag as "unvalidated by playtest"; no change.**

## 4. Population-cap behavior
**[DOC]** cap = `Hari(40+10L)+Tahanan(80×1.22^(L−1))`; growth `+max(1,3%×Pop)`/h if Palay>0 and Pop<cap (no clamp stated). Search of SYS/Bible: no demolish, downgrade, equipment or modifier that reduces housing; buildings only level up ([CODE-less grep, DOC]). Therefore the cap is monotonically non-decreasing in the MVP; "over cap due to cap reduction" is **unsupported scenario**.

| Case | Behavior | Evidence |
|---|---|---|
| Below cap | grow `max(1,3%)`, clamp to cap | [SIM-NEW]: 129.5→133.38 unclamped; clamp needed |
| Exactly at cap | no growth | [DOC] (Pop<cap) |
| Above cap (hypothetical) | no growth, no culling | [REC] |
| Decline above cap | starvation decline applies normally (cap irrelevant) | [REC] |
| Growth after starvation ends above cap | none until Pop<cap | [REC] |
| Natural recovery | yes via growth up to cap | [SIM-NEW] |
**Finding [DOC gap]:** SYS §7 formula can overshoot the cap by up to ~3%; the spec lacks "clamp to cap". Recommend `Pop = min(cap, Pop + growth)`.
**Recommended rule [REC]:** growth stops only; existing population is never removed by a cap change. Reason: no reducing mechanic exists; culling would be an invented penalty. If a downgrade/modifier is ever added, require a new decision.

## 5. Remainder save-field validation
Save architecture [DOC §27]: single JSON document, autosave every 30 s + on transaction + pause/close, 3 rolling backups, SHA-256 hash, `schemaVersion` with ordered migrations, `lastSavedUtc` stored. No game code.
- **Name/type [REC]:** `settleRemainderMs`, non-negative integer (ms), `0 ≤ v < 300000`. Float minutes drift (60000×0.1 min gave 1199 steps instead of 1200 — [SIM-NEW]), so integers are required.
- **Saved when:** in the same document write as resources/population (atomic; one JSON). Not separately.
- **Multiple sessions:** `total = remainder + elapsedMs`; steps = ⌊total/300000⌋; new remainder = total mod 300000. 500 random splits vs single session vs crash-replay: 0 mismatches [SIM-NEW].
- **Close during settlement:** settlement is a pure function of (saved state, elapsed); a crash before commit leaves the old saved state (incl. old remainder), replay gives the same result [SIM-NEW: 30% injected crashes, 0 mismatches]. Caveat: replay uses the same `lastSavedUtc`, so elapsed is recomputed from the clock, and could be longer, which is normal accrual.
- **Range:** can't be negative with integer mod arithmetic if elapsed ≥ 0; clock-backward gives elapsed<0 → treated as 0 (§27). On load: value outside [0,300000) or non-integer → set 0 and flag (safe, ≤5 min loss). Cannot exceed step.
- **Old saves** (no field): default 0 via migration (schemaVersion bump with default) or treat missing as 0 without bump. Bump recommended because `schemaVersion` migration is the documented mechanism.
- **Smallest approach:** one integer field; alternative of advancing a `lastSettledUtc` timestamp in whole steps avoids a second field but changes the meaning of `lastSavedUtc` (credited window base) — more invasive. [REC] integer field.
- Limitations: simulated arithmetic only, no real save code; deterministic across save/load by construction (integers).

## 6. Backward-clock findings
[DOC §27] `now < last` → 0 gain and flag; Sweep uses `now = max(wallClock, lastSeenUtc)`; UI message "Device time changed; timers adjusted." Not specified: whether `lastSavedUtc` is rewritten; wording ties UI to timers, not to settlement.
- **Reset `lastSavedUtc` to the earlier `now`:** allows a later forward correction to credit up to the cap again (replay) — same class as the accepted forward-jump limitation (≤ cap per jump), but repeatable by looping back/forward. [THEORY]
- **Never lower it (keep max):** no replay; a user whose clock was wrongly ahead gets no credit until real time catches up (possibly days) — a legit-user cost.
- Without a trusted server clock, neither is exploit-proof [DOC accepts]. **[REC] for the MVP:** keep 0 gain + flag; keep `lastSavedUtc` at its previous value (no lowering) for settlement; show the existing notice; document the limitation that clock rollback cannot be reliably prevented/recovered. Full policy (monotonic anchor, UI wording) = **deferred to a separate timekeeping decision [OPEN]**. Not tested by simulation (design reasoning only).

## 7. Combat modifier interpretation [REC, from 14A]
One starvation modifier: SYS §7 "−10% ATK/DEF" and SYS §16 `Morale = 0.9 if starving` represent the same effect; do not stack. D14A engine surrogate showed 0.81 roughly doubles effect vs 0.9 [SIM-NEW]. Evidence is for one generic mixed force at stages 5/10/15 and does **not** prove balance for every composition. No docs changed.

## 8. Decision matrix
| Item | Status |
|---|---|
| Compounded decline, float, 5-min prorated | Supported [SIM-NEW]; recommended |
| −5%/h rate | Documented; math ok; balance **unresolved** (retain provisionally) |
| Floor 50 | Documented; no conflict; balance unresolved (retain provisionally) |
| Cap growth clamp (`min(cap,…)`) | Recommended (spec gap) |
| Over-cap: stop growth, no culling | Recommended; scenario unreachable (unsupported) |
| `settleRemainderMs` integer, migration default 0 | Recommended |
| Backward clock: 0 gain+flag, keep max | Recommended for MVP; full policy **deferred** |
| Single combat modifier | Recommended; composition balance unresolved |

## 9. Questions requiring your approval
1. Retain −5%/h and floor 50 unchanged (balance deferred to playtest)?
2. Approve "growth stops, no culling, clamp to cap"?
3. Approve integer `settleRemainderMs` (schemaVersion bump, default 0)?
4. Approve backward clock = 0 gain, flag, never lower `lastSavedUtc`; defer broader timekeeping?
5. Approve the single −10%/Morale 0.9 reading and a later spec-alignment pass?

## 10. Recommended next action
Finalize D14 as: 5-min shared settlement with remainder carry, production-then-consumption net, immediate start/end of starvation, compounded decline (0.95/h, floor 50, provisional), growth clamp, single combat modifier; then a separate approved alignment pass for SYS §7/§16/§27 and UI. Defer timekeeping.
