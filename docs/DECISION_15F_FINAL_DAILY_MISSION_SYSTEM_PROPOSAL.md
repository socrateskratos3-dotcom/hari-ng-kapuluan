# Decision 15F — Final Daily Mission System Proposal

## 1. Status and purpose
**PROPOSAL — AWAITING USER APPROVAL.** Decision 15 and 15A–15E are investigations and remain unmodified; none is approved, finalized or implemented. This document consolidates them using the user's six answers to Decision 15E. No game code, save schema or configuration exists; every field and mechanism named here is a **proposal**, not existing code. Labels: **[A]** approved prior decision · **[D]** documented in the design docs (cited) · **[P]** new proposal · **[L]** accepted limitation · **[U]** unresolved / evidence gap. Decision 2 stays authoritative for the Sweep allowance, daily index and clock limits; Decision 14 for 5-minute settlement and credited offline production.

## 2. Executive summary
Daily missions use Sweep's existing daily index (no second clock). Each new index gets five distinct random missions drawn from missions whose **permanent prerequisites** are met. Missions advance on committed online actions (and on credited Palayan production). **Claim** grants 20 activity points + 30 Ruler XP together; chests at 20/40/60/80/100 claimed points. At reset, unclaimed completed missions and earned chests are granted once, incomplete progress is discarded, and one atomic state transition commits rewards, flags, the new index and the new set. Panawagan Tokens above 999 are discarded, with a visible warning. Training refunds and Dangal overflow stay unresolved.

## 3. Daily clock and reset behaviour
- [A] D2 §9.2 / SYS §27: `dayIndex = ⌊(trustedUtc − anchorOffset − 04:00)/24h⌋` with `anchorOffset` = UTC offset captured at game start, fixed; monotonic clock within a session; `now = max(wallClock, lastSeenUtc)`; unverified forward jump credits ≤ 1 reset per launch; D2 treats the time endpoint as outside MVP scope. D14 §13G: negative elapsed time grants zero credit, `lastSavedUtc` never lowered.
- [P] Missions read the **same index**: no mission clock, no extra reset field, no server-time dependency. All D2 limits and protections apply unchanged, including the accepted residual (advancing the clock and relaunching can yield one extra mission set per launch) [L].
- Timezone changes do not move the index (stored offset). DST: because the anchor is a fixed offset, a region that changes DST after start sees the reset one local hour away from 04:00 [inference; no time-zone database is added].
- UI text [P]: **"Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."** It replaces UI §19 "Time changed — missions refreshed safely".

## 4. Mission eligibility and selection
- [P] Eligible = the mission's **actual system is available and permanent prerequisites are built/unlocked**; not Kingdom Level alone. Temporary shortages (resources, tokens, Aral, troops, busy builder, cooldowns, no ship/Dangal) never exclude a mission.
- [P] Draw **five distinct** missions at random from the eligible pool when a new index is first detected; persist the set. No weights, duplicates, rerolls or state-aware filtering.
- Hatol [D/U]: SYS §2 unlocks "Hatol (petitions)" at KL2 (not tied to a building); UI §1 has a **Council** tab in the main bar and UI §14 says Royal Council is reached "From Council hub **or** Bulwagan". Therefore **KL2 is sufficient; a built Bulwagan is not required** by existing access rules. Evidence gap: no document states explicitly that the Council tab works before Bulwagan is built [U].
- Minimum pool: at the earliest unlock (KL2) eligible = Collect Palay (Palayan pre-built, SYS §5 start state), Upgrade (starting buildings), Win battles (Campaign Ch.1, KL1), Resolve Hatol (KL2), Use Aral (item/hero system), Summon (heroes system), plus Train troops if Sanayan is built (tutorial builds it first, SYS §5) = **6–7 ≥ 5**. Pandayan/Pantalan-dependent missions join once built; Envoy/Gift join at KL3. Five distinct missions are always available.
- A mission may still be temporarily unfinishable (e.g. no Aral, tokens, petition, ship or Dangal); accepted trade-off, no compensation rule is invented [L].

