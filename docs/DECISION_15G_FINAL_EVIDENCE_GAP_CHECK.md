# Decision 15G — Final Daily Mission Evidence Gap Check

Status: **INVESTIGATION — Decision 15 remains a PROPOSAL AWAITING USER APPROVAL.** Decision 15F and earlier reports are unmodified. No code or config exists. Labels: **V** verified in a cited section · **I** inference · **U** unresolved · **P** proposed wording. No simulations or calculations.

## 1. Executive verdict: **CONDITIONALLY READY**
Three of four gaps are closed by existing text (expedition captain, gift trigger, Palay counter once the production model is fixed by D14). One gap is **not** closed in the direction 15F assumed: Hatol access without a built Bulwagan cannot be established from the documents, so 15F's "KL2 is sufficient" must be reworded to the safe rule. A fifth pre-existing conflict ("Collect all" vs continuous credit) needs a wording rule, not an investigation. Five 15F wording changes are listed in §6; none changes mechanics.

## 2. Findings

### A. Hatol without Bulwagan — **not established; use the safe rule**
| Question | Evidence |
|---|---|
| KL unlock | SYS §2 KL2 row: "Minahan, Pandayan, Bulwagan … Daily Missions, Hatol (petitions)" — Hatol and Bulwagan unlock together [V] |
| Council tab visibility | UI §1: bottom bar "Kingdom · Heroes · Campaign · Council · More"; Council FAB = "Petitions"; flow `T → CO[Council Hub] → RC[Royal Council]` [V]; no gating of the tab is stated [U] |
| Entry points | UI §2 shortcut chip "Petitions"; UI §2 navigation "Royal Council (Petitions)"; UI §14 "Navigation: From Council hub or Bulwagan"; UI §4 Bulwagan Building Detail special action "Council" [V] |
| Bulwagan prerequisite | SYS §5 Bulwagan row (KL2): "Dangal, advisor seats, **Royal Council**" — lists Royal Council as a Bulwagan function [V]; SYS §20: Hatol petitions "resolved in the Royal Council" [V]; UI §14 title "Royal Council (Bulwagan)" [V] |
| Petition arrival | SYS §20 1 per 8 h, max 3; UI §14 Empty "The court is quiet. Next petition in 5:12:00"; notification "Petition arrived" (UI §23) [V]; whether petitions arrive before Bulwagan is built is **not stated** [U] |
Distinguish: (1) KL unlock — KL2 [V]; (2) UI visibility — the Council tab/hub appears in the bar [V], but nothing says it is functional pre-Bulwagan [U]; (3) ability to resolve — documents tie "Royal Council" to the Bulwagan and never say Hatol can be resolved without it [U]. "Council hub or Bulwagan" shows two *routes to the same screen*; it does not state that the building is optional [I].
**Recommended eligibility [P]:** Resolve Hatol is eligible only when **Bulwagan is built**. Cost of the safe rule: negligible (Bulwagan unlocks at KL2, SYS §5 cost 100 Kahoy/150 Ginto). Pool floor check [V from SYS §2/§5/§24]: at KL2 with Bulwagan, Pandayan, Pantalan and even Sanayan unbuilt, eligible = Collect Palay, Upgrade, Win battles, Use Aral, Summon = **5** — still five distinct missions (exactly the set; draw is then fixed that day). Sanayan is built in the tutorial (SYS §5), so normally ≥ 6. If the user later confirms Hatol works without Bulwagan, the rule can be relaxed to KL2 with no other change.

### B. Expedition captain — **closed**
V: UI §17 shows a captain picker and "Change captain"; SYS §22 `NavScore = (Liksi + Pamumuno + Talino) of captain × (1.25 if Mandaragat)`; UI §17 "Mandaragat captain highlighted with ★ bonus". Mandaragat is a **bonus**, not a requirement; no minimum level, class, hero or progression unlock for captains is documented anywhere [V by absence in SYS §22, UI §17]. GAME_BIBLE §14: H01 Bagwis (Mandirigma) is the starting hero, so ≥ 1 hero always exists (SYS §8: H01 start, H02 Stage 1). Ship: UI §17 Empty "No ship: Build a Balangay (30 min)"; SYS §22 Balangay requires Pantalan L1 [V].
Temporary (not filters): which heroes are free (an army hero or a hero already on an expedition/advisor seat — whether those conflict is **undocumented** [U]), ship durability ("Ship needs repair"), resources for the ship. 
**Eligibility [P]:** Send expedition requires **Pantalan built** only. No captain filter.

