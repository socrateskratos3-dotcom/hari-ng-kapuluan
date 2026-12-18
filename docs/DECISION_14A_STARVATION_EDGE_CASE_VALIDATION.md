# Decision 14A — Starvation Edge-Case Validation

Status: **INVESTIGATION REPORT — NOT FINALIZED.** D12/D13 unchanged and authoritative. D14 report, SYS and UI docs untouched.
Labels: **[DOC]** documented, **[CODE]** code-verified (scratchpad engine only; no game code exists), **[REPRO]** reproduced simulation, **[SIM-NEW]** new simulation, **[THEORY]**, **[PROP]** proposal.
Scripts: `scratchpad/d14a_TEMP.py` (settlement/decline/order/growth), `scratchpad/d14a_cmb_TEMP.py` (combat via `d3.py` `battle()`); reused `d14_TEMP.py` model (Pop 267, 400 troops, c = 153.4/h, production 60/h, tax 0.08×Pop). Models are simplified: no equipment/building changes, one resource, troop count constant.

## 1. Executive summary
- **5-min settlement is accurate and session-consistent**, not exactly equivalent. Max deviation from the 1-minute reference over all splits: Pop ≤ 0.7, starvation ≤ 0.07 h (4 min), Ginto ≤ 0.7, Palay 0 error. Split vs single-session spread ≤ 0.4 Pop (prorate) and 0 (carry). Deterministic for a given session list.
- **Population decline: compounded**, `Pop ×= 0.95^(dt_h)` per step (prorated). It is split-invariant, has no reference state, and can't reach 0.
- **Growth at zero Palay:** growth is state-gated by `Palay > 0`; it stays blocked while Palay = 0 (online or away). No starvation accrues after the credited window.
- **Combat penalty:** the scratchpad engine has **no** morale/starvation term [CODE], so nothing is applied once or twice today. Engine tests show one 0.9 on both ATK and DEF is a mild penalty; stacking to 0.81 roughly doubles it. Recommend **one** modifier.
- **Order:** use **production first, then consumption (net)** per step; starvation = `Palay_after ≤ 0 AND production < consumption`.

## 2. Five-minute settlement validation [SIM-NEW]
Timeline 600 min. Splits: 1×600; 2 (300/300; 307/293); 3 (200/180/220; 203/187/210); 4 (150×4; 137/163/111/189). Partial last step handled two ways: **prorate** (settle remaining minutes as a short step) and **carry** (hold remainder, add to next session). Depletion near boundary: starting Palay 277.1 / 280.2 / 283.3 (depletion ≈ 3 h, within ±2 min of a step edge), mid case 470, positive case 5000.

| Metric (5-min − 1-min ref) | Worst over all cases/splits |
|---|---|
| Palay | 0.0 (clamped at 0) / 0.0 positive case |
| Population | −0.7 (prorate off-boundary 4-split), −0.6 on-boundary, ≤ −0.6 carry |
| Starvation hours | +0.07 (≈ 4 min) |
| Ginto (tax) | −0.7 |
| Troop availability | no change: troop count unaffected by starvation in rules; penalty flag identical (P=0, starving) |
| Positive Palay case | 0.0 on every metric, every split |

Findings: all splits are within 0.4% Pop. The bias is systematic and small (5-min step slightly overstates decline timing). **Not exactly equal**: prorate shows ≤ 0.4 Pop variation between splits (e.g. mid case 3-off −0.6 vs −0.2); **carry** removes split dependence in these tests (identical for every split of a case) but leaves ≤ 5 min unsettled at the end. Conclusion: sufficient accuracy; split consistency good, not exact; deterministic given the ordered session list. No smaller step is needed. [PROP] Use **carry** of the sub-step remainder (stored as `settleRemainderMin`, 0–5) so results do not depend on when sessions end; settle the remainder at the next tick.

## 3. Compounded vs linear decline [SIM-NEW]
Pop after starving hours (from start Pop):

| Start | Hours | Compounded 0.95^h | Linear (5% of start/h) | Per-step (1−0.05·dt) | Int-rounded per step |
|---|---|---|---|---|---|
| 267 | 1 | 253.6 | 253.6 | 254.0 | 255 |
| 267 | 5 | 206.6 | 200.2 | 207.8 | 207 |
| 267 | 10 | 159.9 | 133.5 | 161.8 | 147 |
| 267 | 24 | 78.0 | 50 (floor) | 80.2 | 117 |
| 617 | 10 | 369.4 | 308.5 | 373.8 | 366 |
| 617 | 24 | 180.2 | 50 (floor) | 185.4 | 190 |

