# Decision 15J — Daily Mission Specification and UI Alignment

Authority: `docs/DECISION_15I_DAILY_MISSION_SYSTEM_APPROVAL_RECORD.md` (13 approved scope items); `DECISION_15H` used as support only. Documentation only: no code, schema, config or simulation. The approval record, 15H and all decision reports are unmodified.

## Files modified
`docs/SYSTEMS_SPECIFICATION.md`, `docs/UI_UX_BLUEPRINT.md`, and this report (created).

## Sections changed
**SYSTEMS_SPECIFICATION.md**
- Conventions line (line 6): "processed per minute" → credited by fixed 5-minute settlement steps (Decision 14 §13).
- §1 Ruler XP table: "Daily mission | 30 each" → granted on Claim with 20 activity points.
- §4 resource table: Panawagan Token row notes cap discard rule.
- §24 Daily Missions: replaced "Reset 04:00 device-local" with the shared daily-index reset; added selection, claim/settlement, chest, progress rules, the 12-mission prerequisite/trigger table, Sweep/D2 non-interference note and the deferred-topic list. Mission pool, targets, chest rewards, weekly and login text untouched.
- §27 Sweep-clock bullet: "daily missions keep their own rule" → daily missions use the same daily index (Decision 15). Decision 2 rules (1)–(5) text untouched.
**UI_UX_BLUEPRINT.md**
- §1 FAB list and §2 (layout, ready bubbles, buttons): "Collect all" → "Collect everything that's ready", with notes that production is credited automatically and ready bubbles never mean uncredited production.
- §19: Info (reset note with the approved wording, Palay mission note), Buttons (Claim = 20 points + 30 Ruler XP, Claim all order, token-cap pre-warning), Loading/Error (removed "Time changed — missions refreshed safely").
- §22 tutorial step 2: "Collect first Palay (tap)" → "See your first Palay arrive". Step 4 "Tap Collect" (Founders' Salvage reward card) left unchanged: it is a reward card, not production.
- §24 messages: added "Token limit" row; "Clock changed" row unchanged.
- §25 welcome-back sheet: button renamed, states production already credited, lists tokens lost to the cap.

## Aligned
Reset clock/time-zone wording; five distinct eligible missions; 12 triggers and prerequisites (Hatol → Bulwagan built; trade/expedition → Pantalan built; no captain filter; diplomacy KL3); Claim values; chests once per index; automatic settlement and discard/no accumulation; gross Palay credit via 5-minute settlement; "Collect everything that's ready" separate from production; Sweep victories counted without touching Decision 2; gift needs committed transaction + Ginto; token cap discard with UI warnings; atomic idempotent settlement as a required property.

## Conflicts / notes
- No conflict with another finalized decision found; Decision 2's rule text (including its server-time rules (1)/(5), outside MVP) was left unchanged. Decision 15 states missions have no server-time dependency; this is recorded in §24 only.
- SYS §31 illustrative `missions.json` (e.g. `trigger.event`, `points`, `reward.ruler_xp`) and the empty `missions: {}` save placeholder were **not** changed (illustrative; schema work not authorized). It does not contradict the approved rules.
- SYS §27 text about daily missions is still labelled as Sweep-clock text; kept to minimise change.
- Weekly and login-calendar reset times (SYS §24) still say nothing about their clock — deferred; UI §19 tabs "Weekly · Login" unchanged.
- UI §24 "Clock changed — timers adjusted" and "Sweep allowance used … Resets at 04:00" unchanged (compatible).

## Approved rules not represented clearly
- The atomic single-transition requirement is stated as a required property in §24; its fields and mechanism are not specified (deferred by approval).
- Reset wording says "time zone you started in"; DST effect is a design note in 15H, not placed in player text.

## Deferred (unresolved, not specified or resolved)
Training cancellation/refund; Dangal overflow; exact contents of "Collect everything that's ready"; capped-gift handling (blocked vs clipped; Ginto on zero-gain gifts); physical atomic-write implementation; weekly, login-calendar and event resets; Hatol resolvability without Bulwagan (rule uses Bulwagan built).

## Verification
Grep confirms no remaining "device-local", "processed per minute", "missions refreshed safely" or "Collect all" in the two documents; §24 (SYS), §19/§25 (UI) and the approval record agree on reset text, Claim values, eligibility, Palay counting and token behaviour. No implementation began.
