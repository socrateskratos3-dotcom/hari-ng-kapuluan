# Connected Prototype — Validation & Production Handoff Audit

**Status: AUDIT REPORT — NOT A DECISION. Nothing here approves a mechanic, navigation rule or implementation phase.**
No production code, spec, decision, Blueprint, prior Artifact or the prototype itself was modified.

Legend: **Verified** (observed in a test) · **Not tested** · **Assumed** · **Unspecified** (no documented rule) · **Recommended** (my suggestion, for your review).

## 1. Executive summary

- **Subject:** `HARI NG KAPULUAN — Connected Visual Prototype` (https://claude.ai/artifact/XS6fEwCBzWEyVf6XS7DwHe). **Verified scope of testing:** I tested a *local copy* of the same `index.html` (scratchpad `cp/index.html`, the file that was uploaded) with Playwright/Chromium. **The hosted Artifact was not loaded or tested; the Artifact viewer check has failed ("not_alone") throughout this project.** The prototype source lives only in the session scratchpad, not in the repository.
- **Result: PASS WITH FINDINGS.** 10 screens/states × 2 viewports = 20 combinations rendered. every interaction check in §3 passed at both viewports, 0 failed (after correcting two faulty selectors in my own test script, which were not prototype defects). No page errors, no horizontal overflow.
- **Most important finding:** the prototype is a **fixed 390×844 canvas scaled by CSS transform**, not a reflowing responsive layout. At 320×640 it renders at ~71 % scale (text ~7 px). "Responsive to smaller phones" is satisfied only as scale-to-fit. True 320 px reflow is **untested and not demonstrated**; production must define responsive rules.
- **No gameplay logic found** (see §5): no combat, HP, casualty, star, reward, resource or save calculation; no `Math.random`, `Date`, `localStorage` or IndexedDB use in the engine or screen code.
- **Production readiness: BLOCKED** pending contracts in §8 and your authorization (Authorization C has not been granted).

## 2. Screen-by-screen responsive results

Method: each screen opened via the prototype's router (`__go`, a test shortcut; reachability by real clicks is in §3). Checks: document `scrollWidth`, phone frame bounds, text-clipping heuristic (`scrollWidth > clientWidth` on leaf elements), bottom-nav position, plus visual inspection of screenshots (a 5×2 montage at 320; the 390 set was inspected from the same script's screenshots only for Home/Results earlier, **not every 390 screenshot individually viewed**).

| # | Screen | 390×844 | 320×640 |
|---|---|---|---|
| 1 | Home | No overflow. Tab bar visible. Footnote sits tight above tab bar. | No overflow. Same; building labels readable but small. |
| 2 | Heroes | No overflow. Filter chip row cut at right edge (Faction/Rarity) — presumably horizontal scroll (**not tested**). Roster grid cut at bottom (internal scroll **not tested**). | Same, more cut. |
| 2b | Heroes sheet (Bagwis) | Bottom sheet fully visible above tab bar; "View full profile" at y 725–768 of 844. **No explicit close control or dismiss method found/tested.** | Fits; button at y 551–583 of 640. |
| 3 | Profile | No overflow; no tab bar (back arrow only). | No overflow. |
| 4 | Troops | No overflow; no tab bar. Counter-cycle line and notes small. | No overflow; notes ~7 px. |
| 5 | Campaign | No overflow; tab bar visible; stage panel readable. | No overflow; chapter tabs tight. |
| 6 | Battle Prep | No overflow. **Defect P1:** "Pamumuno" stat label flagged as clipped. | Same P1. Army footnote lines ("ILLUSTRATIVE…", "Release 1 availability UNCONFIRMED") appear tight/near-overlapping the troop cards (visual, low confidence). |
| 7 | Battle | No overflow. Composition shows both armies, banner and log; controls at bottom. | Same, scaled; log/footnote small. |
| 8 | Battle end frame | No overflow; "Battle Results" button visible. | Same. |
| 9 | Results — Victory | No overflow. **Defect R1:** demo strip overlaps bottom footnote (text cut at "…is the only"). | Same R1. |
| 10 | Results — Defeat | Same R1. | Same R1. |

