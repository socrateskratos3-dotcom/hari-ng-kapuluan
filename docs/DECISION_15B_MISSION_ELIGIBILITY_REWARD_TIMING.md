# Decision 15B — Daily Mission Eligibility, Reward Timing and Token Cap Investigation

Status: **INVESTIGATION REPORT — NOT FINALIZED. Nothing is approved.** Decision 15 and 15A are treated as proposals. Evidence labels: **[APPROVED]** approved rule · **[DOC]** documented behaviour · **[VERIFIED]** read directly (file/section) · **[INFER]** inference · **[ASSUME]** assumption · **[NEW]** new recommendation · **[OPEN]** unresolved. No simulations. No code/config files exist (all design is in the three docs plus decision reports) — "configuration" evidence is the illustrative JSON in SYS §31 only [VERIFIED].

## 1. Executive summary
- At KL2 (Daily Missions unlock) **8 of the 12 mission types** are available by building/system unlock; the other 4 (expedition, trade, envoy, faction gift) need Pantalan or Diplomacy at **KL3** [VERIFIED SYS §2, §21–22, §19]. Five distinct eligible missions can always be chosen from KL2 onward; duplicates are never needed.
- **Recommended selection: Option A** — five distinct missions drawn at random from those unlocked at the player's current KL. No weighting invented.
- **Reward timing is not defined.** UI shows per-mission **Claim** buttons [VERIFIED UI §19], while SYS §31 attaches `points:20` and `ruler_xp:30` to the mission without a claim step [DOC, illustrative]. Recommend granting points and Ruler XP **together at Claim**, one transaction.
- **Auto-grant at reset** can be made idempotent with per-item claimed flags saved in the same write as the index advance; the existing single-document atomic save (SYS §27) supports it. Fields are **proposals**.
- **Token cap 999:** chests are not the only source; overflow behaviour for tokens is undefined. Recommend **discard excess** (practically unreachable early); do not invent a conversion.
- No contradiction with finalized decisions found.

## 2. Files and sections inspected
`docs/DECISION_15_DAILY_MISSION_RESET.md`, `docs/DECISION_15A_MISSION_PROGRESS_AND_CHEST_RESET.md` (authored this session); `docs/SYSTEMS_SPECIFICATION.md` §1 (XP table), §2 (unlock table), §4 (resource table, storage overflow line), §5 (Pandayan/Pantalan lines), §19 (Diplomacy), §21 (Trade), §22 (Expeditions), §24 (full), §27 (Time/transactions), §29 item 3 (ledger), §31 (`missions.json`, save excerpt); `docs/UI_UX_BLUEPRINT.md` §19, §22 step 11, §23; Decision 2 not needed. `GAME_BIBLE.md` not needed.

## 3. Mission pool and eligibility
Unlock source: SYS §2 table — KL1 Palayan, Kahuyan, Tahanan, Kamalig, Sanayan, Campaign Ch.1; **KL2** Minahan, Pandayan, Bulwagan, Daily Missions, Hatol; **KL3** Pantalan (trade, expeditions), Diplomacy.
| # | Mission (SYS §24) | Unlock | Extra requirement / state dependency | KL2? |
|---|---|---|---|---|
| 1 | Collect production 500 Palay | Palayan KL1 | none documented | Yes |
| 2 | Upgrade a building | any building | requires resources | Yes |
| 3 | Train troops 50 | Sanayan KL1 | resources; count of trained vs queued [OPEN] | Yes |
| 4 | Win battles 2 | Campaign Ch.1 KL1 | whether replays count [OPEN] | Yes |
| 5 | Send expedition | Pantalan KL3 (§22: Balangay needs Pantalan L1: 150 Kahoy, 20 Bakal, 40 Ginto) | ship built | **No (KL3)** |
| 6 | Trade | Pantalan KL3 (§21); Hostile faction = trade closed (§19) | a non-hostile faction | **No (KL3)** |
| 7 | Resolve Hatol | KL2 (§2) | a petition present (1 per 8 h, max 3 stored — SYS §20 "Character of rule — Hatol") | Yes (state-dependent) |
| 8 | Send an envoy | Diplomacy KL3 | cost 20 Dangal (§19 table) | **No (KL3)** |
| 9 | Use Aral on a hero | none (items) | player holds Aral (start 0; stage first-clear gives Aral S, §17) | Yes (state-dependent) |
| 10 | Craft or enhance gear | Pandayan KL2 (§12, §5) | materials (Bakal/Kahoy) | Yes |
| 11 | Gift a faction | Diplomacy KL3 | 50 Ginto per point (§19) | **No (KL3)** |
| 12 | Summon | none | ≥1 Panawagan Token (start 3, SYS §4) | Yes (state-dependent) |
Results [VERIFIED from the sections above]: KL2 = 8 types (5 by pure unlock + 3 state-dependent: Hatol, Aral, Summon); KL3+ = all 12. No selection weights, duplicate rules or eligibility filters are documented [VERIFIED by absence in SYS §24, §31, UI §19].

