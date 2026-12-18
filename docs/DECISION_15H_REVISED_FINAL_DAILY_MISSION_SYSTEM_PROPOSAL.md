# Decision 15H — Revised Final Daily Mission System Proposal

## 1. Status and purpose
**PROPOSAL — AWAITING USER APPROVAL.** Nothing here is approved, finalized or implemented. Revises Decision 15F with Decision 15G's five wording corrections and the user's answers. Decisions 15–15G remain unmodified. No code, save schema or configuration exists; every field or mechanism named is a **proposal**. Labels: **[A]** previously finalized (Decisions 1–14) · **[D]** existing documented behaviour (cited) · **[P]** new proposal awaiting approval · **[U]** unresolved evidence gap · **[L]** accepted MVP limitation.
Decision 2 stays authoritative for the Sweep allowance, daily index and clock behaviour; Decision 14 for 5-minute settlement and credited offline production.

## 2. Executive summary
Daily missions use Sweep's existing daily index (no second clock). Each index draws five distinct random missions from those whose **actual system and permanent prerequisites** are met (Hatol needs Bulwagan built; trade/expedition need Pantalan built; diplomacy needs KL3). Missions advance on committed actions and on credited Palayan production. **Claim** grants 20 activity points + 30 Ruler XP; chests at 20/40/60/80/100 claimed points. At reset, unclaimed completed missions and earned chests are granted once, incomplete progress is discarded, and one atomic transition commits rewards, flags, the new index and the new set. Production is credited automatically; "Collect everything that's ready" never controls it. Panawagan Tokens above 999 are discarded with visible warnings. Training refunds and Dangal overflow remain unresolved.
**Corrections from 15G incorporated:** (1) Hatol requires Bulwagan built; (2) minimum pool restated as 5; (3) expedition has no captain filter; (4) gift row reworded to the committed-and-deducted trigger; (5) production/"Collect" wording rules.

## 3. Daily clock and reset
- [A] D2 §9.2 / SYS §27: `dayIndex = ⌊(trustedUtc − anchorOffset − 04:00)/24h⌋`; `anchorOffset` = UTC offset captured at game start, fixed; monotonic clock in session; `now = max(wallClock, lastSeenUtc)`; unverified forward jump credits ≤ 1 reset per launch; D2 treats the time endpoint as outside MVP scope. D14 §13G: negative elapsed time → zero credit; `lastSavedUtc` never lowered.
- [P] Missions use the **same index**: no mission clock, reset field, or server-time dependency. D2's protections and accepted limitation (advancing the clock and relaunching can yield one extra mission set per launch) apply unchanged [L].
- Timezone changes do not move the boundary. Because the anchor is a fixed offset, a region changing DST after start sees the reset an hour from local 04:00 [inference]; no time-zone database is added.
- UI text [P]: **"Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."** Replaces UI §19 "Time changed — missions refreshed safely".