- Compounded reaches floor 50 at 32.7 h (Pop 267) / 49.0 h (617). Linear hits floor at 16.3 h (267) and would reach 0 at 20 h without a floor. Compounded never reaches 0 mathematically; the floor is the only guard needed.
- Multiple periods: compounded 2×5 h = 159.9 = one 10 h (split-invariant). Linear with reference reset per period gives 150.2 vs 133.5 one-period; depends on recovery flicker and needs a stored reference. Linear is therefore session/recovery-sensitive [THEORY+SIM].
- **Rounding is a hazard:** integer rounding per step gives 117 after 24 h vs 78 float (stalls near ~117: 0.417% of Pop < 0.5), a hidden protection exploit. Truncation drives Pop to 0 by flooring. Store Pop as float; floor only for display.
- Prorating: use exact `0.95^(dt_h)`; per-step `(1−0.05dt)` is ~1% off and not split-invariant exactly.
- Floor 50: not shown to be wrong; it is an existing, unapproved value. Pop 0 cannot occur with the floor. Floor-vs-cap conflict if cap < 50 cannot occur (min cap 130). [PROP] keep floor 50 pending approval.
**Recommendation:** compounded, float, floor 50.

## 4. Population growth and starvation after returning
Rules proposed [PROP, consistent with D12]: consumption/starvation/decline only within the credited offline window or online time; growth uses `Palay > 0 AND Pop < cap`, real-time always.

| State | Starving? | Growth | Decline | Production | Troop penalty |
|---|---|---|---|---|---|
| 1 Return with Palay > 0 | No | on | off | resumes (online) | off |
| 2 Return with Palay = 0 | Yes if p < c (consumption resumes online) | off | on (online, 5%/h) | resumes | on |
| 3 P=0 then production arrives | ends when P>0 | resumes same step | stops | – | off |
| 4 P>0 during online production | ends immediately | resumes | stops | – | off |
| 5 Online, P=0 | state p<c | off | on | on | on |
| 6 Leave with P=0 | decline only until window end | off | window only | window only | on only while state is active |

Key test [SIM-NEW]: 24 h absence, window 10 h, start Pop 150.
- Palay > 0 at window end: Pop 202 at window end, then real-time growth for the 14 h away reaches cap 267 (+12.9 food/h on return). This is the D12-accepted growth-after-pause outcome.
- Palay = 0 at window end: Pop 89.8; growth blocked, no further decline after window (no accumulation) ✔ D12.
- Starvation while away never extends beyond the window; "penalty on while P=0" is a display/state fact on return, not time accrual. Growth blocked at P=0 is just the existing §7 condition, not an extra rule.
Open option: the flag on return with P=0 could be **suppressed until the first online step** (no effect difference since consumption resumes on return). Recommend state-based, evaluated on first online step.

## 5. Combat penalty verification
**[CODE]** `d3.py`: no morale/starvation term. `grep` in D14 and now: none. The SYS §7 (−10% ATK/DEF) and §16 (`Morale = 0.9`) are **documentation only** in this repo; neither is implemented; cannot be verified as applied in a running game because none exists.
**[SIM-NEW]** surrogate: used real `battle()`/`comp_stage` with a mixed B/T/M/S force (generic, 60 Cmd ATK/DEF, Hero formation H), troops sized by bisection to leave ≈50% HP at stage 5/10/15, then multiplied side `atk`/`df` (how `Morale` multiplies ATKmod/DEFmod).

| Stage (enemy N, my troops) | Case | Win | Player HP left | Enemy HP left |
|---|---|---|---|---|
| 5 (220, 347) | none | Y | 0.502 | 0.165 |
| | ATK ×0.9 | Y | 0.463 | 0.260 |
| | DEF ×0.9 | Y | 0.497 | 0.169 |
| | both ×0.9 | Y | 0.458 | 0.263 |
| | stacked 0.81 | Y | 0.417 | 0.349 |
| 10 (354, 690) | none / both .9 / .81 | Y | 0.500 / 0.447 / 0.399 | 0.086 / 0.196 / 0.292 |
| 15 (570, 1350) | none / both .9 / .81 | Y | 0.500 / 0.452 / 0.408 | 0.129 / 0.233 / 0.323 |

