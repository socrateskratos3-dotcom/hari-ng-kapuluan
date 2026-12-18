# Decision 15C — Daily Mission Objective Completion Rules

Status: **INVESTIGATION REPORT — NOT FINALIZED. Nothing is approved.** Decisions 15, 15A, 15B are pending proposals and are not reopened. There is **no code or configuration**; evidence is design text and the illustrative JSON in SYS §31. No calculations or simulations. Labels: **[APPROVED]** · **[DOC]** documented behaviour · **[VERIFIED]** read in a cited section · **[INFER]** · **[ASSUME]** · **[NEW]** new recommendation · **[OPEN]** unresolved.

## 1. Executive summary
- All **12 mission types** are identified (SYS §24 pool table). The pool gives only a target ("Collect 500 Palay", "Win battles 2", "Send expedition 1" …); **no qualifying event, trigger timing or edge-case rule is documented for any of them** [VERIFIED SYS §24, §31 (one example: `trigger:{"event":"battle_won","count":2}`), UI §19].
- The only systemic evidence of event semantics is the Ruler XP table (SYS §1): "Building/upgrade **completed**", "Campaign **repeat win**", "Expedition (**success**)", "Summon" — i.e. the design already distinguishes completion from success.
- Recommended principle [NEW]: a mission advances on a **single, online, player-initiated, committed action** (the action's start/dispatch/commit), once per action, never on timers that finish while offline. This avoids attributing offline completions to a daily index.
- Recommended eligibility: filter on **permanent unlocks and built systems** only; temporary state is not filtered (§5). Three types remain potentially hard on a given day (Hatol, Use Aral, Summon) but all five can be selected at KL2 and later.
- Open decisions requiring approval are listed in §9.

## 2. Files and sections inspected
`docs/DECISION_15_…`, `DECISION_15A_…`, `DECISION_15B_…` (authored this session); `docs/SYSTEMS_SPECIFICATION.md` §1 (Ruler XP table), §2 (unlock table), §5 (single builder, cancel refunds 80%, tutorial instant completions), §10 (Aral/XP), §12 (equipment), §14 (training), §16–17 (battle, Sweep), §19 (Diplomacy table), §20 (Hatol), §21 (Trade), §22 (Expeditions), §24 (missions), §31 (`missions.json`); `docs/UI_UX_BLUEPRINT.md` §2 (Collect all), §5 (Upgrade/Cancel buttons), §9 (level cap message), §10, §13, §19. `GAME_BIBLE.md` not needed.

## 3. Complete 12-mission objective table
Unlock column from SYS §2 (KL2: Minahan, Pandayan, Bulwagan, Daily Missions, Hatol; KL3: Pantalan, Diplomacy). "Recommended timing" = [NEW] proposals.
| # | Mission / target | Existing objective [DOC SYS §24] | Required unlocks | Additional prerequisites | Qualifying event [NEW] | Increment | Recommended timing | Ambiguity [OPEN] |
|---|---|---|---|---|---|---|---|---|
| 1 | Collect production, 500 Palay | collect 500 Palay | Palayan (KL1) | Palay must be in building storage; collection UI = "Collect all" / building tap (UI §2) | Palay credited to storage by a Collect action | + Palay amount collected (cumulative) | At Collect | Whether offline-credited production and Welcome-back "Collect" count [INFER yes]; whether Palay received from trade/rewards counts (recommend: production only) |
| 2 | Upgrade a building, 1 | start/complete an upgrade | any building | Builder free; resources (SYS §5) | Upgrade accepted (cost paid, queued in the builder) | +1 per accepted upgrade | At **start** (see §4A) | Start vs completion; cancel (80% refund, SYS §5) |
| 3 | Train troops, 50 | train 50 troops | Sanayan (KL1) | resources; single training queue (SYS §14) | Training batch accepted | + troops in batch | At **start** | Start vs delivery; cancel refund undocumented |
| 4 | Win battles, 2 | win 2 battles | Campaign Ch.1 (KL1) | army deployable (D-wounded issue) | Campaign battle result = Victory | +1 per victory | At result | Replays, Sweep (§6) |
| 5 | Send expedition, 1 | send 1 expedition | Pantalan (KL3) | a built ship (SYS §22 Balangay: Pantalan L1, 150 Kahoy/20 Bakal/40 Ginto), a captain hero, free slot (1 slot at L1) | Expedition dispatched | +1 per dispatch | At **dispatch** ("Send") | Return/success not required; failure still counts? |
| 6 | Trade, 1 | do 1 trade | Pantalan (KL3) | non-Hostile faction (SYS §19); cooldown 2 h/slot (§21) | Trade executed (goods exchanged) | +1 per executed trade | At execution | Min size? (none documented) |
| 7 | Resolve Hatol, 1 | resolve a petition | Hatol (KL2, SYS §2) | a petition present (1 per 8 h, max 3 stored, SYS §20) | An option chosen and applied | +1 per petition | At option commit | Petition expiry/availability at index start |
| 8 | Send an envoy, 1 | send an envoy | Diplomacy (KL3) | 20 Dangal; hero; 1 per faction/day (SYS §19) | Envoy dispatched ("Send") | +1 per dispatch | At **dispatch** | Dispatch vs 4 h return |
| 9 | Use Aral on a hero, 1 | spend Aral | none | owns Aral (start 0); hero below level cap `min(50,5×KL)` (SYS §10; UI §9 "Level cap reached") | Aral consumed and XP applied | +1 per use (item use, not count of items) | At use | Using several Aral at once (one or many?); hero at cap → blocked |
| 10 | Craft or enhance gear, 1 | craft/enhance 1 | Pandayan (KL2) | materials; gear to enhance (SYS §12) | Craft finished or Enhance +1 applied (both immediate per SYS §12; no timer documented) | +1 per craft/enhance | At action | Failure none ("No failure chance", §12) |
| 11 | Gift a faction, 1 | gift a faction | Diplomacy (KL3) | Ginto 50/point; ≤ +5 Ugnayan/day/faction (SYS §19) | Gift committed (Ginto spent) | +1 per gift | At gift | Gift after the daily Ugnayan cap — counts? |
| 12 | Summon, 1 | summon once | none documented (tutorial includes a first summon, UI §22 step 11) | ≥1 Panawagan Token (start 3, SYS §4) | A summon pull performed | +1 per action; ×10 counts as 1 action [ASSUME] | At pull | ×1 vs ×10 |
"Increment" for count targets is per qualifying event; amounts for 1/2-count missions follow the target in SYS §24.

## 4. Exact completion triggers
### A. Building upgrades
- Documented: single builder queue; cancel refunds 80%; **instant completion only in the tutorial** (first Sanayan build and first training batch, SYS §5) [VERIFIED]. Ruler XP uses "completed" (SYS §1).
- Recommended **[NEW]**: progress +1 at upgrade **start** (accepted into the builder queue), per accepted upgrade action; each level is a separate action; cancelling does not revoke progress; the tutorial instants are outside the mission window (Daily Missions unlock at KL2). Reason: start is an online committed event; completion may occur while offline and would need attribution to a daily index (a timer finishing after the boundary).
- Alternative: count at completion (consistent with Ruler XP) — needs an attribution rule for offline completions (timestamp vs processing time) [OPEN].
- Cancel exploit: start + cancel costs the player 20% of resources [INFER from SYS §5]; consider whether to count only non-cancelled upgrades — approval question.
### B. Troop training
- Documented: one training queue (SYS §14); training time per batch; tutorial batch instant (SYS §5). Cancel refund: undocumented [OPEN].
- Recommended **[NEW]**: count troops at batch **start**; each batch adds its size; instant/tutorial excluded by KL2 unlock; cancel does not revoke (cancel rule itself is a separate gap).
### C. Expeditions
- Documented: slots 1/2, durations 1/4/8 h, success probability, **failure still yields 30% rewards and −30 durability** (SYS §22) [VERIFIED].
- Recommended **[NEW]**: count at **dispatch**; the mission says "Send" (SYS §24); success, failure and return do not matter.
### D. Battles — see §6.
### E. Remaining types
| Distinction | Mission | Recommended trigger [NEW] |
|---|---|---|
| Completing an action | Trade, Craft/enhance, Resolve Hatol | the committed action |
| Spending a resource | Gift a faction (Ginto), Use Aral (item consumed), Summon (token spent) | the spend happens and the action succeeds |
| Receiving a reward | none (mission 1 counts Palay *collected*, not a reward) | — |
| Unlocking a system | none; unlocks are eligibility, not triggers | — |
| Owning an item/hero | none; ownership is a prerequisite, never a trigger | — |
| Claiming a reward | **Not a trigger** for any mission; claiming is the separate Claim step (15B) | — |

## 5. Eligibility and prerequisite analysis
- **Permanent eligibility [NEW]**: Kingdom Level, building built/usable at the required level, system unlocked (Hatol, Diplomacy, Pantalan, Campaign), explicit documented prerequisite. Note SYS §2 lists **Pantalan and Diplomacy as unlocked at KL3** — "unlocked" is not "built"; recommend counting a system as eligible only when its building exists (Pantalan ≥ L1, ship owned for expeditions). Whether a missing ship/building should block selection or whether KL unlock alone is enough is an approval question (15B used KL unlock).
- **Temporary state — not a filter [NEW]**: resource shortage, wounded recovering, builder busy, expedition in progress, no Hatol petition at the moment, no Aral or tokens on hand.
- KL2: Collect, Upgrade, Train, Win, Craft, Hatol, Aral, Summon = 8 types ≥ 5 [VERIFIED SYS §2, §24]. KL3 with Pantalan/Diplomacy built: up to 12. No mission is unassignable by permanent unlock.
- Missions that can be **hard on a given day** [INFER]: Hatol (petition may not be present; 1 per 8 h so ≥1 per day is plausible but not guaranteed on day boundaries), Use Aral (Aral start 0; sources: stage first-clear Aral S, expeditions, chests), Summon (tokens may be 0). Any fix (e.g. exclusion until owning one unit) would be an invented rule — flagged, not proposed.
- No weights, duplicate rules or hidden requirements are added.

## 6. Battle and replay rules
Documented: Sweep is an instant re-run through the same simulator with the same casualty rules; replays after the allowance give no rewards but still record stars; defeats grant nothing (SYS §17; D2 approved) [APPROVED/VERIFIED].
**[NEW] recommendation for "Win battles 2":**
| Case | Counts? |
|---|---|
| First-clear victory | Yes |
| Manual replay victory (with or without allowance left) | Yes |
| Sweep result of victory | Yes — it is a victory through the same simulator [ASSUME]; alternative: exclude Sweep so the mission requires manual play (approval question) |
| Defeat | No |
| One battle result | One increment at most; the battle id is recorded once so reload/retry cannot double count |
Does **not** change D2's allowance or the 40%/25% multipliers (the mission is independent of repeat rewards). Open: how a Sweep batch of several attempts is counted (per attempt vs per batch) — recommended per attempt.

## 7. Reset interaction
- Progress belongs to the index in which the qualifying event occurs [NEW]; because all recommended triggers are online committed actions, the index at the moment of the action is known.
- Incomplete progress is discarded at reset; completed-unclaimed rewards are settled by the 15A/15B proposal; a new set starts with progress 0 and cannot inherit old events [per proposals].
- Duplicate protection: each qualifying action carries a unique event id (battle id, upgrade id, batch id, dispatch id, trade id, petition id, summon action id) recorded once; reloading the save or repeated settlement cannot grant a second increment [NEW; field names are proposals].
- Timers completing offline (upgrades, training, expeditions) are not triggers under these rules, so no completion-timestamp attribution is needed [INFER]; a completion-based alternative would require a separate decision.
- Ambiguity needing a separate decision: events that straddle the boundary (an action performed at 03:59 and committed after 04:00) — recommend the commit instant decides [NEW/ASSUME].

## 8. Recommended MVP rules
1. A mission advances once per committed player action online; start/dispatch/execution for #2, #3, #5, #6, #8, #11, #12; commit for #7, #9, #10; production collected for #1; victory result for #4 [NEW].
2. Cancel does not revoke progress [ASSUME]; timers/returns/success are irrelevant.
3. Claim is never a trigger; ownership/unlock are prerequisites only [NEW].
4. Selection filters by permanent unlocks and built systems; temporary state is not filtered [NEW].
5. Win battles: any campaign victory including replays and Sweep (one increment per result) [NEW/ASSUME].
Compatibility: no change to rewards, Sweep allowance, clocks, reset or ruler XP values.

## 9. Unresolved questions
1. Count upgrades/training at start (recommended) or at completion (consistent with Ruler XP, needs offline attribution)?
2. Should cancelled upgrades/training batches still count?
3. Does Sweep count for "Win battles 2" (recommended yes), and per attempt or per batch?
4. Is "unlocked at KL3" sufficient or must Pantalan/ship/Diplomacy building exist before the mission can be selected?
5. Any exclusion for Hatol/Aral/Summon when the player has none (not proposed — would invent a rule)?
6. Does "Collect production 500 Palay" count only Palayan production, including offline-credited production?
7. ×10 summons: one action or ten? Use Aral: per use or per item?
8. Does a gift beyond the daily Ugnayan cap still count?
9. Cancel refund for training and whether mission progress persists after cancellation.

## 10. Proposed decision wording — PROPOSED — NOT APPROVED
> **PROPOSED — NOT APPROVED.** A daily mission advances once per qualifying online player action, identified by a unique event id: an upgrade or troop batch accepted into its queue, an expedition or envoy dispatched, a trade executed, a gift committed, a Hatol option applied, Aral consumed, gear crafted or enhanced, a summon performed, Palay collected from production, or a campaign victory (first clear, replay or Sweep; defeats do not count). Timer completions, returns, success outcomes, claims and unlocks do not advance missions. Missions are selected using permanent unlocks and built systems only; temporary conditions such as shortages or busy queues are not filters. Reward values, Sweep allowance, clocks and reset rules are unchanged.