## 4. Mission selection and eligibility
- [P] Eligible = the mission's actual system is available and its **permanent prerequisites are built/unlocked**; KL alone is not enough. Temporary state (resources, tokens, Aral, troops, busy builder, busy heroes, cooldowns, ship durability/Dangal) is **never** a filter.
- [P] Five **distinct** missions drawn at random from the eligible pool when a new index is first detected, then persisted. No duplicates, weights, rerolls or shortage filtering.
- Hatol [P, user-approved safe rule]: eligible only when **Bulwagan is built**. Evidence [D]: Hatol and Bulwagan unlock together at KL2 (SYS §2); SYS §5 lists Royal Council under Bulwagan; SYS §20 says petitions are resolved in the Royal Council; UI §14 "From Council hub or Bulwagan" shows two routes, not that the building is optional. Unlock alone does not prove the player can resolve Hatol; no Council-hub alternative is assumed [U].
- Expedition [P]: eligible when **Pantalan is built**; ship is acquirable on the expedition screen (UI §17 "Build a Balangay", SYS §22 Balangay needs Pantalan L1) [D]; **no captain class or level requirement** (SYS §22 `NavScore`, Mandaragat only a ×1.25 bonus; UI §17 captain picker) [D]; any eligible hero may captain; a hero's busy state is temporary and not a filter.
- Diplomacy missions (envoy, gift): KL3 unlock; no building prerequisite (UI §15 Empty "Unlock at Kingdom Level 3") [D].
- **Minimum pool check** [D from SYS §2, §5, §24]: at the earliest unlock (KL2), with Sanayan, Bulwagan, Pandayan and Pantalan all unbuilt, eligible = Collect Palay (Palayan is a starting building), Upgrade (starting buildings), Win battles (Campaign Ch.1), Use Aral, Summon = **5**; normally ≥ 6 because Sanayan is built in the tutorial (SYS §5). Five distinct missions are therefore always drawable (with exactly 5 eligible the day's set is fixed).
- [L] A drawn mission may be temporarily unfinishable (e.g. no Aral, tokens, petition, Dangal); the 100-point chest may be unreachable that day; no compensation rule is added.

## 5. The 12 missions
Progress = actual completed quantity, capped at the target; surplus does not carry. Targets/mission list [D] SYS §24.
| # | Mission (target) | Permanent prerequisite | Qualifying event [P] | Increment | Class | Edge cases |
|---|---|---|---|---|---|---|
| 1 | Collect production (500 Palay) | Palayan built | Palayan production credited to the Palay balance by a 5-minute settlement step (D14 §13), incl. offline production when credited | **gross** Palay credited, before consumption | unit | Counted once per credit; consumption never reduces progress; production lost to storage overflow or beyond the credited window (D12) is not credited and not counted; trade/reward/refund Palay not counted |
| 2 | Upgrade a building (1) | ≥ 1 eligible building built | Upgrade accepted into the builder queue | +1 per accepted upgrade | action | Cancellation keeps progress; refund per existing economy rules (SYS §5: 80%) |
| 3 | Train troops (50) | Sanayan built | Training batch accepted | + troops in the batch | unit | Cancellation keeps progress; training refund undocumented [U] |
| 4 | Win battles (2) | Campaign available | Campaign battle result = Victory | +1 per victory | unit | First clear 1; manual replay victory 1 (with or without allowance); executed Sweep victory 1, each victory in a batch separately; defeat 0; unavailable/unexecuted Sweep 0 |
| 5 | Send expedition (1) | Pantalan built; ship acquirable | Expedition dispatched | +1 | action | Return/success/failure irrelevant; no captain filter |
| 6 | Trade (1) | Pantalan built (UI §16 "Build the Pantalan to trade") | Trade executed | +1 per trade | action | Blocked/hostile faction trade 0 |
| 7 | Resolve Hatol (1) | **Bulwagan built** | Hatol option confirmed and applied | +1 per petition | action | No petition → no progress |
| 8 | Send an envoy (1) | KL3 Diplomacy | Envoy dispatched | +1 | action | Dispatch only |
| 9 | Use Aral on a hero (1) | Aral system available | Aral consumed, hero XP applied | +1 per use action | action | Several Aral in one action = one action; blocked at level cap → 0 |
| 10 | Craft or enhance gear (1) | Pandayan built | Craft completed or Enhance +1 applied | +1 | action | Immediate (SYS §12) |
| 11 | Gift a faction (1) | KL3 Diplomacy | Gift **committed and Ginto deducted** | +1 per gift | action | Rejected/blocked/unsuccessful or no Ginto deducted → 0; if a gift is accepted and Ginto is spent even at the Ugnayan cap it counts; whether capped gifts are blocked or clipped is undocumented [U] and not invented |
| 12 | Summon (1) | Summoning available | Summon performed | +1 per pull completed | unit | ×10 = 10 pulls |
Never triggers: claiming, unlocking, owning, offline timer completion.
**D2 consistency [A/D]:** counting victories neither consumes nor grants allowance and never alters the allowance (10/day, bank 20), first-clear, 40% resources, 25% hero XP or Ruler-XP-10 repeat rules (SYS §17, D2 §9.1); Sweep stays disabled at 0 allowance (UI §12).

## 6. Mission Claim, points, Ruler XP and chests
- [P] Completing a mission makes it claimable. **Manual Claim grants 20 activity points and 30 Ruler XP together** in one transaction (values [D] SYS §24, §1, §31) and marks it claimed. Points count only when claimed. "Claim all" = missions first, then chests.
- [D] Chests at 20/40/60/80/100 points (SYS §24): 200 Ginto + Aral M; Husay ×2 + 100 Palay; 1 Panawagan Token; 40 Dangal + Aral L; 1 Token + 20 Perlas. [P] cumulative within the index, each claimable once per index, flags reset with the index.
- Weeklies, login calendar and events: out of scope, unchanged.

## 7. Continuous production accounting and "Collect everything that's ready"
- [A] D14 §13 / SYS §7: production is credited to storage by fixed 5-minute settlement steps, production before consumption; D12: offline credit only for the credited window; SYS §4: overflow at storage cap is lost.
- [P] Palay mission progress is recorded **automatically at credit time**, gross, once per credit step (`settleRemainderMs` per D14 §13F prevents double or lost minutes). It is independent of Claim and of any button.
- [D conflict, P resolution] UI §2 ("ready" bubbles, Collect all FAB), UI §22 steps 2 and 4 ("Collect first Palay (tap)", "Tap Collect") and UI §25 ("one Collect button") imply production waits to be collected, which contradicts D14. [P] "Collect all" is renamed **"Collect everything that's ready"**; it never controls, delays or duplicates production credit; no production buffer or tap-to-collect mechanic is introduced. The exact list of "ready" items it collects (documented example: expedition results, UI §17 "Collect"/collect card) is **unresolved** [U] for the alignment pass; production is not among them.
- [P] Spec wording: "Production is credited automatically to storage by 5-minute settlement. 'Collect everything that's ready' and the welcome-back button never change production credit and are not required to receive production."
- Alignment items for a later documentation pass (not done here): UI §2 label/ready bubbles, UI §22 steps 2/4, UI §25 button text, and the older SYS convention line "processed per minute" (superseded by D14's 5-minute step).

## 8. Reset settlement and atomic save contract
**Documented support [D]:** one JSON save document, autosave on each committed transaction and on pause, 3 rolling backups, SHA-256 hash, `schemaVersion` migrations (SYS §27); all resource changes through one `spend/earn(ledger)` with atomic validation (SYS §27 Transactions, §29 item 3); D14 §13F persists settlement results atomically with `settleRemainderMs` [A]. `missions` is an empty placeholder in SYS §31; **nothing below exists in code.**
**Sequence [P]** when the current index exceeds `missions.dayIndex` (launch, resume or tick):
1. Detect old index; stop if equal (idempotent).
2. Work on an in-memory copy of the state.
3. Grant each `completed && !claimed` mission (20 points + 30 Ruler XP).
4. Grant each earned `!claimed` chest in threshold order (tokens subject to §9).
5. Discard incomplete progress.
6. Set `missions.dayIndex` to the current index and record the settled old index; missed days skipped (no accumulation).
7. Generate and store the new eligible set at progress 0.
8. Commit **one atomic state transition**: reward/ledger entries, Ruler XP, claim and settlement flags, settled-index marker, new `dayIndex`, new set — all or nothing.
Offline production credited after the reset counts toward the new index.
**Proposed fields:** `missions.dayIndex`, five entries `{id, progress, completed, claimed}`, `points`, `chestClaimed[5]`, settled-index marker, per-action event ids (battle result, upgrade, batch, dispatch, trade, gift, petition, summon, production credit step).
**Atomic write [U/P]:** the physical mechanism (temp-file + atomic rename, or a database transaction) is **not documented and does not exist**; it is a required implementation property. Reward function calls followed by a separate save are not assumed atomic.
**Crash/idempotency:** crash before commit → disk holds the old state, steps rerun identically; crash after commit → new state, step 1 stops; repeated processing → no-op; the old set is replaced in the same transition and cannot be granted twice.
**[L]** Backup restore, save copies and multi-device divergence can replay rewards (SYS §27); forward-clock residual (D2); no exploit-proof claim.

## 9. Panawagan Token cap
[D] Cap 999 (SYS §4); chests give 1 token at 60 and 1 at 100 points = 2/day (SYS §24); other sources: weeklies (SYS §24), campaign first clear 1 and bosses 10 (SYS §17), events (SYS §25), Open Sea expedition 40% (SYS §22), login day 7 (SYS §24). [P] Credit `min(amount, 999 − balance)`; discard the excess; no conversion. Automatic settlement can exceed the cap only at a balance ≥ 998. Panawagan Tokens only; **Dangal overflow is separate** [U].

## 10. Player-facing wording [P — text only]
- Reset: **"Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."**
- Action label: **"Collect everything that's ready"**.
- Palay mission: **"Palay mission progress is recorded automatically when Palayan production is credited. Claiming mission rewards does not affect production progress."**
- Battle mission: **"Win 2 battles — any campaign victory counts, including replays and Sweep wins."**
- Token warning before claim (when balance + reward > 999): **"Token limit is 999 — only N of M tokens will be added."**
- Token loss at settlement (welcome-back sheet / notification): **"Token limit reached — N tokens were lost."** (existing structures, UI §23, §25; no new screen.)

## 11. Unresolved topics and accepted MVP limitations
**Unresolved [U]:** training cancellation/refund; Dangal overflow; whether Hatol is resolvable without Bulwagan (rule uses the safe assumption); exact contents of "Collect everything that's ready"; capped-gift handling (blocked vs clipped; Ginto on zero-gain gifts); whether a hero already in the army/advisor seat/expedition may captain (not a filter); physical atomic-write mechanism; weekly/login/event resets.
**Accepted [L]:** clock-forward extra set per launch; no trusted time; backup/restore/multi-device replay; a wrongly advanced clock can delay credit (D14 §13G); some missions temporarily unfinishable; "Win battles 2" easily met via Sweep; discarded tokens above 999.

## 12. Final user approval checklist
1. Missions share Sweep's daily index with the §10 reset text.
2. Permanent-prerequisite eligibility: Hatol needs Bulwagan built; trade/expedition need Pantalan built; diplomacy KL3; five distinct random missions; no rerolls/shortage filters; no captain filter.
3. Battle counting: every victory result, including executed Sweep, per result.
4. Gift counting: committed and Ginto deducted (including at the Ugnayan cap if accepted).
5. Palay mission = gross credited Palayan production; production credited automatically; rename to "Collect everything that's ready"; no production buffer.
6. Claim = 20 points + 30 Ruler XP; automatic reset settlement; atomic single-transition contract; tokens above 999 discarded with UI warnings.
(Decision 15 remains unapproved until the user answers.)

## 13. Traceability
| Rule | Support |
|---|---|
| Shared daily index, anchor, rollback, ≤ 1 reset/launch | D2 §9.2, SYS §27 [A]; 15; 15E §2.1; 15F §3 |
| Eligibility by permanent prerequisite, distinct draw | 15B §4; 15C §5; 15D §5; 15E §2.3; 15F §4; 15G §2A–B; user answers |
| Hatol needs Bulwagan | SYS §2, §5, §20; UI §14, §4; 15G §2A |
| Expedition: Pantalan, no captain filter | SYS §22; UI §17; 15G §2B |
| Mission triggers and increments | 15C §3–4; 15D §4; 15E §3; 15F §5 |
| Battle counting vs D2 | SYS §17; D2 §9.1; UI §12; 15E §2.4 |
| Gift trigger | SYS §19; UI §15; 15E §2.5; 15G §2D |
| Gross Palay credit; Collect everything | SYS §4, §7; D12; D14 §13; UI §2, §22, §25; 15D §5E; 15E §2.2; 15G §2C |
| Claim, chests | SYS §24, §1, §31; 15B §5; 15E §5 |
| Settlement, atomic contract | SYS §27, §29; D14 §13F; 15B §6; 15D §7; 15E §6; 15F §8–9 |
| Tokens | SYS §4, §24, §17, §22, §25; 15B §7; 15D §8; 15E §7 |
| Unresolved topics | 15C §9; 15E §2.7; 15G §2–3 |
