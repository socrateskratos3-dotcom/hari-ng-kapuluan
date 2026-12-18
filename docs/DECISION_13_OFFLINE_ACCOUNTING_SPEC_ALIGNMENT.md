# DECISION 13 — OFFLINE ACCOUNTING SPECIFICATION ALIGNMENT (DOCUMENTATION ONLY)

Status: **Alignment complete, awaiting review.** Documentation only. No game mechanic implemented, no value or formula changed, no simulation run. Decision 12 (FINALIZED — Option C) is the authority and was not modified.
Files modified: `SYSTEMS_SPECIFICATION.md` (§4, §7, §27), `UI_UX_BLUEPRINT.md` (§25), and this report. `GAME_BIBLE.md` and Decisions 1–12 untouched.

## 1. Executive summary
- The three offline-related sections of the Systems Specification and the UI offline-return text now state Option C: production credit and the food/upkeep window are both bounded by the credited duration `min(elapsed, 8 h + 0.5 h × KamaligL)`; after it, production stops and food/upkeep pause until the player returns; starvation applies only within the credited window; population growth, construction, expeditions, training, wounded recovery, heir growth, trade cooldowns and daily/Sweep clocks stay real-time; no second clock.
- Accepted MVP limitations (clock jumps, save restore, multi-device), the supported activity range and the ArmyCap corner case (accepted, re-evaluate later) are recorded in §27.
- Three details are **not defined by approved documentation** (settlement granularity inside the window, persistence of the "Palay = 0" state after pausing, post-starvation population recovery); they are documented as open, not invented (§6).
- No contradiction requiring a `GAME_BIBLE.md` change was found.

## 2. Decision 12 rules used as authority (approved)
1. Production credited up to the Kamalig-based cap. 2. Food consumption and 3. army upkeep continue during the credited duration. 4. Both pause after the credited duration until the player returns. 5. Starvation effects apply only during the credited consumption window. 6. Population growth continues in real time. 7. Construction, expeditions, training, wounded recovery, heir growth, trade cooldowns and daily/Sweep clocks keep real-time behaviour. 8. No second game clock.
Conditions: ArmyCap corner accepted as an MVP limitation (no deficit guard, re-evaluate when Palayan bonuses and ArmyCap per hero are final); clock/save limitations accepted, not claimed prevented, no server, no timekeeping redesign; supported range 2–3 sessions typical, 1 session supported but slower, no login requirements or session rewards; builder unchanged (one builder, manual starts, second builder at RL10, no queue-ahead).

## 3. Existing specification gaps (before this change)
| Document | Gap |
|---|---|
| SYS §4 | Offline production formula present, but no definition of "credited duration" shared with consumption. |
| SYS §7 | Food, upkeep and starvation defined per hour with **no offline treatment**; no statement on growth/decline while away. |
| SYS §27 | `min(now − last, offlineCap)` for gain only; no list of real-time vs credited systems, no accepted limitations, no activity range, no ArmyCap note. |
| UI §25 | Welcome-back sheet showed capped resources, timers, healed troops only; no mention of consumption, paused upkeep or starvation inside the window. |
| UI error table | "Starvation — Palay is 0 — troops −10%" exists (online message); no offline variant needed beyond the §25 sheet line. |

