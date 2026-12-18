# Decision 15 — Approval Checklist and Workflow

**Current status:** Decision 15H = `PROPOSAL — AWAITING USER APPROVAL`. Decision 15I = approval status review: **no approval given**. This checklist is not an approval and changes no status. Decision 15 is **not finalized**.

## 1. Six approval items (Decision 15H §12)
| # | Item |
|---|---|
| 1 | Missions share Sweep's daily index; reset text "Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it." |
| 2 | Permanent-prerequisite eligibility: Hatol needs Bulwagan built; trade/expedition need Pantalan built; diplomacy KL3; five distinct random missions; no rerolls or shortage filters; no captain filter |
| 3 | Battle counting: every victory result, including executed Sweep, counted per result |
| 4 | Gift counting: committed and Ginto deducted (including at the Ugnayan cap if accepted) |
| 5 | Palay mission = gross credited Palayan production; production credited automatically; action renamed "Collect everything that's ready"; no production buffer |
| 6 | Claim = 20 points + 30 Ruler XP; automatic reset settlement; atomic single-transition contract; tokens above 999 discarded with UI warnings |

## 2. The 13 approval-scope items (Decision 15I scope)
1. Daily reset clock using Decision 2's existing index (→ item 1)
2. Five distinct eligible missions per cycle (→ item 2)
3. Eligibility prerequisites for all 12 mission types (→ item 2)
4. Exact objective triggers and increments (→ items 3, 4, 5)
5. Claim grants 20 points + 30 Ruler XP together (→ item 6)
6. Chests at 20/40/60/80/100 claimed points (→ item 6)
7. Automatic settlement of completed unclaimed rewards and earned chests at reset (→ item 6)
8. Incomplete progress discarded; no multi-day accumulation (→ item 6)
9. Five-minute gross Palayan production credit for the Palay mission (→ item 5)
10. "Collect everything that's ready" separate from production credit (→ item 5)
11. Successful Sweep results count as victories without changing Decision 2 (→ item 3)
12. Gift progress requires a committed transaction and Ginto deduction (→ item 4)
13. Panawagan Token overflow above 999 discarded (→ item 6)

## 3. Deferred or outside the approval scope (not approved mechanics)
Training cancellation/refund · Dangal overflow · exact contents of "Collect everything that's ready" · capped-gift behaviour (blocked vs clipped; Ginto on zero-gain gifts) · physical atomic-write mechanism · weekly, login-calendar and event resets · whether Hatol is resolvable without Bulwagan (rule uses the safe assumption) · other evidence gaps listed in 15H §11.

## 4. Wording that authorizes creation of the approval record
Reply with a message that states explicitly, for example:
> "I approve Decision 15H items 1–6 as written. Create `DECISION_15I_DAILY_MISSION_SYSTEM_APPROVAL_RECORD.md` and mark Decision 15 finalized to the extent of the 13 scope items only. Keep the deferred topics deferred. Do not align specifications or implement anything."
Variants: approve a subset ("I approve items 1, 2, 3 and 6; item 4 is changed to …; items 5 is not approved") — the record will then cover only what you name. Silence, "continue" or "prepare the record" is **not** approval.
Effect of that approval: a new record file is created; Decision 15 is marked finalized only for the approved scope; Decision 15H's status is updated only if you say so; nothing else changes.

## 5. Separate authorizations (not implied by the approval above)
| Action | Additional explicit authorization needed |
|---|---|
| Specification/UI alignment (SYS §24, §27; UI §2, §19, §22, §25 and similar) | e.g. "Begin specification alignment for Decision 15 in SYSTEMS_SPECIFICATION.md and UI_UX_BLUEPRINT.md only." |
| Resolving a deferred topic (refund, Dangal overflow, capped gift, weekly/login/event resets, "Collect" contents) | A new decision request per topic |
| Implementation (code, save schema/migration, configuration, UI) | e.g. "Begin implementation of the Decision 15 daily mission system." — requires the approval record and, in practice, aligned specifications first |
Approval of the record does not authorize any of these.

## 6. Next step
Wait for the explicit approval wording in §4. Until then: no approval record, no status change, no alignment, no implementation.
