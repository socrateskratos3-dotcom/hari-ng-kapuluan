# Decision 15A — Daily Mission Progress, Chest Claims and Reward Reset Investigation

Status: **INVESTIGATION REPORT — NOT FINALIZED. Nothing is approved.** Decision 15 (Option B clock) is taken as a **proposal**, not reopened. Labels: **[DOC]** documented · **[VERIFIED]** read directly in a file · **[APPROVED]** approved rule · **[NEW]** proposed new rule · **[ASSUME]** assumption needing approval · **[OPEN]** unresolved, no evidence. No simulations or calculations beyond reading the tables.

## 1. Executive summary
- The documents define **what** missions and chests give but **nothing** about what happens to progress, unclaimed missions or chests at reset, nor how the five missions are chosen [VERIFIED by absence in SYS §24, §31 and UI §19].
- Reward path is fully traceable: **each mission = 20 activity points + 30 Ruler XP; chests at 20/40/60/80/100 points; Panawagan Tokens are in the 60 and 100 chests (1 each = 2/day)** [VERIFIED].
- New finding: the mission pool (12) includes missions unavailable when daily missions unlock (KL2), e.g. expeditions, trade, envoys, faction gifts need Pantalan/Diplomacy at KL3 [VERIFIED SYS §2, §24]. Generation needs an **eligibility filter**, which is not documented [OPEN].
- The UI text "Time changed — missions refreshed safely" is **inaccurate under Option B**; replacement wording is proposed (§6).
- Recommended minimal rules (all [NEW]/[ASSUME], §8): per-index state, unclaimed earned rewards auto-granted at reset, incomplete progress discarded, set generated and persisted at the index increment.

## 2. Existing documented rules
| Rule | Source | Status |
|---|---|---|
| "Reset 04:00 device-local time. 5 dailies drawn from the pool; each = 20 activity points. Chest thresholds at 20/40/60/80/100." | SYS §24 | [DOC]; reset basis replaced by Decision 15 proposal |
| Pool of 12 missions with targets (Collect 500 Palay, Upgrade building, Train 50 troops, Win 2 battles, Send expedition, Trade, Resolve Hatol, Send envoy, Use Aral, Craft/enhance gear, Gift faction, Summon) | SYS §24 | [DOC] |
| Chest rewards: 20 → 200 Ginto + Aral M; 40 → Husay ×2 + 100 Palay; 60 → 1 Panawagan Token; 80 → 40 Dangal + Aral L; 100 → 1 Panawagan Token + 20 Perlas | SYS §24 | [DOC] |
| Daily mission = 30 Ruler XP | SYS §1 table; SYS §31 `missions.json` example `{"points":20,"reward":{"ruler_xp":30}}` (illustrative schema) | [DOC] |
| Unlock KL2 (Daily Missions) | SYS §2 unlock table | [DOC] |
| UI: activity-points bar with 5 chest markers, 5 mission cards; buttons Go · Claim · Claim chest · Claim all; "All claimed → Come back after reset + countdown"; "Time changed — missions refreshed safely" | UI §19 | [DOC] |
| Save has empty `"missions": {}` | SYS §31 | [DOC] (illustrative, not implemented) |
| Weekly/login/events | SYS §24, §25 | Separate, out of scope |
| Daily index, anchor, ≤1 reset per launch, rollback handling | SYS §27; D2 §9.2 | [APPROVED] for Sweep; extension to missions = Decision 15 proposal |
| Tokens source "Missions, campaign, events"; cap 999 | SYS §4 (resource table) | [DOC] |
Not documented anywhere: progress/claim persistence across reset, expiry of unclaimed rewards, mission selection method, eligibility filtering, whether points are granted on completion or on Claim, tokens cap overflow behaviour for chests [OPEN].