## 4. Changes made
**SYSTEMS_SPECIFICATION.md**
- **§4 (after the existing "Offline cap" line):** added "Credited offline duration (Decision 12/13)": `credited = min(elapsed, offlineCap)`; per-hour production of every resource (Palay, Kahoy, Bakal, Ginto incl. Tahanan tax, Dangal) credited only for the credited duration; the same duration bounds consumption (§7, §27). Production values and formulas unchanged.
- **§7 (new block "Offline consumption (Decision 12 — Option C…)" before the KL5 example):** consumption continues during the credited duration, pauses afterwards; starvation (existing rule: Pop −5%/h min 50, troops −10% ATK/DEF) only inside the credited window, so starvation decline is limited to ≤ 8.5–13 h and nothing accumulates after the pause; population growth real-time; real-time systems list; three open details (not invented). Existing table rows untouched.
- **§27 (extended "Time" bullet area):** added the "Offline accounting" bullet: credited time vs real time definitions; real-time systems; accepted MVP limitations and the not-exploit-proof statement; supported activity range with no login requirements/session rewards; builder unchanged; ArmyCap corner case accepted, re-evaluate later. Existing time, save, backup and Sweep-clock text untouched.
**UI_UX_BLUEPRINT.md**
- **§25 Offline-Return Flow:** one text clarification inside the existing welcome-back sheet: production and food/upkeep counted for credited hours only, credited limit stated, timers (construction, expeditions, training, wounded recovery) shown as completed in real time, starvation event listed if Palay hit 0 inside the window. No new screen or component.
**Not changed:** UI §6/§8 resource and army chips, §22 starvation warning and message table (already accurate for online play), `GAME_BIBLE.md`.

## 5. Consistency audit results
| Check | Result |
|---|---|
| §4 vs §7 | Consistent: both reference the same credited duration; production stops and consumption pauses at the same moment. |
| §7 vs §27 | Consistent: §27 defines credited vs real time and lists the same real-time systems; §7 cross-references. |
| SYS vs UI | Consistent after the §25 edit: sheet text matches production credit, consumption in window, pause, real-time timers, starvation events. |
| Decision 12 vs specs | Consistent: all eight approved rules and all four condition groups are reflected; no value, formula or builder rule changed. |
| Population growth real-time | Stated in §7 and §27; existing growth rule (Palay > 0, Pop < cap) unchanged. |
| Starvation decline stops after the window | Stated in §7; limited to the credited window. |
| Wounded recovery / construction real-time | Stated in §7 and §27; UI §25 already lists completed timers and healed troops. |
| Daily/Sweep resets real-time | Stated in §27; the existing Sweep-clock text (server-less, 1 reset per launch, etc.) untouched. |
**Pre-existing observations, not resolved (out of scope):** (a) SYS §7 gives starvation as troops −10% ATK/DEF while §16 uses `Morale = 0.9 if starving` — two statements of the same effect, possible double application; (b) UI "Clock changed: timers adjusted" vs SYS §27 forward-jump handling — wording only; (c) SYS §2 pacing table versus Decision 11 observations (2 sessions ≈ 10 days slower; Stage 20 ≈ 6 days late at 3 sessions) — recorded in Decisions 11/12, not changed here; (d) RL XP target inconsistency (≈ 50,000 XP to RL20 vs 1,000 XP/day × 30) from Decision 11.

## 6. Unresolved questions (not approved, not invented)
1. **Settlement granularity:** when Palay reaches 0 inside the credited window, are production, consumption, growth and decline settled hourly, in finer steps, or in aggregate? (Determines exact Pop decline and Palay stock on return.)
2. **Persistence of the Palay = 0 state:** the existing starvation rule is state-based. If Palay is 0 at the end of the window, does the −10% troop penalty / growth block remain on return until production restores Palay? (Interacts with the UI starvation warning.)
3. **Population recovery:** no rule beyond the existing growth rule is defined for Pop after starvation decline (min 50).
4. **Starvation effects on combat while away:** no combat occurs offline; only the stored state matters (see 2).
5. **Backward-clock recovery:** whether `lastSavedUtc` is reset after an `now < last` flag.
6. Inherited from Decision 12 §13.3: ArmyCap corner re-evaluation, forward-jump detection, multi-device and rollback behaviour (not solvable without a server).

## 7. Final implementation-readiness observations
- **Ready for implementation planning:** the offline rule for production credit, consumption pause, real-time systems list, supported activity range and accepted limitations is specified consistently across SYS §4, §7, §27 and UI §25.
- **Not fully implementation-ready until items 1–3 of §6 are decided:** exact starvation settlement and the post-window "Palay = 0" state need a short follow-up specification decision before coding the settlement function (they affect only edge cases where Palay reaches 0 inside the window).
- No economy values or builder rules were changed; no simulations were rerun; Option C has not been implemented.