Not tested in any viewport: real scrolling behavior, touch gestures, keyboard/focus, Android back, landscape, viewports between 320 and 390 or larger than 390 (the frame scales up to 1.4×).
Frame note: with the 38 px prototype bar, 390×844 renders at ~0.95 scale, so even the "reference" viewport is not 1:1.

## 3. Navigation and interaction test matrix (Playwright clicks, both viewports)

**Tested and passed (real click, resulting state verified):**
Home: Heroes tab → Heroes; Campaign tab → Campaign; Kingdom tab (from Heroes and Campaign) → Home; Kingdom tab on Home stays Home; Council tab → "NOT IMPLEMENTED" toast, stays; Pandayan → toast, stays; Sanayan → Troops; Home button → Home.
Heroes: Bagwis card → sheet opens; View full profile → Profile; Profile tabs Gear/Story/Skills (selected tab verified); Profile back → Heroes; Back to Kingdom → Home; Campaign tab → Campaign.
Troops: Talim selection (panel title changes); Back → Home.
Campaign: Stage 1 and Stage 2 selection (panel text changes); Stage 2 → Battle Preparation; Stage 1 panel button stays on Campaign (inert).
Prep: Pader selection (pressed state); Close → Campaign; Start Battle → Battle.
Battle: auto-transition to end frame; end-frame "Battle Results" → Victory.
Results: Victory↔Defeat demo toggle; Campaign Map link → Campaign.

