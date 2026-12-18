# Decision 15D — Daily Mission System Consolidated Final Review

Status: **CONSOLIDATED PROPOSAL — NOT APPROVED. Nothing is finalized or implemented.** Supersedes nothing: Decisions 15, 15A, 15B, 15C remain unmodified investigations. No code or configuration exists; evidence is design text. No calculations or simulations. Labels used in the matrix (§12): **A**=already approved, **D**=existing documented behaviour, **C**=proposed clarification, **N**=new rule requiring approval, **L**=accepted MVP limitation, **Q**=deferred question.

## 1. Executive summary
The four investigations are **consistent in architecture**; four refinements were needed (§13): eligibility basis (15B vs 15C), meaning of "Collect production", Sweep batch counting, and unit-vs-action progress. One **documentation conflict** remains outside the proposal: UI shows production "ready bubbles"/**Collect all** (UI §2) while SYS §7 / D14 §13 credit production straight into the Palay balance every 5-minute step. All 12 mission types are covered with exact triggers (§4). **Eleven grouped approval questions** (§13) are required before alignment.

## 2. Source documents inspected
`docs/DECISION_15_DAILY_MISSION_RESET.md`, `15A`, `15B`, `15C` (read in full this session); `docs/SYSTEMS_SPECIFICATION.md` §1, §2, §4, §5, §6 (production table), §7 (settlement block), §12, §14, §17, §19–§22, §24, §27 (Time, Transactions, Sweep clock bullet), §31; `docs/UI_UX_BLUEPRINT.md` §2, §9, §12 (repeat-clear banner, line 225), §15, §16, §17, §19, §22, §23; `docs/DECISION_2_SWEEP_VALIDATION.md` §9.1–9.2; `docs/DECISION_14_STARVATION_POPULATION_SETTLEMENT.md` §13 (F, G). `GAME_BIBLE.md` not needed.

## 3. Consolidated daily mission lifecycle (all PROPOSED)
1. **Day boundary** = Sweep's daily index: 04:00 in the UTC offset captured at game start, fixed (SYS §27 [A for Sweep]; extension to missions = N).
2. **Selection**: when a new index is first detected, 5 distinct missions are drawn at random from eligible types and **persisted** (N).
3. **Progress**: each qualifying online action advances progress once (§4) (N).
4. **Completion** makes the mission claimable (C).
5. **Claim** (manual) grants **20 activity points + 30 Ruler XP** in one transaction (SYS §24, §1, §31 values [D]; claim timing = N).
6. **Chests** at 20/40/60/80/100 *claimed* points; each claimable once per index (SYS §24 thresholds [D]; once-per-index = C/N).
7. **Reset**: old set is settled automatically (§7), then a new set is generated; incomplete progress is discarded; no accumulation of missed days (N).

## 4. All 12 mission types and exact triggers
Targets from SYS §24. "Increment" = progress added per qualifying event; progress is **capped at the target**, surplus does not carry to another mission or day [N].
| # | Mission (target) | Qualifying event | Increment | Unit or action? |
|---|---|---|---|---|
| 1 | Collect production (500 Palay) | Production credited to the Palay balance by settlement (§5E) | Palay credited | units |
| 2 | Upgrade a building (1) | Upgrade accepted into the builder queue | +1 per accepted upgrade; cancellation does not revoke | action |
| 3 | Train troops (50) | Training batch accepted | + troops in the accepted batch (actual quantity) | units |
| 4 | Win battles (2) | Campaign battle result = Victory (first clear, manual replay, Sweep) | +1 per victory; defeat 0; a Sweep batch adds the number of its victories | units (victories) |
| 5 | Send expedition (1) | Expedition dispatched ("Set Sail", UI §17) | +1 per dispatch; failure/return irrelevant | action |
| 6 | Trade (1) | Trade executed (Trade button, UI §16) | +1 per executed trade | action |
| 7 | Resolve Hatol (1) | Hatol option chosen and applied (SYS §20) | +1 per petition | action |
| 8 | Send an envoy (1) | Envoy dispatched (SYS §19 table) | +1 per dispatch | action |
| 9 | Use Aral on a hero (1) | Aral consumed and hero XP applied (SYS §10) | +1 per use action; several Aral in one action = one action | action |
| 10 | Craft or enhance gear (1) | Craft completed or Enhance +1 applied (SYS §12, immediate) | +1 per craft/enhance | action |
| 11 | Gift a faction (1) | Gift accepted and Ginto spent (§5G) | +1 per gift | action |
| 12 | Summon (1) | A summon performed; ×10 = one action, 10 pulls | +1 per pull performed (completed quantity), capped at target | pulls |
Never triggers: claiming a reward, unlocking a system, owning an item/hero, timers completing offline [15C §4E]. Verified against documents: cancellation refunds exist only for construction (80%, SYS §5) and are not changed; training cancel refund is **undocumented** [Q — not invented]; Sweep is disabled at 0 allowance (UI §12 line 225) [D].

## 5. Mission eligibility and selection
**A. Upgrades/training.** Acceptance-time counting does not conflict with documents: SYS §5/§14 define no mission event; SYS §1 awards Ruler XP at *completion* of buildings, which is a different system. No refund value is invented or altered. [C]
**B. Battles.** Counting victories does not touch D2: the allowance (10/day, bank 20), 40% resources, 25% hero XP and first-clear rewards are granted by the repeat-clear rules, independent of the mission event (D2 §9.1; SYS §17 [A]). Sweep stays disabled at 0 (UI §12) [D]; a Sweep batch is ≤ the remaining allowance [D2 §9.1]. Consequence [INFER]: "Win battles 2" is trivially met by 2 Sweeps for any player with a 3★ stage — accepted as a convenience; alternative (exclude Sweep) listed in §13.
**C. KL3 systems (verified).**
| System | Permanent condition | Evidence |
|---|---|---|
| Diplomacy (envoy, gift) | Kingdom Level ≥ 3 — **no building required**; locked panel "Unlock at Kingdom Level 3" | SYS §2; UI §15 Empty [VERIFIED] |
| Trade | **Pantalan built (≥ L1)**; KL3 is the building's own requirement | SYS §2, §5 building table (Pantalan KL3); SYS §21 |
| Expedition | **Pantalan built (≥ L1)**; a ship is built *from the expedition screen* ("Build a Balangay (30 min)", UI §17 Empty; Balangay Pantalan L1, SYS §22) | VERIFIED |
Recommended smallest eligibility [C/N]: **Pantalan built** for #5 and #6; **KL ≥ 3** for #8 and #11. A ship and a captain hero are treated like temporary state (acquirable in the same screen); no new building or ship rule is invented. If a hostile faction closes trade (SYS §19) another faction is usable [D]. A player who has not yet built Pantalan simply cannot draw #5/#6.
**D. Temporary shortages.** Selection filters only permanent unlocks and built systems (KL, buildings, systems); it does **not** filter resources, wounded troops, busy builder, cooldowns, missing Aral/tokens or absent Hatol petitions, and there are no dynamic rerolls [N]. Trade-off [INFER]: on some days a mission such as Hatol (petition 1 per 8 h, max 3 stored, SYS §20), Use Aral (start 0) or Summon (tokens may be 0) may need preparation or be unfinishable; the chest at 100 points may then be unreachable that day, while chests at 20–80 remain. Acceptable for MVP because the player still gets partial chests and no invented compensation rule is needed. At KL2 the permanent pool has 8 types (Collect, Upgrade, Train, Win, Hatol, Aral, Craft, Summon) ≥ 5, so five distinct missions are always drawable [VERIFIED SYS §2, §24]; from KL3 up to 12.
**E. Palay collection.** Verified: SYS §7 / D14 §13 credit production into the Palay balance every 5-minute step (production before consumption); SYS §4 storage overflow is lost; UI §2 still shows ready bubbles and "Collect all". [D conflict, see §13 Q]. Recommended [C]: mission 1 counts **gross Palayan production actually credited to the Palay balance** by settlement steps (online) and by the credited offline window at the moment settlement runs on return; it does not count trade, rewards, refunds, spending, or production clipped by storage overflow, and does not subtract consumption. Offline production credited after a reset belongs to the **new** index (old set is settled first). Compatible with D12/D14 because it reads settled credits only.
**F. Multi-item actions.** Defined above: units for #1, #3, #4; "actions" for the rest; progress is the actual completed quantity capped at target; a ×10 summon is one action but counts its pulls (completes #12 either way); several Aral in one action, several troops in one batch (count troops), several Sweep wins (count victories), each gift/trade is its own transaction (+1 each).
**G. Faction gifts.** Qualifying event: **gift accepted with Ginto spent** (Gift button committed, UI §15). Attempted-but-rejected (e.g. insufficient Ginto) does not count. Ugnayan increase is not required: gifts at the daily Ugnayan cap (≤ +5/day/faction, +15/day/faction total; SYS §19) still count if the game accepts the gift and spends Ginto [N]; the cap is unchanged. Open: whether the UI can accept a gift that yields 0 Ugnayan [Q].

## 6. Reward and chest lifecycle
- Mission complete → claimable. Claim → +20 points, +30 Ruler XP, mission `claimed` (one transaction) [N for timing; values D].
- Chest earned when claimed points ≥ 20/40/60/80/100; `Claim chest` once per index; chest rewards unchanged (SYS §24): 200 Ginto+Aral M; Husay ×2+100 Palay; 1 token; 40 Dangal+Aral L; 1 token+20 Perlas [D].
- Claim all = claim missions then chests in threshold order [C].
- Ruler XP maximum from missions 5×30 = 150/day [from SYS §1, §24, no new calculation].
- Weekly missions, login calendar and events are separate and unchanged (SYS §24); they also grant tokens but are out of this scope.
- Duplicate safeguard: every mission and chest has a `claimed` flag set in the same transaction as its reward (§7, §10).

## 7. Automatic reset settlement (deterministic, idempotent)
On launch/resume/tick if `currentIndex > missions.dayIndex` [N]:
1. Identify the old index (`missions.dayIndex`).
2. Identify missions with `completed && !claimed`, then chests whose threshold ≤ points and `!chestClaimed`.
3. Compute pending rewards (missions first, because their points can unlock chests).
4. Apply each reward once through the single `spend/earn(ledger)` function (SYS §27 "Transactions", atomic validation; credited token amount subject to cap, §8).
5. Set each item's claimed status in the same transaction.
6. Advance `missions.dayIndex` to the current index (several missed days → only the current index; no accumulation).
7. Generate five missions for the current index and store them with progress 0.
8. Write the complete resulting state in **one atomic save** (single JSON document, autosave on committed transaction, 3 rolling backups, hash; SYS §27 [VERIFIED]).
Supported by the architecture: yes, but `missions` is an empty placeholder in SYS §31 [VERIFIED], so fields are new proposals (§10).
Failure analysis:
| Event | Result |
|---|---|
| Crash before save (steps 1–7 in memory) | Old state on disk; reset replays and produces the same result |
| Crash after save | New state on disk; nothing to replay |
| Repeated reset processing | `dayIndex == current` → no-op; claimed flags prevent re-grants |
| Backup restoration | Old state returns including its resources; settlement reruns once against the restored state. Replaying already-spent rewards by restoring is an accepted limitation, not prevented (SYS §27) |
| Tokens/Ruler XP duplicate | Impossible within one timeline: grant and flag are in one transaction |
The reward ledger/event ids and flags are proposals; no schema is changed.

## 8. Token cap and overflow
- Cap **999** [VERIFIED SYS §4]. Daily chest tokens: 1 at 60 points, 1 at 100 points = 2/day [VERIFIED SYS §24]. Other sources [VERIFIED]: weekly missions 1 each (§24), campaign first clear 1 (bosses 10, §17), events (Pista ng Ani 5, §25), Open Sea expedition 40% 1 (§22), login day 7 (§24).
- Automatic settlement can exceed the cap only if the balance is ≥ 998 [INFER]; practically unreachable early, no calculation run.
- Recommendation [N]: **discard the excess**; the transaction credits `min(amount, 999 − current)`; the gain toast shows the credited amount; no conversion (none documented, none invented). Tokens only — **Dangal overflow and other capped items remain a separate future decision** (Dangal cap `300 + 50×BulwaganL`, SYS §4, no overflow rule). Alternative "hold the excess" rejected: extra pending state.

## 9. Time and travel behaviour
- Boundary uses the fixed `anchorOffset` (UTC offset at game start; SYS §27, D2 §9.2 [A]); changing device timezone does not move it; DST shifts the displayed local hour by one hour only because the offset is fixed (minutes) [INFER].
- Backward clock: `now = max(wall, lastSeenUtc)` [A for Sweep], zero credit [D14 §13G A]; `lastSavedUtc` never lowered [A].
- Unverified forward jumps: ≤ 1 reset per launch (D2 [A]); residual: advancing the clock and relaunching yields one extra mission set per launch (accepted, not prevented).
- UI wording: current "Time changed — missions refreshed safely" (UI §19) is inaccurate under this design [INFER]. Recommended concise text [N]: *"Daily missions reset at 04:00 in your starting time zone. Changing your device time zone doesn't change it."* It makes no exploit-proof promise; if the device clock itself changes, no mission message is shown beyond the normal Sweep/time notice (UI §24 "Clock changed") [C]. The earlier 15A text ("not by device time zone") is acceptable but "game time" is vague; "starting time zone" matches the anchor.
- The reset label may be displayed in the player's current local time as a countdown.

## 10. Save-state and failure recovery (proposed fields, no schema change)
`missions.dayIndex` (integer), `missions.set[5]` = `{id, progress, completed, claimed}`, `missions.points`, `missions.chestClaimed[5]`, plus a unique event id recorded per progress-granting action (battle result id, upgrade/batch/dispatch/trade/gift/petition/summon id) so retries cannot double count. All inside the existing single JSON save with schemaVersion migration (SYS §27); default for old saves: empty `missions` (SYS §31 already has `missions: {}`). Not implemented.

## 11. Accepted MVP limitations
- Forward-clock jump/relaunch gives ≤ 1 extra reset per launch (D2); no trusted time (D14 deferred).
- Backup restore, exported/imported copies and multi-device divergence can replay or duplicate rewards (SYS §27).
- A wrongly advanced clock may delay credit (D14 §13G).
- "Win battles 2" is easily met via Sweep; Hatol/Aral/Summon may be temporarily impossible; the 100-point chest may be unreachable some days.
- Training cancel refund undocumented; cancellation keeps mission progress.
- Token overflow discarded; Dangal overflow undefined.
- Gift beyond the Ugnayan cap may still count.

## 12. Consolidated approval matrix
| # | Rule | Class |
|---|---|---|
| 1 | Daily index: 04:00 in the starting UTC offset, monotonic clock, `max(wall,lastSeen)`, ≤ 1 reset per launch (Sweep) | A (Sweep) |
| 2 | Same boundary for daily missions | N |
| 3 | Five distinct missions chosen at first detection of a new index, persisted | N |
| 4 | Eligibility: permanent unlocks/built systems (KL; Pantalan built for trade/expedition; KL3 for diplomacy) | C/N |
| 5 | No dynamic filtering/rerolls for temporary conditions | N |
| 6 | Triggers per §4 | N (clarification of undefined events) |
| 7 | Upgrade/training count at acceptance; cancellation keeps progress | N |
| 8 | Win battles counts first clear, replay, Sweep; per victory | N |
| 9 | Mission 1 counts credited gross Palayan production | N |
| 10 | Progress = completed quantity capped at target | C |
| 11 | Gift counts when accepted and Ginto spent, even at Ugnayan cap | N |
| 12 | Claim grants 20 points + 30 Ruler XP in one transaction | values D; timing N |
| 13 | Chest thresholds 20/40/60/80/100; once per index | thresholds/rewards D; once N |
| 14 | Auto-settle old set at reset in the 8-step order | N |
| 15 | No accumulation after several missed days | N |
| 16 | Token overflow discarded at 999 | N |
| 17 | Dangal overflow | Q (separate) |
| 18 | Weekly, login calendar, events, other daily limits | Q (separate) |
| 19 | Replacement UI text | N |
| 20 | Forward-clock residual, rollback/restore replay, multi-device | L |
| 21 | Training cancel refund; UI "Collect all" vs credited production wording | Q |

## 13. Remaining questions (grouped for efficient approval)
**Clock/reset:** (1) Approve extending the Sweep daily index to daily missions? (2) Approve the new UI text (§9)?
**Selection/eligibility:** (3) Approve distinct random selection with permanent-unlock/built-system filter (Pantalan built; KL3 for diplomacy) and no dynamic rerolls?
**Objectives:** (4) Acceptance-time counting for upgrades/training, cancellation keeps progress? (5) Does Sweep count for "Win battles 2" (per victory)? (6) Count gifts at the Ugnayan cap? (7) Mission 1 = gross credited production only?
**Rewards/chests:** (8) Claim grants points and Ruler XP together; chests need claimed points?
**Settlement/save:** (9) Approve the 8-step automatic settlement and the proposed fields?
**Tokens:** (10) Discard excess tokens at 999 (Dangal separate)?
**Documentation conflicts:** (11) How should UI "Collect all"/ready bubbles be reconciled with D14's continuous credit (separate alignment/decision)? Also training cancel refund — not invented.
Contradictions found across 15–15C: (a) 15B "KL unlock" eligibility vs 15C "built systems" — resolved in §5C; (b) 15A "points at completion?" vs 15B "at Claim" — resolved §6; (c) 15C "collect action" vs credited-production model — resolved §5E, UI conflict left open; (d) 15A "device time zone" wording vs fixed anchor — reworded §9. No contradiction with finalized decisions found.

## 14. Proposed consolidated final decision text — PROPOSED — NOT APPROVED
> **PROPOSED — NOT APPROVED.** Daily missions use the same daily index as the Daily Sweep Allowance: 04:00 in the UTC offset captured at game start, with the existing monotonic-clock, rollback and one-reset-per-launch rules. When a new index is first detected, five distinct missions are drawn at random from mission types that are permanently available to the player (Kingdom Level, built buildings such as Pantalan for trade and expeditions, Diplomacy at Kingdom Level 3) and saved; temporary shortages never filter or reroll missions. A mission advances once per qualifying online action, by the actual completed quantity capped at its target: upgrade or troop batch accepted, expedition or envoy dispatched, trade executed, gift accepted with Ginto spent, Hatol option applied, Aral consumed, gear crafted or enhanced, summon performed, gross Palayan production credited to the balance, or a campaign victory (first clear, replay or Sweep). Completing a mission makes it claimable; claiming grants 20 activity points and 30 Ruler XP in one transaction; chests at 20/40/60/80/100 claimed points are claimable once per index. When the index advances, unclaimed completed missions and earned chests of the previous set are granted once, in that order, with claimed flags saved in the same atomic write as the new index and new mission set; incomplete progress is discarded and missed days do not accumulate. Panawagan Tokens above the 999 cap are discarded; Dangal and other capped items are not changed by this decision. The time-change message is replaced with: "Daily missions reset at 04:00 in your starting time zone. Changing your device time zone doesn't change it." The clock-forward, restore and multi-device limitations of Decisions 2 and 14 apply. Reward values, Sweep allowance, offline accounting, weeklies, the login calendar and events are unchanged.