### C. "Collect all" vs continuous credit — **documentation conflict; wording rule needed**
| Source | What it says |
|---|---|
| SYS header "Conventions" line (line 6) | per-hour values "accrue continuously (processed per minute)" [V] |
| SYS §4 / §6 / §7, D12 §13, D14 §13 | production credited to the Palay balance; production before consumption each 5-minute step; storage overflow lost [V] |
| UI §2 | buildings show "ready" bubbles; Kingdom FAB "Collect all"; purpose "see the kingdom, collect, build" [V] |
| UI §22 tutorial steps 2 and 4 | "Collect first Palay (tap)"; Founders' Salvage card "Tap Collect" [V] |
| UI §25 welcome-back sheet | "resources gained … one **Collect** button" [V] |
| UI §23 | "Storage full" notification [V] |
Contradiction [V]: D14's finalized settlement subtracts consumption from production **inside each step**, so production cannot sit uncredited waiting for a tap without making starvation depend on tapping; the UI text implies a waiting step. The documents never state what "Collect all" collects: possible readings are (a) a cosmetic/acknowledge action over already-credited production, (b) collecting other ready items (expedition results, etc.), (c) a real production buffer (contradicts D14). Which is intended is **unresolved [U]**; D14 is the authority for credit.
**Recommended wording rules [P] (no mechanics change):**
- Spec: "Production is credited automatically to storage by 5-minute settlement. 'Collect all' and the welcome-back Collect button never change production credit and are not required to receive production."
- UI: "Collect all" label/tooltip: **"Collect everything that's ready"** (results, rewards, summaries); ready bubbles must not imply uncredited production; tutorial steps 2/4 reworded as acknowledging credited resources.
- Palay mission: progress counts gross Palayan production at the **credit step**, once per step (the 5-minute step is the unit; remainder carry per D14 §13F prevents double or lost credit), never changed by Claim or Collect.
Note: "processed per minute" in the SYS convention line differs from the finalized 5-minute step [V]; D14 §13 governs.

### D. Gift at the Ugnayan cap — **trigger closed; cap behaviour unresolved but irrelevant**
V: SYS §19 table: Gift costs Ginto 50 per point, +1 per 50 Ginto, "≤ +5/day/faction; ×1.5 if specialty"; "**Daily cap:** +15 Ugnayan/faction/day"; UI §15 gift uses an amount slider, "Meter shows projected ΔUgnayan before confirm", error text "Daily limit reached (+15)". Not documented [U]: whether a gift at/over the cap is blocked or clipped, whether Ginto is deducted when gain is 0, whether rejected transactions spend Ginto. The error text suggests blocking [I].
**Trigger [P]:** count **1 only when the gift is committed and Ginto is actually deducted**; 0 if rejected, blocked, or no Ginto spent. Whether the game accepts a capped gift is left to the unresolved diplomacy rule; no refund/cap behaviour invented.

## 3. Verified facts vs assumptions
| Verified | Assumption / inference | Unresolved |
|---|---|---|
| Hatol KL2 with Bulwagan (SYS §2); Royal Council listed under Bulwagan (SYS §5) | "hub or Bulwagan" = same screen via two routes | Hatol resolvable without Bulwagan; petition arrival before Bulwagan |
| Captain is a free pick; Mandaragat bonus only (SYS §22, UI §17); ship buildable in-screen (UI §17) | Any owned hero can captain | Conflict with army/advisor assignment |
| D14 credits production per 5-min step; UI shows Collect all/ready bubbles/tutorial Collect | Collect all is not a production prerequisite | What Collect all actually collects |
| Gift costs/limits and UI "Daily limit reached (+15)" | Capped gifts are blocked | Cap handling, Ginto on zero-gain gifts |

## 4. Recommended exact eligibility and trigger rules
- #5 Send expedition: Pantalan built; dispatch triggers; no captain filter.
- #6 Trade: Pantalan built (UI §16 Empty "Build the Pantalan to trade") [V]; trade executed.
- #7 Resolve Hatol: **Bulwagan built**; option confirmed and applied.
- #8 Envoy / #11 Gift: KL3 Diplomacy unlock (UI §15 Empty "Unlock at Kingdom Level 3") [V]; no building. Envoy dispatched; gift committed with Ginto deducted.
- #1 Collect Palay: Palayan built; gross credited production per 5-minute step.

## 5. Remaining approval checklist (only genuine user decisions)
1. Hatol: use the safe rule (Bulwagan built) now, or confirm Hatol is accessible without Bulwagan (then KL2)?
2. Approve the wording rule that production is credited automatically and "Collect all" never affects production (UI/spec alignment later).
(All other 15F checklist items stand unchanged.)

## 6. Exact wording changes required in Decision 15F (do not apply here)
1. §4 "Hatol [D/U]" paragraph and §5 row 7 eligibility: replace "Hatol accessible (KL2)" with "**Bulwagan built**"; delete the claim "KL2 is sufficient; a built Bulwagan is not required".
2. §4 minimum pool: "6–7" → "5 (Collect, Upgrade, Win, Aral, Summon) when Sanayan, Bulwagan, Pandayan and Pantalan are unbuilt; normally 6+".
3. §5 row 5: eligibility "Pantalan built; ship acquirable; any owned hero may captain (no documented restriction)"; §12/§13 remove the captain evidence gap.
4. §5 row 11 edge case: replace "if the game accepts and spends Ginto at the Ugnayan gain cap it counts" with "counts only when the gift is committed and Ginto is deducted; capped-gift handling is governed by the diplomacy rules".
5. §5 Palay note and §11: add the "Collect all"/production wording rules in §2C; checklist item 2 text updated to Bulwagan-built Hatol.

## 7. Is further investigation necessary?
No. The only open items are user decisions (checklist) and later documentation alignment; nothing else can be resolved from existing documents. Decision 15 remains awaiting user approval.
