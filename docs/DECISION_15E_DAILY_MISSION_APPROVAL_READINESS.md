# Decision 15E — Daily Mission System Approval-Readiness Pass

Status: **PROPOSAL FOR APPROVAL — NOTHING IS APPROVED OR IMPLEMENTED.** Decisions 15–15D are unmodified. No code, save schema or configuration exists; "fields" below are proposals. Arithmetic is limited to one illustrative example the task required. Labels: **V** verified in a cited document · **P** proposed rule · **L** accepted/unresolved limitation · **Q** question needing the user.

## 1. Executive verdict: **CONDITIONALLY READY**
The design is internally consistent and every rule is traceable to a document or marked as a proposal. It is ready to approve once the user decides the **five items in §10**. One defect in the earlier consolidation was found and fixed here: a KL2 player may not yet have built Pandayan or Bulwagan, so craft and Hatol missions need a *built-building* condition (§4). Five distinct missions remain drawable at every KL.

## 2. Findings for the six areas
### 2.1 Daily reset clock — can reuse Decision 2 unchanged
V: SYS §27 Sweep-allowance clock and D2 §9.2/§9.1: `dayIndex = ⌊(trustedUtc − anchorOffset − 04:00)/24h⌋`; `anchorOffset` = UTC offset captured at game start, fixed; monotonic clock within a session; `now = max(wallClock, lastSeenUtc)` (rollback grants/removes nothing); unverified forward jumps credit ≤ 1 reset per launch; D2 states the time endpoint is outside MVP scope. D14 §13G (negative elapsed → zero credit, `lastSavedUtc` never lowered) is compatible.
P: missions read the **same** index; they add no clock, no field for time, no second reset. Timezone changes do not change the index (the anchor is a stored offset, not the device zone). Forward-jump, rollback, monotonic and one-reset-per-launch rules are inherited verbatim; the forward-clock limitation applies to missions (one extra set per launch at worst).
DST: the anchor is a fixed offset in minutes [V SYS §27 save excerpt `anchorOffsetMin`], so a region that changes DST after game start will see the reset occur one hour away from its local 04:00 [inference]; no time-zone database is introduced. Player text therefore must not say "04:00 local time".
Recommended wording [P]: **"Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."** No claim about clock edits. (Replaces UI §19 "Time changed — missions refreshed safely", which is inaccurate under this design.)

### 2.2 "Collect 500 Palay" — gross production counter
V: SYS §7 / D14 §13: production is credited to the Palay balance each 5-minute step, production before consumption; SYS §4: overflow at storage cap is lost; D12: offline production credited only for `min(elapsed, offlineCap)`. UI §2 still shows ready bubbles and **Collect all** [V] — conflicts with continuous credit (checklist item 5).
P: count Palayan production **credited** in a settlement step (online and offline-credited at return); gross, before consumption; each credited step counted once (the settlement step is the unit; `settleRemainderMs` prevents double or lost minutes, D14 §13F); excluded: Palay from trade, rewards, refunds, mission/chest rewards; excluded: production clipped by storage overflow (not credited) and production beyond the credited offline window (D12). Consumption never subtracts.
Example [from SYS §7 KL5 case]: production 174.5 Palay/h, consumption 153.4/h. Over one hour gross counted = **174.5**; net balance change = 174.5 − 153.4 = **+21.1**. If the balance is 0 and the kingdom is starving (consumption exceeds production), the balance gains 0 while the mission still counts the credited production.
Offline credit processed after a reset belongs to the **new** index (old set is settled first, §6).

### 2.3 Mission eligibility
V: Daily Missions unlock KL2; Hatol KL2; Minahan, Pandayan, Bulwagan KL2; Pantalan and Diplomacy KL3 (SYS §2). Diplomacy: UI §15 Empty: "Unlock at Kingdom Level 3" — **no building prerequisite documented** [V]. Trade/expedition: Pantalan building (SYS §2, §5 table; §21, §22). Expedition: ship can be built from the expedition screen — "No ship: Build a Balangay (30 min)" (UI §17), Balangay requires Pantalan L1 (SYS §22) [V]; so the mission is completable after acquiring the ship; a captain hero is needed (any owned hero [assumed; SYS §22 NavScore uses the captain]). Craft: "Craft at Pandayan" (SYS §12); UI §9 → Pandayan (craft) [V]. Hatol: unlocked at KL2 (SYS §2), resolved in the Royal Council; UI §14 reaches it "from Council hub or Bulwagan"; whether the **Bulwagan must be built** for Hatol is **not stated** [L; checklist item 2]. Train: Sanayan is built first in the tutorial (SYS §5) [V].
Impossible-by-missing-permanent-prerequisite candidates if selected by KL alone: Craft (Pandayan not built), Hatol (if Bulwagan required), Trade/Expedition (Pantalan not built). They are excluded by the proposed built-building condition in §4.
Temporary shortages (Palay, Ginto, Dangal, tokens, Aral, wounded, busy builder, cooldowns) never exclude a mission; no weights, rerolls or state-aware selection are added. At KL2 with **no** new buildings the eligible set is Collect, Upgrade, Train, Win, Use Aral, Summon = 6 ≥ 5 [V from the table above], so five distinct missions are always drawable.

