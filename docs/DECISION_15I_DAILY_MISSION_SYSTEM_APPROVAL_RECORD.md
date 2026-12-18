# Decision 15I — Daily Mission System Approval Record

**Status: DECISION 15 FINALIZED — APPROVED, limited to the 13 scope items below.** Source proposal: `docs/DECISION_15H_REVISED_FINAL_DAILY_MISSION_SYSTEM_PROPOSAL.md` (its own status line was not edited by this record and still reads "PROPOSAL — AWAITING USER APPROVAL"; this record supersedes that status for the approved scope). Earlier reports (15, 15A–15G, the 15I status review and the approval checklist) are unmodified.

## 1. Approval given
The user explicitly approved **Decision 15H items 1–6 as written, including all 13 approval-scope items**, and authorized creation of this record only. Decision 15 is finalized only for the items in §3; everything in §4 stays deferred or unresolved.
**Not authorized by this approval:** specification or UI alignment, game-code implementation, save-schema/configuration changes, simulations, changes to any other file. Decisions 1–14 are unchanged; Decision 2 remains authoritative for the Sweep allowance, daily index and clock limits, and Decision 14 for 5-minute settlement and credited offline production.

## 2. Approved items (Decision 15H §12)
1. Missions share Sweep's daily index; reset text: "Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it."
2. Permanent-prerequisite eligibility (Hatol needs Bulwagan built; trade/expedition need Pantalan built; diplomacy KL3; no captain class/level filter); five distinct random missions; no rerolls, weights, duplicates or shortage filters.
3. Battle counting: every victory result, including executed Sweep, per result.
4. Gift counting: committed and Ginto deducted, including at the Ugnayan cap if accepted.
5. Palay mission = gross credited Palayan production; production credited automatically; action renamed "Collect everything that's ready"; no production buffer.
6. Claim = 20 points + 30 Ruler XP; automatic reset settlement; single atomic state transition contract; Panawagan Tokens above 999 discarded with UI warnings.

## 3. Approved scope (13 items) — final rules
1. **Daily reset clock:** reuse Decision 2's existing daily index (04:00 in the UTC offset captured at game start, fixed; monotonic clock; `now = max(wallClock, lastSeenUtc)`; ≤ 1 reset per launch for unverified forward jumps). No mission clock, reset field or server-time dependency; D2 protections and the accepted clock-forward limitation apply.
2. **Five missions per cycle:** five distinct missions drawn at random from the eligible pool when a new index is first detected, then persisted; no duplicates, weights, rerolls or temporary-shortage filtering.
3. **Eligibility (all 12):** actual system availability and permanent prerequisites. Collect Palay: Palayan built · Upgrade: ≥ 1 eligible building built · Train: Sanayan built · Win battles: campaign available · Expedition: Pantalan built, ship acquirable, no captain class/level requirement · Trade: Pantalan built · Hatol: **Bulwagan built** · Envoy and Gift: KL3 Diplomacy · Use Aral: Aral system available · Craft/enhance: Pandayan built · Summon: summoning available. At the earliest unlock the pool holds at least five eligible missions (Collect, Upgrade, Win, Aral, Summon).
4. **Triggers and increments:** progress = actual completed quantity capped at the target. Collect: gross Palayan production credited · Upgrade: accepted upgrade (+1) · Train: troops in accepted batch · Win: +1 per victory · Expedition: dispatch (+1) · Trade: executed trade (+1) · Hatol: option confirmed and applied (+1) · Envoy: dispatch (+1) · Aral: use action (+1) · Craft/enhance: action (+1) · Gift: committed gift with Ginto deducted (+1) · Summon: +1 per pull completed. Claiming, unlocking, owning and offline timer completion never trigger progress. Cancellation does not reverse upgrade/training progress.
5. **Claim:** manual Claim grants 20 activity points and 30 Ruler XP together in one transaction; points count when claimed.
6. **Chests:** thresholds 20/40/60/80/100 claimed points, claimable once per daily index (rewards as in SYS §24).
7. **Automatic settlement:** at reset, completed unclaimed mission rewards and earned unclaimed chests are granted once each (missions first, then chests in threshold order).
8. **Reset discard:** incomplete mission progress is discarded; no multi-day accumulation (only the current set exists after a long absence).
9. **Palay credit:** the Palay mission counts gross Palayan production credited through Decision 14's 5-minute settlement (including offline production when credited), once per credit, before consumption; consumption never reduces progress; unrelated Palay sources are not counted.
10. **"Collect everything that's ready":** the renamed action never controls, delays or duplicates production credit; Claim is separate from production accounting; no production buffer or tap-to-collect mechanic.
11. **Sweep victories:** executed Sweep victories count one each (every victory in a batch separately); defeats, unavailable or unexecuted Sweep count 0; Sweep stays unavailable at 0 allowance; mission progress never alters Decision 2's allowance, repeat rewards or first-clear rules.
12. **Gift progress:** requires a successfully committed gift with Ginto deducted; rejected, blocked or unsuccessful gifts count 0.
13. **Token overflow:** Panawagan Tokens above the 999 cap are discarded (`min(amount, 999 − balance)` credited), with UI warnings before claim and at settlement (wording per 15H §10).
Also approved with item 6: reset settlement is idempotent and commits rewards, claim/settlement state, new daily index and new mission set in **one atomic state transition**; the physical write mechanism remains a proposed requirement, not an existing feature.

## 4. Deferred / unresolved (not approved mechanics)
Training cancellation/refund · Dangal overflow · exact contents of "Collect everything that's ready" · whether capped gifts are blocked or clipped (and Ginto on zero-gain gifts) · physical atomic-write implementation details · weekly, login-calendar and event reset rules · the assumption that Hatol needs Bulwagan (approved as the eligibility rule; actual Hatol access without Bulwagan remains undocumented) · whether a busy hero may captain (not a filter) · any other evidence gap listed in 15H §11.
**Accepted MVP limitations (per 15H §11):** clock-forward extra set per launch; no trusted time; backup restore/save copies/multi-device replay; wrongly advanced clock may delay credit; some missions temporarily unfinishable; "Win battles 2" easily met via Sweep; discarded tokens above 999.

## 5. Pending work (each needs a separate explicit request)
Specification/UI alignment (SYS §24, §27, UI §2, §19, §22, §25 and the "processed per minute" convention line) · implementation · resolution of each §4 topic. None begun.