## 5. The 12 missions
Progress counts the actual completed quantity, capped at the target; surplus does not carry. Targets and the mission list are [D] SYS §24.
| # | Mission (target) | Permanent eligibility | Qualifying event [P] | Increment | Class | Cancellation / replay / edge case |
|---|---|---|---|---|---|---|
| 1 | Collect production (500 Palay) | Palayan built | Palayan production credited to the Palay balance through the 5-minute settlement (D14 §13), including offline production when credited | gross Palay credited | unit | Counted once per credit; consumption never subtracts; production lost to storage overflow or beyond the credited window is not credited and not counted; Palay from trade, rewards, refunds or other sources is not counted |
| 2 | Upgrade a building (1) | ≥ 1 eligible building built | Upgrade accepted into the builder queue | +1 per accepted upgrade | action | Cancellation does not reverse progress; refund governed by existing economy rules (SYS §5: construction refunds 80%) |
| 3 | Train troops (50) | Sanayan built | Training batch accepted | + troops in the accepted batch | unit | Cancellation does not reverse progress; training refund undocumented [U] |
| 4 | Win battles (2) | Campaign system available | A campaign battle result of Victory | +1 per victory | unit | First clear 1; manual replay victory 1 (with or without allowance); executed Sweep victory 1, each victory in a batch counts separately; defeat 0; unavailable/unexecuted Sweep 0 |
| 5 | Send expedition (1) | Pantalan built; ship acquirable | Expedition dispatched | +1 | action | Return, success or failure irrelevant; ship can be built from the expedition screen (UI §17, SYS §22) |
| 6 | Trade (1) | Pantalan built | Trade executed | +1 per trade | action | Blocked/hostile faction trade → 0 |
| 7 | Resolve Hatol (1) | Hatol accessible (KL2) | Hatol option confirmed and applied | +1 per petition | action | No petition → no progress |
| 8 | Send an envoy (1) | KL3 Diplomacy unlock | Envoy dispatched | +1 | action | Dispatch only |
| 9 | Use Aral on a hero (1) | Aral system available | Aral consumed and hero XP applied | +1 per use action | action | Several Aral in one action = one action; blocked at hero level cap → 0 |
| 10 | Craft or enhance gear (1) | Pandayan built | Craft completed or Enhance +1 applied | +1 | action | Both are immediate (SYS §12) |
| 11 | Gift a faction (1) | KL3 Diplomacy unlock | Gift committed and Ginto spent | +1 per gift | action | Rejected/blocked gift 0; no Ginto spent 0; if the game accepts and spends Ginto at the Ugnayan gain cap it counts; no gift/cap behaviour is invented |
| 12 | Summon (1) | Summoning available | Summon performed | +1 per pull completed | unit | ×10 = 10 pulls |
Never triggers: claiming, unlocking, owning, offline timer completion.
**Battle rule check [D]:** Sweep is disabled at 0 allowance (UI §12); D2 allowance (10/day, bank 20), 40% resources, 25% hero XP and first-clear rewards are granted by the repeat-clear rules and are unaffected; counting neither consumes nor grants allowance.
**Palay vs "Collect all" [D/U]:** SYS §7 credits production every 5-minute step; UI §2 has ready bubbles and a Kingdom FAB "Collect all". Rule [P]: mission progress is recorded **automatically at the moment production is credited** and each credit counts once; neither Claim nor "Collect all" adds or removes Palay progress, and "Collect all" must not duplicate production credit. Which model the UI represents is unresolved [U].

## 6. Completion, Claim, activity points, Ruler XP
[P] Completing a mission makes it **claimable**. **Manual Claim** grants **20 activity points and 30 Ruler XP in one transaction** (values [D] SYS §24, §1, §31) and marks the mission claimed. Points count only when claimed. "Claim all" claims missions first, then chests.

## 7. Activity chests
[D] SYS §24 thresholds 20/40/60/80/100 points and rewards: 200 Ginto + Aral M; Husay ×2 + 100 Palay; 1 Panawagan Token; 40 Dangal + Aral L; 1 Token + 20 Perlas. [P] Cumulative within one index; each chest claimable once per index; flags reset with the index. Weeklies, login calendar and events are out of scope.

## 8. Reset lifecycle and automatic settlement
[P] When the current index exceeds `missions.dayIndex` (launch, resume or tick):
1. Detect old index; stop if equal (idempotent).
2. Work on an in-memory copy.
3. Grant each `completed && !claimed` mission (points + Ruler XP).
4. Grant each earned `!claimed` chest, in threshold order.
5. Discard incomplete progress.
6. Set `missions.dayIndex` to the current index, record the settled old index; missed days are skipped (no accumulation).
7. Generate and store the new eligible set at progress 0.
8. Commit the whole result as one atomic transition (§9).
Offline production credited after the reset belongs to the new index.