### 2.4 Battle mission counting
V: SYS §17/D2 §9.1: any victory on an already-cleared stage is a repeat clear; reward-earning ones draw from the shared allowance (10/day, bank max 20); with 0 allowance replays are allowed but give no rewards; Sweep is disabled at 0 allowance (UI §12 repeat-clear banner); Sweep needs ★★★ stages and runs the normal simulator (SYS §17); defeats grant nothing.
P: "Win battles 2" counts each **Victory result** from a campaign battle — first clear, manual replay (with or without allowance), or an executed Sweep attempt — once per result; a Sweep batch adds one per victory in the batch; defeats add 0; Sweep unavailable at 0 allowance contributes nothing. Counting is independent of rewards: it neither consumes nor grants allowance and never alters first-clear, 40%/25% repeat or Ruler-XP-10 rules.
Wording: **"Win 2 battles — any campaign victory counts, including replays and Sweep wins."**

### 2.5 Faction gift objective
V: gift costs Ginto (50 per point), ≤ +5 Ugnayan/day/faction, daily cap +15 Ugnayan/faction (SYS §19); UI §15 error "Daily limit reached (+15)" [V]. How a gift near the cap is handled (rejected, clipped, or accepted with partial gain) is **not documented** [checklist item 4].
P: count one gift only when the gift is **committed and Ginto is actually spent**; rejected, blocked or failed gifts count 0; if the game blocks a gift at the cap no commit occurs and no progress is made. No refund or cap behaviour is invented.

### 2.6 Reset settlement and save integrity — see §6.

### 2.7 Training cancellation
Mission progress may count when a training batch is **accepted** (+ troops in the batch). Cancellation, refund and any reversal are **governed by a separate unresolved system rule**; this proposal neither defines nor investigates them. Progress is not revoked by cancellation [P].

## 3. Proposed rules for the 12 mission types
Progress is the actual completed quantity, capped at the target; surplus does not carry. "Built" = building level ≥ 1.
| # | Mission (target) | Trigger [P] | Increment | Class |
|---|---|---|---|---|
| 1 | Collect production (500 Palay) | Palayan production credited by a settlement step | gross Palay credited | unit |
| 2 | Upgrade a building (1) | Upgrade accepted into the builder queue | +1 per accepted upgrade | action |
| 3 | Train troops (50) | Training batch accepted | + troops in batch | unit |
| 4 | Win battles (2) | Campaign Victory result (§2.4) | +1 per victory | unit |
| 5 | Send expedition (1) | Expedition dispatched | +1 | action |
| 6 | Trade (1) | Trade executed | +1 | action |
| 7 | Resolve Hatol (1) | Hatol option confirmed and applied | +1 | action |
| 8 | Send an envoy (1) | Envoy dispatched | +1 | action |
| 9 | Use Aral on a hero (1) | Aral consumed, XP applied | +1 per use action (several Aral in one action = one) | action |
| 10 | Craft or enhance gear (1) | Craft completed or Enhance +1 applied | +1 | action |
| 11 | Gift a faction (1) | Gift committed, Ginto spent | +1 | action |
| 12 | Summon (1) | Summon performed | +1 per pull completed (×10 = 10 pulls, one action) | unit/pulls |
Never triggers: claiming, unlocking, owning, timer completion offline, spending without the action.

## 4. Eligibility and five-mission selection [P]
- Draw five **distinct** types at random from eligible types when a new index is first detected; persist the set; no weights, rerolls or dynamic filtering.
- Eligible = permanent condition met: Collect, Upgrade, Win, Use Aral, Summon always; Train needs Sanayan built; Craft needs Pandayan built; Hatol needs Bulwagan built (conservative; checklist item 2); Trade and Expedition need Pantalan built; Envoy and Gift need KL ≥ 3 (no building).
- Floor: 6 eligible types at KL2 even before building anything new; up to 12 later.
- Accepted: a mission may be temporarily unfinishable (no Aral, no tokens, no petition yet, no ship/Dangal); selection does not react.

## 5. Claim, points, Ruler XP, chest and reset lifecycle [P]
Complete → claimable. **Claim** grants 20 activity points and 30 Ruler XP in one transaction (values V: SYS §24, §1, §31). Chests at 20/40/60/80/100 *claimed* points (V SYS §24), each claimable once per index; "Claim all" = missions then chests. Chest rewards unchanged (V SYS §24). Reset: unclaimed completed missions and earned chests are settled once; incomplete progress discarded; points and chest flags reset; missed days do not accumulate. Weeklies, login calendar and events unchanged.