**Disabled/inert by design, click attempted, state unchanged (verified):** Troops "Train at Sanayan" (disabled attribute checked, not clicked); Stage 3 (locked) button; Prep Sibat and Edit Army (Edit Army toast "NOT IMPLEMENTED" verified); Battle Skip, 1×, 2×, 4×; Victory: Next Stage, Replay report, Home; Defeat: Improve Army, Retry, Replay report, Home.
Caveats: the inert checks were made with programmatic `click()` where the button is natively `disabled` (Playwright cannot click those), so "no navigation" is verified, but the toast text for those was **not** verified (only Edit Army's toast was). Stage 4 and Stage 5 buttons were **not** individually clicked (same mechanism as Stage 3 — assumed).

**Tested and failed:** none in the prototype. (Two of my own selectors were wrong in the first pass; corrected and rerun.)

**Not tested:** hosted Artifact; Heroes sheet dismissal; Heroes filter/sort/Rarity/Faction controls; Summon (shown locked); Campaign chapter tabs and node taps beyond Stages 1–3; Profile carousel arrows; Troops cards other than Talim; Sibat/Hanay click behavior beyond Pader; browser Back button / URL hash (the prototype does not use hash routing, so reload returns to Home — **observed by design, not by test**); Android back; repeated rapid navigation; timer cleanup on leaving Battle mid-run.
**Timer:** code constant is 1.6 s (log line change) and 3.4 s (end frame). A run measured 2.13 s from the end of the inert-click phase to the end frame; the exact 3.4 s from Start Battle was **not independently stopwatch-measured**.

## 4. Navigation specification discrepancies (Blueprint)

Blueprint facts used: §1 back behavior ("close top sheet → previous screen → at tab root 'press again to exit' toast; tabs keep own stack"); §2 Kingdom navigation row; §8 Hero Profile (Buttons include Back, no destination); §10 Army Mgmt ("From Kingdom (Sanayan) or Battle Prep"); §11 Campaign ("→ Battle Prep; → Story dialog", Continue FAB); §12 Prep ("→ Army Management; → Battle; → Campaign Map"); §12 Battle ("Pausing leaves via Skip"); §13 Results ("→ Campaign Map; → Battle Prep; → Army; → Kingdom").

| # | Area | Existing behavior | Spec says | Unspecified | Recommended resolution (for review) |
|---|---|---|---|---|---|
| N1 | Kingdom destinations | Only Sanayan → Troops works; other buildings, Council, More = NOT IMPLEMENTED | Sanayan → Army Mgmt (§10); other building destinations are in §2/§5 and were not exercised | Building screens other than Sanayan, Council/More hubs | Keep NOT IMPLEMENTED until their phases; confirm "Troops" = Blueprint "Army Management" naming. |
| N2 | Heroes back | In-screen "Back to Kingdom" → Home | Heroes is a tab root; back = exit toast (§1) | Whether a tab root has an on-screen back arrow | Decide: remove on-screen back (tab bar covers it) or define it. |
| N3 | Troops back | Back → Home (labelled "destination unspecified" in the UI) | Army Mgmt is reached from Sanayan **or** Battle Prep; back = previous screen (§1) | Back target when entered from Prep (Edit Army is inert, so unreachable today) | Use a history stack, not a fixed target. |
| N4 | Campaign back | Back chevron → Home; also tab bar | Campaign is a tab root (§1) | Same as N2 | As N2. |
| N5 | Campaign Continue | Removed (per your earlier revision) | §11 lists a Continue FAB | Whether Continue is in Release 1 | Record the deviation explicitly in the production spec. |
| N6 | Prep presentation & Close | Full screen; Close → Campaign | §12: bottom sheet 85 %; nav includes Campaign Map | Close vs. sheet-dismiss semantics | Match §12 (sheet) in production, or record a decision for full-screen. Close → Campaign is consistent. |
| N7 | Prep → Army | Edit Army inert | §12: → Army Management | — | Wire in the army phase. |
| N8 | Battle exit | Presentation timer, then an end frame with a "Battle Results" button; Skip inert | §12: no input required; pausing leaves via Skip | What Skip navigates to; whether an end frame or a manual button exists | Define: auto-advance vs. button; Skip → Results directly (**Recommended**, not specified). |
| N9 | Results destinations | Only "Campaign Map" link works; Next Stage/Retry/Improve Army/Replay/Home inert | §13: → Campaign Map, Battle Prep, Army, Kingdom | Next Stage target (Prep of next stage vs. Map); Retry → Prep or straight to Battle; Improve Army → Army | Define each; **Recommended:** Next Stage → next stage's Prep, Retry → same Prep, Improve Army → Army Mgmt, Home → Kingdom. |
| N10 | Home button / demo toggle | Top-bar "⌂ Home" and Victory/Defeat strip | Not in Blueprint | — | Prototype-only devices; must not ship. |
| N11 | Bottom nav on sub-screens | Tab bar shown on Home, Heroes, Campaign only | §1 defines five tabs | Which sub-screens keep the tab bar | Define per screen. |
| N12 | Heroes sheet | Opens on card tap; no visible close | §1: back closes top sheet | Dismiss gestures | Define dismiss (back, scrim tap, handle swipe). |
| N13 | Prep labels | "Start Battle" | §12 button is "**Battle!**" | Final copy | Use spec copy or record the change. |

## 5. Data-integrity findings

Limited code inspection: `engine.js` (full), plus targeted greps of `screens.js` (no exhaustive read of the reused screen logic classes).

| Check | Result |
|---|---|
| Resource values `—` | **Verified** placeholder on all headers (visual); no numeric resource values found in the targeted greps. |
| 80-troop army | **Verified** shown as 40 Bantay + 40 Talim, labeled "ILLUSTRATIVE — not a player save". Values are hard-coded in screen data (**assumed** static; no mutation seen when Talim selected in Troops). |
| ArmyCap 240 | **Verified** on screen: "80 / 240 ArmyCap", formula "150 + 5×8 + 50×1 (Pamumuno 8, Sanayan L1)". Formula is SYS-documented; **Sanayan L1 is an illustrative assumption**. The Prep "within cap" badge appears static (**assumed**; not tested by changing inputs — no input can change it). |
| Stage 2 enemy | **Verified** on Prep and Battle: 165 troops, ×1.05, mix 40/40/20/0 (matches SYS §18 as read earlier this session). Enemy commander shown as "not documented". |
| Outcomes/stars | **Verified** labeled placeholder/illustrative; star icons are outlines with "none granted here". |
| Rewards | **Verified** labeled "Not credited by this mockup"; reward amounts are SYS §17 first-clear formula results for Stage 2 (Palay 110, Kahoy 110, Ginto 140, Aral Small ×2, 1 Panawagan Token). |
| Victory/Defeat | **Verified** only a labeled demo strip ("DEMO CONTROL, not a real outcome"). |
| 3.4 s transition | Presentation-only timers in `engine.js` (`go('battle')`); no state is read or written. |
| Damage/casualty/HP/victory/star/reward calculation | **None found** in `engine.js`; none seen in targeted greps. HP bar fills are static placeholders (**assumed** — bar widths not individually traced). |
| Save | **Verified** none: no storage API in `engine.js` or `screens.js`; reload resets to Home. |

**Findings of potentially misleading content (not fixed):**
- **D1 (low):** Defeat panel copy "Rewards are credited on victory. A defeat grants no first-clear rewards" states a rule I have **not** verified in SYS/Blueprint; may read as documented behavior. Location: Defeat screen, Rewards card.
- **D2 (low):** Victory shows "Wounded return 20 min" (Blueprint §13 documents the timer) beside placeholder "—" casualties; reads as documented, which is acceptable, but Wounded is not a Release 1 behavior decision (18C item 4 #4: wounded deployability is an unresolved assumption).
- **D3 (low):** Troops screen shows Tier 1 per-unit costs/time (SYS §14). Documented, but display of a cost with no ±stepper could suggest a supported training flow; mitigated by the disabled Train button and the "increment unspecified" note.

## 6. Gameplay boundaries confirmed

**Verified:** only five resources (no gems) — *but* the Home chip row and some screens use a fifth chip whose glyph is a pink diamond for **Dangal**; it is not a gem currency, though the glyph resembles one (**recommend** a distinct glyph); 20-slot roster with Bagwis the only recruited hero; Stages 1–4 only, Stage 5 shown as not playable with the exact "FUTURE CONTENT — OUTSIDE RELEASE 1 PROTOTYPE" note; Recommended Commander Level labeled advisory; Sibat shown as "Requires Kingdom Level 2" (SYS §15); no Sweep/missions/equipment actions work; Summon locked; no real save.

## 7. Production architecture alignment

**A. Approved architecture (Decision 16F, CLAUDE.md):** strict TypeScript; Vite; DOM-based UI (PixiJS excluded); pure `core` separated from `application`, `infrastructure`, `platform`, `ui`, `content`, tests; inward-only dependencies; IndexedDB via a shared `BlobStore` abstraction; versioned JSON, SHA-256-verified recoverable save generations (last valid never overwritten, three previous retained, recovery mode if none valid; hash detects corruption, not tampering); no MVP backend; Capacitor is the *planned* Android path with Android persistence deferred; Vitest *proposed, subject to version verification*; time passed into core, clock adapter in the platform; offline settlement consistent with Decisions 2, 12, 14.
Alignment: the prototype is a throwaway single-file HTML page; it demonstrates **no** architecture and its template engine (`DCLogic` shim, string-templated DOM) must **not** be carried into production.

**B. Approved game rules:** per Decision 18C (FINALIZED Release 1 scope): Stages 1–4, fixed commander H01 Bagwis (L1, ★1, SYS §9 attributes, Sugod), Sugod level 1 is a **temporary assumption**; 12 placeholder treatments (PRNG draw order, loss rounding, wounded deployability, repeat-clear drops, ruler bonuses, Founding Tradition, Kamalig L0, population order, tier restrictions, commander skill level, daily clocks) are **prototype-only, not canon**; deferred: hero progression, summons, equipment, missions, Sweep, bosses. Decisions 20 and 21 series remain **proposals** and are not used here. I did not re-derive the SYS rules in this audit beyond the facts quoted in §5.

**C./D.** see §8, §9.

## 8. Missing contracts and dependencies (Unspecified; no schemas proposed)

1. **Battle event log** — what the Battle screen replays: needs at minimum a defined representation of rounds, HP-pool changes, per-group losses, counters, skill activations, end reason (names only; structure for you to decide).
2. **Battle result data** — hand-off from core to Results (outcome, rounds, HP remaining, stars inputs).
3. **Per-troop survivor / wounded / casualty reporting** — the Results table needs these; wounded split rule and loss rounding are placeholder items #3/#4 in 18C.
4. **Reward handoff and first-clear vs. repeat-clear** — repeat clears grant nothing under 18C placeholder #5; idempotent single credit is in Blueprint §13; Defeat reward copy unverified (D1).
5. **Navigation destinations** in §4 (N1–N13), history stack semantics, and sheet-vs-screen presentation for Prep.
6. **Stage names / enemy commander / Stage 1–4 enemy art** — not documented; currently placeholders.
7. **Training quantity increment and time handling** (±stepper removed because unspecified).
8. **Sagwan availability** in Release 1 (UNCONFIRMED; Pantalan L1 dependency).
9. **Dangal icon**, hero faction/rarity filter definitions in production.
10. **Responsive rules** for 320–430 px and tablets; fixed-canvas scaling is not a production approach.
11. **Test infrastructure** for battle determinism depends on items 1–3 and the PRNG order (18C #2).
12. Vitest version verification (16F) still outstanding.

## 9. Visual asset and UI implementation requirements

- **Screens/components:** Home dashboard; Heroes roster + hero sheet; Profile (Skills/Gear/Story tabs); Troops/Army Management; Campaign map; Battle Prep (sheet); Battle; Battle Results; shared top bar with resource chips, back control, bottom tab bar, toast, bottom sheet, progress/mix bars, stat chips, formation selector, locked/disabled state styles, "PROTOTYPE — NOT CANON" banner.
- **Reusable elements:** resource chip (5 types), stat chip, troop card, hero card (recruited/locked), stage node (cleared/current/locked/boss), formation button (selected/locked), banner, primary/secondary/disabled button.
- **Art — all current art is vector placeholder:** hero portraits (Bagwis and silhouettes), troop portraits, chibi battlefield figures and environment, Home scene, campaign map, Victory/Defeat banners. The Blueprint calls for 3D stage with chibi units and a 3D turntable for heroes — **not delivered**; the prototype uses 2D vector chibi illustrations. Production needs asset pipeline decisions (3D vs. pre-rendered; Decision 21 is unapproved).
- **Responsive requirements:** a reflowing layout; minimum readable type (prototype 320 view yields ~7 px); safe-area insets; tap-target sizes (not measured).

## 10. Prioritized issues

| ID | Severity | Issue |
|---|---|---|
| H1 | High (handoff) | Fixed-canvas scaling is not responsive; 320 px reflow undemonstrated, small text at 71 %. |
| H2 | High (handoff) | Battle event-log, result, casualty and reward contracts undefined (§8). |
| M1 | Medium | Navigation rules N2, N3, N4, N8, N9, N11, N12 unspecified. |
| M2 | Medium | Prep presented full-screen; Blueprint says 85 % sheet; CTA copy differs. |
| M3 | Medium | Heroes sheet has no visible/tested dismissal. |
| L1 | Low | R1: demo strip overlaps Results footnote (both viewports). |
| L2 | Low | P1: "Pamumuno" label clipped on Prep (both viewports). |
| L3 | Low | Heroes filter row / grid cut at edge (scroll untested). |
| L4 | Low | D1 Defeat reward wording unverified; D2/D3 context notes. |
| L5 | Low | Dangal glyph resembles a gem. |
| L6 | Low | Prep footnote lines tight near army cards at 320 (visual, low confidence). |
| L7 | Low | No hash routing/deep links; reload returns Home (prototype behavior). |

Recommended corrections for L1–L3 and L5 are cosmetic edits to the prototype; **none was made**.

## 11. Recommended next implementation phase (Recommended, not decided)

A *documentation-first* step before code: (1) you decide N1–N13 and the missing contracts in §8; (2) record them in a decision document; (3) on Authorization C, begin with `core` + tests only (ArmyCap, resource/settlement already specified; battle resolution after contracts 1–3), then `application` use cases, then `ui` screens against the approved navigation. Keep placeholder register items flagged. Defer art production until Decision 21 status is resolved.

## 12. Items requiring your approval

1. Authorization C (production implementation) — **not granted**.
2. Resolution of each navigation discrepancy N1–N13.
3. Battle event-log, battle-result, casualty and reward-handoff contracts.
4. Wounded-troop deployability and repeat-clear reward treatment beyond Release 1 placeholders.
5. Responsive layout targets (minimum width, scaling policy).
6. Visual direction/asset pipeline (Decision 21 proposals unapproved).
7. Whether to correct prototype defects L1–L3, L5 (cosmetic) and/or archive the prototype source into the repository.
8. Whether Defeat reward copy (D1) should be removed or sourced.
9. Vitest version verification (16F).

## Test provenance

Playwright (preinstalled Chromium) against the local `index.html`; scripts and screenshots are in the session scratchpad (`cp/a.cjs`, `cp/m.cjs`, `cp/sh.cjs`), not committed. No dependencies installed.