## 3. Mission progress behaviour
| Question | Evidence | Status |
|---|---|---|
| Incomplete missions discarded at reset? | None | [OPEN]; **[ASSUME]** discarded (daily goals) |
| Completed but unclaimed progress persists? | None; UI has explicit Claim buttons so a completed-unclaimed state exists [VERIFIED UI §19] | [OPEN] |
| Rewards lost / retained / auto-claimed? | None | [OPEN] |
| Old progress applies to new set? | None; schema example has per-mission trigger counts | [OPEN]; **[ASSUME]** no |
Options for completed-unclaimed at reset: (a) **expire** — risks silent loss of tokens and encourages claiming at the boundary; (b) **auto-grant** at reset — no loss, no double claim, no new UI; (c) **carry over** — creates stacking across days (a multi-day return could claim many chests) and extra save state. **[NEW, recommended]** (b): any mission already completed and any chest already earned are granted automatically when the index increments; incomplete mission progress is discarded. Needs approval; no existing rule supports either side.

## 4. Activity-point and chest behaviour
- Points: each mission 20, five missions → max 100 [VERIFIED]; the chest thresholds 20/40/60/80/100 therefore correspond exactly to 1–5 completed missions [VERIFIED arithmetic].
- Eligibility = **activity points reached** (cumulative within one index); tied to mission completion only through points [inferred from SYS §24]. Whether points count at completion or at Claim is [OPEN].
- Reset: points and chest claim flags reset with the index [ASSUME — consistent with "daily" and "come back after reset" in UI §19; no explicit statement].
- Claimed chests cannot be reclaimed within an index; after reset a new set can be earned again — the reward is **per daily index**, not once [ASSUME consistent with "Daily"].
- Tokens: **1 token at 60 points + 1 at 100 points = 2 tokens/day maximum** from the chest [VERIFIED SYS §24]. The tutorial lists "Daily missions + Summon free tokens (3)" (UI §22) — start-of-game 3 tokens (SYS §4) are separate.
- Also per completed mission: 30 Ruler XP (SYS §1) — whether it pays at completion or claim is [OPEN].

## 5. Mission generation options
No generation algorithm is documented [VERIFIED]; the only seeded PRNG documented is for battles (SYS §16, §31 "mulberry32-style"). Not assumed to exist for missions.
| Option | Behaviour | Save / complexity | Edge-case risk |
|---|---|---|---|
| A Generate at each index increment | Set made when the app first sees the new index (launch/resume/tick); stable all day | New fields: `missions.dayIndex`, the five mission ids with progress/claim flags (the SYS §31 `missions` object is empty today) | Few; same moment of detection on any device |
| B Generate on first open of the Missions screen | Set made when player opens screen | Same fields plus "generated?" state | Player could reload/reopen to get a different set unless persisted; progress made before opening (e.g. battles won) has no mission to count towards [inferred] |
| C Pre-generate next index | Store set for index+1 in advance | Extra fields; stale data if clock edited | More state, more clock edge cases |
**Recommended: A, persisting the generated set** (no seed required, so no reroll by reload). Eligibility filter [NEW/OPEN]: draw only from missions the player can currently perform; evidence: Daily Missions unlock KL2 (SYS §2) but "Send expedition", "Trade", "Send an envoy", "Gift a faction" need Pantalan/Diplomacy at KL3 (SYS §2, §22), so an unfiltered draw could give impossible missions to a KL2 player. Randomness, no-duplicate and difficulty balance rules remain [OPEN].

## 6. Time-change UI review
UI §19 "offline-day clock change shows 'Time changed — missions refreshed safely'" (UI §19 Loading/Error) [VERIFIED]. Under Option B missions are **not refreshed by a time change**; they reset only when the fixed daily index advances, so the message is **inaccurate** and could be read as "a clock change gives a refresh" [inferred].
**Proposed replacement (text only, [NEW], not applied):**
- On an index advance: "New day — missions reset at 04:00 game time."
- On detected clock change without index advance: "Device time changed. Missions reset at 04:00 game time, not by device time zone."
No mention of the accepted forward-clock limitation in player text (documented in design docs; D2). No new screen.