## 6. Reset settlement sequence and crash safety
**What existing documentation supports [V]:** single JSON save document, autosave on every committed transaction and on pause/close, 3 rolling backups, SHA-256 integrity hash, `schemaVersion` migrations (SYS §27); all resource changes through one `spend/earn(ledger)` with atomic validation (SYS §27 Transactions, §29 item 3); D14 §13F requires persistence of settlement results atomically with `settleRemainderMs`. **Not documented [L]:** the physical atomic-write mechanism (write-temp-then-rename or database transaction) and any settlement/claim identifiers. `missions` is an empty placeholder (SYS §31); nothing here exists in code.
**Proposed save contract [P]:** the whole reset is computed on an in-memory copy of the state and committed as **one state transition**: either the previous on-disk save or the complete new save is visible, never a mix. Reward calls and the save are not separate steps — no grant is externally visible until the single write commits. The transition contains: resource ledger entries, Ruler XP, the new `missions.dayIndex`, the settled-index marker, mission/chest claimed flags, the new set with progress 0, the carried remainder where relevant. Required guarantee on implementation: temp-file + atomic rename or equivalent DB transaction, then backup rotation; if the platform cannot give that guarantee the contract is not met [L].
Sequence:
1. Compare current index with `missions.dayIndex`; stop if equal (idempotent).
2. Work on a copy of the state.
3. For the old set: claim each `completed && !claimed` mission (points, Ruler XP, flag).
4. Claim each chest whose threshold ≤ points and `!chestClaimed` (rewards, flag; tokens capped, §7).
5. Discard incomplete progress.
6. Set `missions.dayIndex = current` (missed days skipped) and record the settled old index.
7. Generate and store the new eligible set at progress 0.
8. Commit the copy atomically (as in the save contract above), then rotate backups.
Crash before commit: disk holds the old state; next start repeats the same steps, same result. Crash after commit: disk holds the new state; step 1 stops. Repeated processing: no-op. Old set granted twice: impossible because it no longer exists after commit and flags/index are in the same transition. **Backup restoration or save copy** returns the old state (including old resources) and settles once against it; replaying already-used rewards by restoring is an accepted limitation, not prevented (SYS §27).

## 7. Panawagan Token cap [P]
V: cap 999 (SYS §4); chests give 1 token at 60 and 1 at 100 points = 2/day (SYS §24); other sources: weeklies (SYS §24), campaign first clear 1 and bosses 10 (SYS §17), events (SYS §25), Open Sea expedition 40% (SYS §22), login day 7 (SYS §24). Automatic settlement could exceed the cap only at a balance ≥ 998.
P: credit `min(amount, 999 − balance)`, discard the rest, show the credited amount; no conversion. Applies to Panawagan Tokens only; Dangal and other capped items need a separate decision.

## 8. Proposed player-facing wording [P — text only]
- Reset: **"Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."**
- Mission #4: **"Win 2 battles — any campaign victory counts, including replays and Sweep wins."**
- Mission #1: **"Collect 500 Palay — counts Palay your Palayan produces."**
- Token toast on overflow: **"Token limit reached — extra tokens were lost."**
- Clock-change notice: keep UI §24 "Device time changed" style; remove the "missions refreshed" claim.

## 9. Verified facts, proposals and limitations
| Verified facts [V] | Proposed rules [P] | Unresolved / accepted limitations [L] |
|---|---|---|
| Sweep clock rules and anchor (SYS §27, D2 §9.2) | Missions use the same index | Forward-clock extra set per launch; no trusted time (D2, D14) |
| Mission values, chest thresholds/rewards (SYS §24, §1, §31) | Claim grants 20 pts + 30 XP together; chests once per index | Weeklies/login/events not covered |
| KL2/KL3 unlocks; UI §15 diplomacy lock; UI §17 ship build | Built-building eligibility; Pantalan for trade/expedition; KL3 for diplomacy | Bulwagan requirement for Hatol undocumented |
| Sweep disabled at 0 allowance (UI §12) | Victory counts per result; independent of rewards | Easy to meet via Sweep (accepted) |
| Production credited each 5-min step (SYS §7, D14 §13) | Mission 1 = gross credited Palayan production | UI "Collect all" vs continuous credit |
| Atomic ledger and single JSON save (SYS §27) | Single atomic state transition at reset; proposed fields | Physical atomic-write mechanism undocumented; backup/restore replay accepted |
| Token cap 999 (SYS §4) | Discard excess | Dangal overflow separate |
| Gift costs/caps (SYS §19, UI §15) | Gift counts only if committed | Behaviour at the cap undocumented |
| Cancel refund only for construction (SYS §5) | Progress persists after cancel | Training cancellation/refund undocumented |

## 10. Final approval checklist (decisions only the user can make)
1. Extend the Sweep daily index to daily missions and adopt the §8 reset text?
2. Approve the built-building eligibility rule (incl. Bulwagan for Hatol) and no dynamic filtering/rerolls — or confirm Hatol needs only KL2?
3. Approve counting Sweep victories per result for "Win battles 2" (or exclude Sweep)?
4. Define how a gift near the Ugnayan cap behaves, or accept "counts only if committed and Ginto is spent"?
5. Reconcile UI "Collect all" with continuous credit (documentation decision), or accept mission 1 counting credited production under SYS §7?
6. Approve Claim = points + Ruler XP together, auto-settlement at reset, and the atomic single-transition save contract, including discarding Panawagan Tokens above 999?
Not asked (not user decisions): training refund (separate unresolved system), Dangal overflow, weeklies/login/events.