Reading: ATK drives almost all of the effect; DEF ×0.9 barely changes outcome (≈0.5% HP) because DEF enters as `ATK·100/(100+DEF)`. Stacking 0.81 roughly doubles enemy-HP-remaining swing (≈ +0.14–0.23 vs +0.08–0.11). All wins in these tests; no win/loss flip, so strength impact on winning not shown. Caveat: surrogate force, not the production rule. Not a verification of in-engine starvation.
**Recommendation [PROP]:** same modifier described twice → apply **once**. Exact wording to align (not edited): SYS §7 Starvation row ("troops −10% ATK/DEF") ↔ SYS §16 `Morale = 0.9 if starving`; UI lines ~223 and ~399 ("Troops −10% — Palay is 0"). Suggested canonical text: "While starving, ATKmod and DEFmod are multiplied once by Morale 0.9 (−10%); no other source."

## 6. Production/consumption ordering [SIM-NEW]
Single 5-min step (starving flag after step):

| Case | A: production then consumption (net) | B: consumption from stock first, then production |
|---|---|---|
| Palay sufficient | 504.17, no | 504.17, no |
| Reaches 0 within step | 0, yes | 0, yes |
| Production restores within step (P=0, p>c) | 3.88, **no** | 0, **yes** |
| Starts at 0, p<c | 0, yes | 0, yes |
| Exact equal, P=0 | 0, **no** | 0, **yes** (starves forever) |
| Exact equal, P=50 | 50, no | 50, no |
Full run, p=c from P=0, Pop 267: A → Pop 267, 0 starve h (steady); B → Pop 159.9, 10 h starvation although production fully covers consumption. B is arbitrary and punishes production/consumption equality. Mid-case vs 1-min reference: A Pop 206.6/5.00 h (ref 206.8/4.98), B 205.7/5.08 h.
**Recommendation:** A = net per step: `P' = max(0, P + p·dt − c·dt)`; `starving = (P' = 0 AND p < c)`; with epsilon 1e-6 to avoid float flicker. Then growth (if P'>0) or decline (if starving). Deterministic, split-invariant, ends starvation immediately.

## 7. Validation matrix
| Issue | Existing evidence | Test result | Recommended rule | Confidence |
|---|---|---|---|---|
| Settlement consistency | D14 hourly vs 1-min [REPRO] | 5-min: Pop ≤0.7, starve ≤0.07 h, split spread ≤0.4 (0 with carry) [SIM-NEW] | 5-min steps + remainder carry | High (accuracy), Medium (exact equivalence not claimed) |
| Population decline | SYS §7 −5%/h min 50 [DOC] | compounded split-invariant; linear reset-sensitive; int rounding stalls [SIM-NEW] | `Pop×0.95^dt_h`, float, floor 50 | High |
| Growth at zero Palay | §7 growth needs Palay>0; D12 growth real-time [DOC] | blocked at P=0; no accrual past window [SIM-NEW] | state-gated, no new rule | Medium-High |
| Combat penalty | §7 vs §16 [DOC]; no engine term [CODE] | 0.9 vs 0.81 measured with `battle()` surrogate [SIM-NEW] | one 0.9 modifier | Medium (surrogate, no real implementation) |
| Production/consumption order | none documented | A vs B [SIM-NEW] | production then consumption (net), starving iff P'=0 ∧ p<c | High |

## 8. Recommended rules [PROP]
1. Fixed 5-min step shared online/offline; sub-step remainder carried; Palay/Pop/Ginto stored as floats.
2. Per step: net Palay; starving iff `P'=0 ∧ production<consumption`; ends immediately when P'>0 or p≥c.
3. Starving: `Pop = max(50, Pop×0.95^dt_h)`; else growth `+max(1,3%Pop)·dt_h` if Palay>0 and Pop<cap.
4. Starvation effects only inside credited window offline; online always real-time.
5. One Morale 0.9 (−10% ATK/DEF) while starving; not stacked.

## 9. Remaining uncertainties
1. Floor 50 and −5%/h remain unapproved existing values.
2. Penalty on first return with P=0 is a derived consequence of state rule; confirm.
3. Combat test used a surrogate; no authoritative engine hook exists.
4. Over-cap population handling (from D14) still unresolved.
5. Backward clock / `lastSavedUtc` reset (D13) unresolved.
6. Simplified single-resource model; real builds (Palayan upgrades, equipment) not modelled.
7. Remainder carry is a proposal; storing an extra field changes save format.

## 10. Implications for finalizing Decision 14
- Evidence supports finalizing Option A of D14 with these refinements: compounded decline, production-first ordering, remainder carry.
- D14 §6 "per-step (1−0.05dt)" should be replaced by exact compounding; D14 §4 "order within step" open question is answered.
- Needs user decisions: confirm single-modifier reading (and spec alignment pass), floor/rate values, over-cap policy, backward-clock reset.
- No spec edits were made; alignment would be a separate approved pass.