## 7. Abuse and edge cases
| Case | Result under recommended rules | Note |
|---|---|---|
| Timezone change before/after boundary | No effect (fixed index) [Decision 15 proposal] | — |
| Advance clock and relaunch | ≤ 1 reset per launch — accepted D2 limitation, extended by proposal; one extra mission set per launch | Not claimed protected; tokens ≤ 2 per extra set |
| Away several days | Only the **current** set; missed days are not accumulated | [NEW/ASSUME]; differs from Sweep bank (`min(20, bank+10×days)`) intentionally |
| Multiple devices / restored save | Not detected; same accepted limits (SYS §27) | Not protected |
| Close game just before/after reset | Index detected at next launch; auto-grant gives earned rewards before new set | Avoids loss from timing |
| Claim chest right before reset | Already claimed; resets next index; no double-claim within the same index | — |
| Completed mission just before reset, not claimed | Auto-granted at reset (recommended) | If expiry chosen instead, this is the main player-loss case |
| Backward clock | `max(wall, lastSeenUtc)`; no grant or loss | Consistent with D14 §13 |
| Tokens at cap 999 | Chest-token overflow rule undocumented | [OPEN] (SYS §4 cap) |

## 8. Recommended MVP rules
| # | Rule | Status |
|---|---|---|
| 1 | Missions reset at the daily index (Decision 15 Option B) | [NEW, depends on D15 approval] |
| 2 | Incomplete mission progress is discarded at reset | [ASSUME] |
| 3 | Completed unclaimed mission rewards and earned unclaimed chests are auto-granted at reset | [NEW] |
| 4 | Activity points and chest claim state reset every index; each chest claimable once per index | [ASSUME, consistent with docs] |
| 5 | Five missions chosen when the new index is first detected, from eligible missions, then persisted for that index | [NEW]; selection randomness/eligibility details [OPEN] |
| 6 | After several days away only the current set exists; no accumulation | [NEW/ASSUME] |
| 7 | Replace the time-change message (§6) | [NEW], text only |
Compatibility: no change to mission targets, point values, chest rewards, weekly/login/events, Sweep (D2), or offline accounting (D12–D14). Conflicts: UI §19/§24 wording and SYS §24 "device-local" would need alignment; **no material technical contradiction with Decision 15 Option B found**.

## 9. Explicit approval questions
1. Approve incomplete progress being discarded at reset?
2. Approve auto-grant of earned-but-unclaimed mission rewards and chests (vs expiry)?
3. Approve points/chests resetting per index, each claimable once per index?
4. Approve generating and persisting the five missions at the first detection of a new index (Option A)?
5. Define mission eligibility filtering (KL/building requirements) and whether duplicates/same-category are allowed.
6. Confirm 30 Ruler XP and the 20 points are awarded on completion (vs Claim).
7. Approve the replacement UI text.
8. What happens when a chest token would exceed the 999 cap?

## 10. Proposed decision wording — PROPOSED — NOT APPROVED
> **PROPOSED — NOT APPROVED.** At each daily index increment (Decision 15), daily mission state resets: incomplete mission progress is discarded; any completed mission rewards and earned chests not yet claimed are granted automatically; activity points and chest claim flags reset. The five missions for a new index are chosen from currently eligible missions when the index is first detected and then persisted for that index. A player returning after several days receives only the current index's set. The time-change message is replaced by "Device time changed. Missions reset at 04:00 game time, not by device time zone." Mission targets, point values, chest rewards, weeklies, the login calendar, events, Sweep and offline accounting are unchanged. The clock-forward limitation accepted in Decision 2 applies to missions.

## 11. Files and sections inspected
`docs/DECISION_15_DAILY_MISSION_RESET.md` (full, authored this session); `docs/MVP_BLOCKER_RESOLUTION_INVESTIGATION.md` (§4 Blocker B, via prior authoring); `docs/SYSTEMS_SPECIFICATION.md` §1 (XP table), §2 (unlock table), §4 (resources table), §24 (full), §27 (Sweep clock bullet), §31 (`missions.json`, save excerpt); `docs/UI_UX_BLUEPRINT.md` §19, §22 (tutorial step 11), §23, §24 (grep); `docs/DECISION_2_SWEEP_VALIDATION.md` (§9.2 only, via prior reading); `docs/GAME_BIBLE.md` not needed (token/reward definitions are in SYS).
