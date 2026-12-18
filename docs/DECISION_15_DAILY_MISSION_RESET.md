# Decision 15 — Daily Mission Reset Rule Investigation

Status: **INVESTIGATION REPORT — NOT FINALIZED. Nothing here is approved.** Labels: **[APPROVED]** approved rule · **[DOC]** existing documentation (not necessarily approved) · **[VERIFIED]** read directly in a file · **[ASSUME]** · **[REC]** recommendation · **[OPEN]** unresolved. No simulations were run; evidence is document-based. `GAME_BIBLE.md` was grepped for daily/reset and has no mission or reset rule [VERIFIED].

## 1. Executive summary
- Daily missions reset at **04:00 device-local** [DOC, SYS §24]; Sweep uses a **fixed-offset daily index** captured at game start [APPROVED, D2 / SYS §27]. SYS §27 explicitly says daily missions "keep their own rule until their own decision" [VERIFIED].
- Device-local boundaries move with the device timezone, so missions can be reset again by timezone change or clock edit [inferred from the rule, not simulated]. The Sweep anchor was built to close exactly this.
- **Recommended direction (Option B):** daily missions use the same fixed daily index as Sweep. Same 04:00 time, anchored to the start-of-game UTC offset, no new system. Option C (fixed UTC time) offers no advantage over B and gives odd local reset hours.
- Mission **claim and expiry behaviour is undocumented**; this report does not invent it.

## 2. Existing approved and documented rules
| Rule | Source | Status |
|---|---|---|
| "Reset 04:00 device-local time. 5 dailies drawn from the pool; each = 20 activity points; chests at 20/40/60/80/100" | SYS §24 | [DOC] (SYS carries no decision tag) |
| Daily missions "keep their own rule until their own decision" | SYS §27 Sweep-allowance bullet | [DOC] explicit deferral |
| Sweep allowance: 10/day, bank max 20, reset 04:00 | D2 `DECISION_2_SWEEP_VALIDATION.md` §9.1 | [APPROVED] |
| `dayIndex = ⌊(trustedUtc − anchorOffset − 04:00)/24 h⌋`; `anchorOffset` = UTC offset captured at game start, fixed; monotonic clock in-session; rollback ignored; `now = max(wallClock, lastSeenUtc)`; unverified forward jump → ≤ 1 reset per launch; away several days → `min(20, bank+10×days)` | SYS §27; D2 §9.2 | [APPROVED] (rule (1) server time and (5) reconciliation are outside MVP, see MVP_BLOCKER_RESOLUTION_INVESTIGATION §3) |
| Residual: offline clock-forward + relaunch = +10 attempts per launch | D2 §9.2, §9.3 | Accepted limitation |
| D2 §6 R2 (proposal): "Reset time with daily missions (04:00 device-local)" | D2 line 112 | Superseded in §9 by the fixed anchor; shows the intent was one shared 04:00 time |
| D2 open item 6: "Daily missions still use the old device-clock rule" | D2 line 210 | [OPEN] acknowledged |
| UI §19: "reset timer (04:00 local)", "offline-day clock change shows 'Time changed — missions refreshed safely'" | UI_UX_BLUEPRINT §19 | [DOC], wording undefined |
| UI Sweep message "Resets at 04:00" | UI §24 | [DOC] |
| Backward clock: 0 credit, flag, `lastSavedUtc` never lowered | D14 §13 G / SYS §27 | [APPROVED] (applies to offline accounting, not stated for missions) |

## 3. Evidence summary (current mission behaviour)
- Reset instant: 04:00 in device-local time [VERIFIED SYS §24; UI §19].
- Timezone change: not mentioned anywhere for missions [VERIFIED by absence]; behaviour follows from the device-local definition.
- Progress/claims at reset: SYS §24 and UI §19 state only that all claimed shows "Come back after reset" + countdown. **Whether unclaimed progress or chests are lost, carried, or auto-claimed is undocumented [OPEN]**; no expiry rule exists.
- "Time changed — missions refreshed safely": meaning (refresh = reset? re-roll? no change?) is undefined [OPEN].
- Value at stake per extra mission reset [VERIFIED SYS §24]: 5 missions × 20 points; chests include 200 Ginto, Aral M/L, Husay ×2, 100 Palay, 40 Dangal, **2 Panawagan Tokens**, 20 Perlas. Tokens are the sensitive reward (summoning).

## 4. Timezone manipulation analysis
| Scenario | Option A device-local 04:00 | Option B shared fixed-offset index | Option C fixed UTC |
|---|---|---|---|
| Player changes device timezone | Boundary moves; [inferred] can cross a boundary again the same day → possible extra reset | No effect (offset fixed at start) | No effect |
| Forward timezone/clock hop while running | Wall-clock dependent; no in-session protection documented for missions | Monotonic clock in session; wall edits ignored [APPROVED rule for Sweep] | Same as B |
| Offline forward jump | Unbounded resets possible per jump [inferred] | ≤ 1 reset per launch [APPROVED] | Same as B |
| Clock rollback | Undefined for missions | `max(wall, lastSeenUtc)`; no grant or loss | Same as B |
| DST | Local 04:00 shifts with DST | Fixed minutes offset → reset occurs 1 h from local 04:00 for part of year [inferred, minor] | Fixed |
| Residual (all) | — | Clock-forward + relaunch ≈ +1 mission set per launch (same accepted residual as Sweep, D2) | Same |