## 9. Atomic save contract, crash recovery, limitations
- **Documented support [D]:** one JSON save document, autosave on each committed transaction and on pause, 3 rolling backups, SHA-256 hash, `schemaVersion` migrations (SYS §27); all resource changes via one `spend/earn(ledger)` with atomic validation (SYS §27, §29 item 3); D14 §13F persists results atomically with `settleRemainderMs`.
- **Proposed technical contract [P]:** reward ledger entries, Ruler XP, claim/settlement flags, settled-index marker, new `missions.dayIndex` and the new set are committed in **one** state transition; no reward is visible or persisted separately from the transition. The physical mechanism (temp-file + atomic rename, or a database transaction) is **not documented and does not yet exist**; it remains a required implementation property [U].
- `missions` is an empty placeholder (SYS §31); proposed fields: `dayIndex`, five entries `{id, progress, completed, claimed}`, `points`, `chestClaimed[5]`, settled-index marker, per-action event ids (battle result, upgrade, batch, dispatch, trade, gift, petition, summon, production credit step).
- Crash before commit: old state on disk; the same steps rerun with the same result. Crash after commit: new state; step 1 stops. Repeated processing: no-op. The old set cannot be granted twice because it is replaced in the same transition.
- [L] Backup restoration, save copies and multi-device divergence can replay rewards (SYS §27); forward-clock residual (D2); no exploit-proof claim.

## 10. Panawagan Token cap
[D] Cap 999 (SYS §4); chests give 1 token at 60 and 1 at 100 points = 2/day (SYS §24); other sources: weeklies (SYS §24), campaign first clear 1 and bosses 10 (SYS §17), events (SYS §25), Open Sea expedition 40% (SYS §22), login day 7 (SYS §24). [P] Credit `min(amount, 999 − balance)` and **discard the excess**; no conversion rate exists or is invented. Automatic settlement can exceed the cap only at a balance ≥ 998. Applies to Panawagan Tokens only; **Dangal overflow is separate** [U].

## 11. Player-facing wording [P — text only]
- Reset: **"Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."**
- Palay mission: **"Palay mission progress is recorded automatically when Palayan production is credited. Claiming mission rewards does not affect production progress."**
- Battle mission: **"Win 2 battles — any campaign victory counts, including replays and Sweep wins."**
- Token overflow before claim (claim sheet/Claim button note when balance + reward > 999): **"Token limit is 999 — only N of M tokens will be added."**
- Token overflow at settlement (Welcome-back sheet / existing notification): **"Token limit reached — N tokens were lost."** (Uses existing sheet/toast structures, UI §23, §25; no new screen.)

## 12. Unresolved issues
1. **Training cancellation/refund** — undocumented; separate rule; mission progress simply counts batch acceptance.
2. **Dangal overflow** — separate decision.
3. Evidence gaps: whether the Council tab is usable before Bulwagan is built; UI "Collect all"/ready bubbles vs SYS §7 continuous credit; behaviour of a gift exactly at the Ugnayan cap (SYS §19, UI §15 "Daily limit reached (+15)"); physical atomic-write mechanism; whether any hero is a valid expedition captain; weeklies/login/events reset rules.

## 13. Final user approval checklist
1. Approve missions sharing Sweep's daily index and the §11 reset text?
2. Approve permanent-prerequisite eligibility, KL2 for Hatol, distinct random draw, no rerolls/dynamic filtering?
3. Approve battle counting (every victory result incl. executed Sweep, per result)?
4. Approve gift counting (committed + Ginto spent, including at the Ugnayan cap if the game accepts it)?
5. Approve Palay progress as automatic credit-time counting, independent of Claim/"Collect all"?
6. Approve Claim = 20 points + 30 Ruler XP, automatic reset settlement, the single-atomic-transition contract, and discarding tokens above 999 with the §11 warnings?
(Decision 15 as a whole stays unapproved until the user answers.)

## 14. Source/decision traceability
| Rule | Support |
|---|---|
| Shared daily index, anchor, rollback, ≤ 1 reset/launch | D2 §9.2, SYS §27 [A]; D15 (proposal); D15E §2.1 |
| Reset wording | D15E §2.1, §8 |
| Eligibility by system/permanent prerequisite; distinct random; no rerolls | D15B §4; D15C §5; D15D §5; D15E §2.3, §4; user answer 2 |
| Hatol KL2 access | SYS §2, UI §1, UI §14 (this document §4) |
| Mission triggers and increments | D15C §3–§4; D15D §4; D15E §3; user answers 3–5 |
| Battle counting vs D2 | SYS §17, D2 §9.1, UI §12; D15E §2.4 |
| Gift counting | SYS §19, UI §15; D15E §2.5 |
| Palay gross credit | SYS §7, D14 §13, D12; D15D §5E; D15E §2.2 |
| Claim values and chests | SYS §24, §1, §31; D15B §5; D15E §5 |
| Settlement and atomic transition | SYS §27, §29, D14 §13F; D15B §6; D15D §7; D15E §6 |
| Token cap/overflow | SYS §4, §24; D15B §7; D15D §8; D15E §7 |
| Unresolved topics | D15C §9; D15E §2.7, §10 |