## 4. Selection options
| Option | Behaviour | Assessment |
|---|---|---|
| A: 5 distinct from eligible | Pool ≥ 8 from KL2, so always satisfiable | Smallest; no invented weights; keeps 5×20 = 100-point chest reachable |
| B: duplicates allowed | Same type could fill the day | Not needed (pool large enough); lowers variety; not recommended |
| C: weighted/guaranteed-completion | Needs weights/definitions not in docs | Would invent values; reject for MVP |
**[NEW] Recommendation:** Option A. Eligibility = unlocked by current KL/building only (the table's "Unlock" column); state-dependent missions (Hatol, Aral, Summon, resource costs) remain eligible. Caveat [INFER]: state-dependent picks can be hard on a given day (e.g. no petition yet); a state-aware filter would be extra rules — **not proposed**; whether any is wanted is an approval question.

## 5. Reward timing and claim flow
| Item | Evidence | Status |
|---|---|---|
| Mission has a **Claim** action | UI §19 buttons: Go · Claim · Claim chest · Claim all | [VERIFIED] |
| Mission reward = 20 points + 30 Ruler XP | SYS §24 (20 points), SYS §1 (30), SYS §31 example `points:20, reward:{ruler_xp:30}` | [DOC] |
| Points/XP granted on completion or on Claim | **Not stated** | [OPEN] |
| Chest thresholds 20/40/60/80/100 (cumulative) | SYS §24 | [DOC] |
| Chest has its own **Claim chest** action | UI §19 | [VERIFIED] |
Risks if undefined [INFER]: points counted at completion but XP at Claim → progress without its reward; reset between completion and claim → missing rewards; auto-grant at reset replaying a reward already granted.
**[NEW] recommendation:** two-step flow — complete → Claim. Claiming a mission grants its 20 points and 30 Ruler XP in **one transaction** and sets `claimed`; a chest becomes claimable when claimed points reach its threshold; Claim all processes missions first, then chests. (Alternative: grant at completion and make Claim only a presentation step; not chosen because UI §19 exposes explicit Claim buttons.)

## 6. Automatic delivery and duplicate-grant safeguards
Existing support: all resource changes pass through one atomic `spend/earn(ledger)` function (SYS §27 "Transactions", §29 item 3: stable string IDs, UTC timestamps); save is one JSON document, autosave on every committed transaction, 3 backups (SYS §27) [VERIFIED]. The `missions` object is an empty placeholder (SYS §31) [VERIFIED].
**[NEW] smallest safe rule (field names are proposals):**
1. Saved state holds `missions.dayIndex` (index the set belongs to), the five entries `{id, progress, completed, claimed}`, `points`, and `chestClaimed[5]`.
2. On launch/resume/tick compare current daily index with `missions.dayIndex`. If current > saved: for the **old** set claim every `completed && !claimed` mission, then every threshold reached and `!chestClaimed` chest — each grant sets its flag **in the same transaction**; then generate the new set and set `missions.dayIndex = current` in the same write.
3. Idempotent: a repeat run finds flags set or `dayIndex` already current and does nothing; a crash before the write leaves the old state, and replay yields the same result.
4. A set for index < current is never claimable after the advance (the entries are replaced).
5. Several days away: process the stored (old) set once, then only the current set — no accumulation (as 15A).
Residual: restored backups or multi-device copies can replay grants (accepted limitation SYS §27); not claimed prevented.

## 7. Panawagan Token cap and overflow
- Cap **999** [VERIFIED SYS §4 resource table]. Sources [VERIFIED]: missions (daily chests 60 and 100 = 2/day; weeklies 1 each, SYS §24), campaign first clear (1; bosses 10, §17), events (Pista ng Ani 5, §25), Open Sea expedition 40%: 1 (§22), login day 7. **Chests are not the only source.**
- Overflow rule: SYS §4 storage text says "Overflow is lost" only for Palay/Kahoy/Bakal/Ginto storage (§4 Storage line) [VERIFIED]; **nothing for tokens** [OPEN]. Dangal also has a cap with no overflow rule (adjacent, not in scope).
- Reachability [INFER]: reaching 998+ tokens requires hoarding while income is a few tokens per day plus 1 per first clear and 10 per boss — practically unreachable in early/mid game; no calculation run.
| Option | Consequence | Notes |
|---|---|---|
| 1 Discard excess | Simple, deterministic, consistent with storage-overflow-lost; player can lose tokens | Needs no new state |
| 2 Hold uncredited | No loss; needs pending-reward state; conflicts with "claimed at reset" simplicity | Extra save state |
| 3 Convert | Needs a rate or currency — **none documented; not invented** | Rejected |
**[NEW] recommendation:** discard the excess when the cap is reached, for any Panawagan Token grant; show the existing resource-gain toast with the credited amount. Applies only to tokens; other capped items need their own decision.

## 8. Cross-system consistency
| System | Finding |
|---|---|
| Daily reset / Sweep | Mission set advances with the same daily index (D15 proposal); Sweep allowance independent; "Win battles 2" counting of replays at 0 allowance [OPEN] |
| Ruler XP | Max 5×30 = 150/day from missions [CALC from SYS §1, §24] — same figure as the earlier RL analysis; unchanged |
| Daily chest rewards | No value changed; tokens max 2/day from chests |
| Token cap | See §7; only edge case at ≥ 998 tokens |
| Offline accounting (D12–D14) | Daily clock stays real-time; mission progress comes from player actions; "Collect 500 Palay" counts collection of credited production [INFER]; no conflict |
| Save/recovery | Uses existing atomic single-document save; backup/restore replay is an accepted limitation, not mission-specific |
| Triggers | Whether "Upgrade a building"/"Train troops"/"Send expedition" count at start or completion is undefined [OPEN] |
No direct contradiction with finalized decisions found.

## 9. Recommended MVP rules
| # | Rule | Status |
|---|---|---|
| 1 | Pick 5 distinct missions at random from those unlocked at current KL/buildings | [NEW] (Option A) |
| 2 | Eligibility is unlock-based (§3 table); state-dependent missions stay eligible | [NEW]/[ASSUME] |
| 3 | Claim grants 20 points and 30 Ruler XP in one transaction; chests claimable at claimed-point thresholds | [NEW] |
| 4 | Auto-grant at reset uses per-item claimed flags saved atomically with the index advance (§6) | [NEW] |
| 5 | Token overflow: excess discarded | [NEW] |
| 6 | Chest/mission values, thresholds, Ruler XP table unchanged | [APPROVED/DOC] |

## 10. Explicit approval questions
1. Approve Option A (distinct, random, unlock-based eligibility) — and do you want any state-aware filtering (e.g. require a petition for Hatol)?
2. Approve points + Ruler XP granted together at Claim (vs at completion)?
3. Approve auto-grant order: missions, then chests, then index advance, with claimed flags in the same save write?
4. Approve discard-excess for Panawagan Tokens at 999 (and decide separately for Dangal/others)?
5. For triggers: do upgrades/training/expeditions count at start or completion; do replays count as "Win battles"?
6. Confirm whether the reserved fields (§6) may be introduced when specs are aligned.

## 11. Proposed decision wording — PROPOSED — NOT APPROVED
> **PROPOSED — NOT APPROVED.** Each new daily index, five distinct missions are chosen at random from the mission types unlocked at the player's current Kingdom Level and buildings. Claiming a mission grants its 20 activity points and 30 Ruler XP in one transaction; chests are claimable when claimed points reach their thresholds. When the daily index advances, any completed unclaimed missions and earned unclaimed chests of the previous set are granted once, each guarded by a claimed flag saved in the same write as the index advance; the previous set cannot be claimed afterwards. Panawagan Tokens above the 999 cap are discarded. Mission targets, point values, chest rewards and Ruler XP values are unchanged.