Traveller experience: A — resets at the travel-local 04:00 but exploitable; B/C — resets at the home-zone 04:00 (e.g. 04:00 UTC+8 appears mid-afternoon in UTC−5); no exploit.

## 5. Options
| | A: keep device-local | B: share Sweep index | C: fixed UTC |
|---|---|---|---|
| Gameplay | Natural local time; travellers get local reset | Reset at home-zone 04:00; one boundary for Sweep + missions | Reset at one global instant; local hour arbitrary (UTC 04:00 = 12:00 in UTC+8) |
| Math | Depends on mutable device zone | Same formula as Sweep (D2 §9.2) | `dayIndex = ⌊(utc − 04:00)/24h⌋` (04:00 UTC is an assumption, not documented) |
| Complexity | Lowest, but needs separate clock handling | Reuses existing field `anchorOffsetMin` and day index; no new data | Simplest formula, but a second rule (offset 0) next to Sweep |
| Compat. D2 / D14 | D2 §9.1 says reset 04:00 for the allowance — reset times would diverge in practice (anchor vs local) | Consistent; D14 §13 backward-clock behaviour already compatible | Diverges from Sweep's anchored 04:00 |
| Exploits | Timezone/clock resets of reward chests (incl. tokens) | Only accepted ≤ 1 reset per launch | Same as B |
| UI | "04:00 local" wording true | "04:00" wording needs "home time" caveat if player moves | Time label differs by player |
**C vs B:** C removes the stored `anchorOffset` dependency but adds nothing in protection and makes the reset hour arbitrary; B already exists and is approved for Sweep. No other option is needed by the existing rules.

## 6. Recommended MVP rule and rationale [REC — not approved]
**Option B, limited to daily missions (the 5-mission list, activity points and chests).** Daily missions reset when the existing daily index (SYS §27, D2 §9.2) increments: 04:00 in the UTC offset captured at game start, fixed. Same in-session monotonic clock, `max(wall, lastSeenUtc)` rollback handling, and ≤ 1 reset per launch for unverified forward jumps. No server dependency (matches the MVP: D2 §9.2 treats the time endpoint as outside scope; D14 defers trusted time). Rationale: smallest change — one clock for the two daily-reset systems, no new data field, closes timezone hopping, honours D2 R2's intent of a shared reset time.
Compatibility: D2 unchanged (allowance and Sweep clock untouched); D12 (daily clocks stay real-time); D14 §13 (rollback never credited).
Not recommended: changing Sweep, the 04:00 time, mission values or thresholds.

## 7. Player-facing consequences [REC / inferred]
- Reset hour is "04:00 home time" fixed at game start; a traveller sees it at a different local hour, no extra or lost resets.
- DST may shift the displayed local reset by one hour (minor, inferred).
- Clock edits: ≤ 1 extra mission set per launch at worst (same residual as Sweep, accepted).
- UI: reset timer should show the real next reset instant; the "04:00 local" label and "Time changed — missions refreshed safely" text would need alignment later (not done here).
- No claim/expiry change is proposed; current visible behaviour ("come back after reset") is preserved.

## 8. Unresolved questions
1. Does unclaimed mission progress or an unclaimed chest expire, carry over, or auto-claim at reset? [OPEN, undocumented]
2. What does "Time changed — missions refreshed safely" mean in the final rule (UI §19, §24)? [OPEN]
3. Are the five missions re-drawn at each index increment or at first open? [OPEN, not documented]
4. DST handling for the fixed offset (accepted or adjusted)? [OPEN]
5. Should the player-facing label say "04:00" or the converted local time? [OPEN, UI]

**Separate future decisions, not included here** [classified, not changed]: weekly reset boundary (SYS §24: "Weekly (3)" has no reset time), login calendar ("a missed day pauses; Day 7 = 1 Panawagan"), events, Hatol (every 8 h real time), diplomacy/trade daily caps (UI §15/§16 "daily limit … reset time"), `Ugnayan +15/day` cap (SYS §19) — each uses an undefined or separate daily boundary.

## 9. Decision table
| Item | Needs explicit approval? | Notes |
|---|---|---|
| Daily missions use the Sweep daily index (Option B) | **Yes** | Core of Decision 15 |
| Same 04:00 time, anchored at game start | Yes (part of above) | Matches D2/SYS §27 |
| ≤ 1 reset per launch residual applies to missions | Yes | Accepted limitation |
| Mission claim/expiry rules | Yes — **not proposed**; separate | Undocumented |
| Weekly / login / events / other daily limits | Separate future decisions | Out of scope |
| Spec/UI alignment | After approval | Not started |

## 10. Proposed final decision wording — PROPOSED — NOT APPROVED
> **PROPOSED — NOT APPROVED.** Daily missions reset when the existing daily index increments, using the same fixed-offset boundary as the Daily Sweep Allowance (04:00 in the UTC offset captured at game start; monotonic in-session clock; `now = max(wallClock, lastSeenUtc)`; unverified forward jumps credit at most one reset per launch). The device's current timezone does not affect the boundary. This applies to the daily mission list, activity points and daily chests only. Mission claim and expiry behaviour, weekly missions, the login calendar and events are not changed by this decision. No server time source is required for MVP; the clock-forward limitation documented in Decision 2 is accepted for missions as well.
