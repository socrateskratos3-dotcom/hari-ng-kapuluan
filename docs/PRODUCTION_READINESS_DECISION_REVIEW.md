# Production Readiness Decision Review

**Status: REVIEW DOCUMENT — NOT A DECISION RECORD.** Nothing here approves a rule, navigation behavior or implementation phase. No specification, decision, Blueprint, prototype, production code or prior report was modified. Authorization C (implementation) is **not granted**.

Primary input: `docs/CONNECTED_PROTOTYPE_VALIDATION_AND_PRODUCTION_HANDOFF.md` (the "audit"; §4 = N1–N13, §8 = contracts 1–12, §10 = issues, §12 = approvals). Citations: `SYS` = `SYSTEMS_SPECIFICATION.md`, `BP` = `UI_UX_BLUEPRINT.md`, `18C` = `DECISION_18C_ARTIFACT_RELEASE_1_APPROVAL_RECORD.md`, `16F` = `DECISION_16F_TECH_STACK_APPROVAL_RECORD.md`. Line numbers are from the files as read in this session.

**Classes:** **A** already decided · **B** technical detail · **C** product decision required · **D** external verification · **E** deferred / not needed for next phase.
**Rule applied:** where my recommended default equals an approved document, no approval is requested. Tested prototype behavior is kept only where it does not contradict a document; it is not treated as canon.

## 1. Executive summary

- **41 distinct items** classified (audit contracts 1–12, N1–N13, responsive requirements, four visual defects, extra §12 items). Contract 5 (navigation) and contract 10 (responsive) are pointers to the N and R lists and are not double-counted.
- **A: 12 · B: 17 · C: 6 · D: 3 · E: 3.**
- **Only 5 product decisions are needed**, and only **one (scope/authorization)** is needed to begin the production foundation. The other four gate later phases (Campaign/Results navigation, Continue button, wounded/rounding rules, training increment).
- The foundation and core-economy phases are **not blocked by any missing contract**. The Battle engine is blocked only by C3 (wounded deployability and loss-rounding interpretation) — and only for canonical golden tests, since 18C already allows an isolated prototype treatment.
- **Corrections to the audit:** (a) audit contract 8 and defect D1 were over-cautious. Sagwan's requirement (Pantalan L1) is documented (SYS §14), and the "defeat grants nothing" rule is documented for Sweep (SYS §17 line 345). (b) The Blueprint specifies **tap on a hero card → Hero Profile** (BP §6 line 140); the prototype's bottom sheet is not in the Blueprint (N12).
- **Can the production foundation begin without changing any finalized decision? Yes** — it needs only Authorization C for that phase (and Authorization B was already used for the Decision 17 scaffold: `vite 8.4.4`, `typescript 7.1.2`, `vitest 5.1.2` are present in `package.json`; `src/core/{battle,economy,settlement}` exist but are empty).

## 2. The 12 missing contracts, classified

| # | Item | Current behavior / documented basis | Approved source | Why unresolved | Recommendation | Approval? | Blocks |
|---|---|---|---|---|---|---|---|
| C1 | Battle event log | Prototype Battle is static art + timer. Content is *derivable* from the documented per-round procedure (rounds, HP pool, losses, skills at rounds 2 and 6) | SYS §16 (lines 309–326); BP §12 Battle, BP §13 "round-by-round log (counters, skill effects)" | Data shape is an engineering artifact, never specified | **B.** Engineering defines the shape inside `core/battle`, derived only from SYS §16 outputs; document it as an implementation note | No | Battle UI replay; not foundation/economy/engine start |
| C2 | Battle result data | Results screen shows placeholders | SYS §16 (end rule, stars); BP §13 Info (rounds, HP %, wounded timer, first-clear tokens) | Same | **B.** Result carries only quantities SYS §16/§17 and BP §13 name; no new fields | No | Results UI, integration |
| C3 | Casualty / wounded reporting | Placeholders "—" | **Split documented:** 75% of lost become wounded, restored after 20 min (SYS line 307); loss formula floors with carried fractions (SYS §16 step 5) | (i) "carry fractions" rounding interpretation is not exact (18C placeholder #3); (ii) **whether wounded may fight during recovery is explicitly "Open (not decided)"** (SYS line 346; 18C placeholder #4) | **C.** Recommend keeping 18C's temporary treatments (isolated rounding function; wounded not deployable) *labeled assumptions* until you decide | **Yes** (before canonical golden tests / Army UI) | Battle engine golden tests, Army UI, Results UI numbers |
| C4 | Reward handoff; first vs repeat clear | Results shows Stage 2 first-clear rewards, "not credited" | **Decided:** first-clear formulas (SYS §17 line ~339); repeat = 40% only while shared allowance lasts, none at 0; defeat grants nothing (SYS lines 343–345, Decision 2 approved); idempotent single credit (BP §13 Loading/Error). **18C: Release 1 repeat clears grant nothing; Sweep/allowance deferred** | Repeat *drops* "Open (not decided)" (SYS line 346) | **A** for first-clear and allowance rules. Repeat drops stay **E** (deferred). Note: whether production Release 1 equals the 18C prototype scope is X1 | No (scope: X1) | Not foundation/economy; Results UI needs first-clear only |
| C5 | Navigation destinations | See §3 (N1–N13) | — | — | Pointer only; decisions consolidated in §7 | — | — |
| C6 | Stage names, enemy commander, enemy art | Placeholders; chapter name "Paglalatag" only (GAME_BIBLE §19) | SYS §16 worked example uses enemy commander attributes `12 + 2.5×stage` (confirm in SYS §18 before use) | No names/portraits documented | **E.** Use clearly labeled placeholders; never invent names | No | Nothing |
| C7 | Training quantity increment (UI) | Prototype: no stepper, "increment unspecified" | Training cost/time formula decided (SYS §14); BP §10 specifies +/– and a slider, **no step size** | Player-facing interaction value missing | **C.** Smallest decision: pick the step (or "slider only"). Core training math needs no increment | **Yes** (before Army UI) | Army/Troops UI only |
| C8 | Sagwan availability | Prototype shows "Pantalan L1 · UNCONFIRMED" | SYS §14: Sagwan requires **Pantalan L1**; 18C scope includes four troop types and Pantalan among the ten buildings; 18C defers only Sagwan *enemy* encounters | Audit label was cautious, not a real gap | **A.** Drop the "UNCONFIRMED" label in production; gate by Pantalan L1 | No | Nothing |
| C9 | Dangal icon; hero filters | Dangal chip uses a gem-like glyph; filters present | BP §6 line 137: filters Class/Faction/Rarity | Icon is art; Release 1 has one hero | **E.** Neutral placeholder icon (not a gem) until the art pass; filters low value with one hero | No | Nothing |
| C10 | Responsive rules | Fixed canvas scaled | BP line 12 (portrait, 320–430 dp, safe areas) | — | Pointer to §4 (R1–R8) | — | — |
| C11 | Determinism test infrastructure | None yet | SYS §16 ("mulberry32-style" seeded PRNG); 16F item 6 (deterministic battle tests); 18C placeholder #2 (PRNG draw order is prototype-defined) | Draw order unspecified | **B.** Define and document one draw order in code; mark "not canonical" per 18C until you approve it | No now; **later** approval before golden vectors are declared canonical (deferred) | Canonical golden tests only |
| C12 | Vitest version verification | `vitest 5.1.2` already in `package.json` (Decision 17 scaffold) | 16F item 6 ("subject to version verification") | Verification not yet done | **B.** Verify with `npm test` at the first approved phase; no new dependency | No | Nothing |

## 3. The 13 navigation discrepancies, classified

Legend: **Doc** = explicitly documented · **Inf** = inferred from existing flows · **Unspec** = not specified · **New** = would create new product behavior.

| # | Prototype behavior | What the documents say | Status | Class | Recommendation | Approval? | Blocks |
|---|---|---|---|---|---|---|---|
| N1 | Sanayan → Troops works; other buildings NOT IMPLEMENTED | Sanayan → Army Management (BP §2 line 103; BP §10 line 195). Screen name in BP is "Army Management"; the prototype's "Troops" is the training view | Doc (destination); other buildings Doc but out of phase | **A** | Route Sanayan → Army Mgmt (BP name). Other buildings follow their phases | No | Nothing |
| N2 | Heroes has "Back to Kingdom" → Home | Tab root: back = "press again to exit" toast (BP §1 line 66); no back arrow listed for BP §6 | Doc by general rule | **A** | Omit the on-screen back arrow; the tab bar is the route | No (only if you want to keep the arrow) | No |
| N3 | Troops Back → Home | "Previous screen" (BP §1); Army Mgmt entered from Sanayan *or* Battle Prep (BP §10) | Doc (rule), implementation open | **B** | Use a history stack, not a fixed target | No | No |
| N4 | Campaign has Back → Home | Tab root (BP §1) | Doc by general rule | **A** | Omit the arrow, as N2 | No | No |
| N5 | Continue FAB removed (your earlier instruction) | BP §11 line 205 lists Continue FAB; its target ("which stage?") is not defined | Doc (button) / Unspec (behavior) | **C** | Keep omitted for the first Campaign UI, per your earlier instruction | **Yes** (confirm omit vs. define) | Campaign UI polish only |
| N6 | Prep is full-screen; Close → Campaign | Prep is a **bottom sheet 85%** (BP §12 line 217); nav lists Campaign Map (line 221) | Doc | **A** | Build as a sheet; Close/back dismisses to Campaign | No | No |
| N7 | Edit Army inert | "→ Army Management" (BP §12 line 221) | Doc | **A** | Wire when Army Mgmt exists; return to Prep by history | No | No |
| N8 | Battle auto-advances after a timer to an end frame with a manual "Battle Results" button; Skip inert | "No input required. Pausing leaves via Skip" (BP §12 Battle). Skip's destination and any end-frame button are not stated; Results follows Battle (BP §13) | Unspec; end-frame button = **New** | **C** | Smallest: battle playback auto-advances to Results; Skip jumps to Results. No manual button | **Yes** (bundled with N9) | Results UI wiring |
| N9 | Only "Campaign Map" header link works on Results | Destinations listed: Campaign Map, Battle Prep, Army, Kingdom (BP §13 line 238); button→destination mapping not stated. "Campaign Map" header link is a prototype addition (**New**) | Doc (set) / Unspec (mapping) | **C** | Smallest mapping: Next Stage → next stage's Prep; Retry → same stage's Prep; Improve Army → Army Mgmt (names "Army" in BP); Home → Kingdom; Replay report → opens the log (BP §13 Interactions). The Campaign-Map link is dropped | **Yes** (bundled with N8) | Results UI wiring |
| N10 | Top-bar "⌂ Home" and Victory/Defeat demo strip | Not in the Blueprint | New (prototype tooling) | **B** | Do not ship | No | No |
| N11 | Tab bar on Home/Heroes/Campaign only | BP §1 defines five tabs and per-tab stacks (line 66); Battle/Results are full-screen (BP §13 Layout) | Inf | **B** | Tab bar on tab-stack screens (including Profile and Army Mgmt); hidden on Battle/Results; sheets overlay it | No | No |
| N12 | Tapping a hero opens a bottom sheet, then "View full profile" | **Tap → Hero Profile; long-press → quick compare** (BP §6 line 140); back closes a top sheet (BP §1) | Doc; the sheet is **New** | **A** | Tap goes straight to Profile. Do not carry the sheet; "no close control" becomes moot | No | No |
| N13 | "Start Battle" label | Button is **"Battle!"** (BP §12 line 217) | Doc | **A** | Use "Battle!" | No | No |

## 4. Responsive-layout recommendation (technical; no CSS changed)

Already decided (A): portrait only; supports **320–430 dp** wide; 16:9 to 20:9; safe-area insets; BP reference 360×800 dp (BP line 12); tablet/landscape out of scope (BP line 421). These are *recommendations*, not sourced rules, unless cited.

| # | Topic | Class | Recommendation |
|---|---|---|---|
| R1 | 320 px minimum | **A** | Real reflow, not scale-to-fit; no fixed-pixel absolute positioning for content; test at 320×640 |
| R2 | Reference viewport | **B** | BP says 360×800; the prototype/your brief says 390×844. Test at **both** plus 320; no document change requested |
| R3 | Wider phones (to 430) and above | **A/B** | Fluid to 430; beyond that, center a max-width column. Landscape locked/unsupported (BP: portrait only) |
| R4 | Scrolling | **B** | Fixed header/resource bar and tab bar; one scroll region per screen; internal scroll for lists (Heroes grid, Campaign map) |
| R5 | Safe areas | **A** | Apply `env(safe-area-inset-*)` to header, tab bar and sheets; verify on real devices (X5) |
| R6 | Bottom navigation | **B** | Fixed, five tabs, label truncation rules for 320, ≥44 px touch height (engineering target, unsourced) |
| R7 | Sheets / modals | **B** | Prep sheet max 85% (BP §12); internal scroll; dismiss by back, scrim tap and visible close; focus management |
| R8 | Battlefield and information density | **B** | Battlefield in an aspect-ratio box; text outside art; HP bars, round counter and skill banners in DOM; battle log collapses to the latest line below ~360 px; avoid text under ~11 px (unsourced target) |

No genuine player-facing decision is required here.

## 5. Visual defects

| # | Defect | Class | Disposition |
|---|---|---|---|
| V1 | Results demo strip overlaps footnote | **B (moot)** | The strip is prototype tooling (N10) and is not carried to production |
| V2 | Prep clips "Pamumuno" | **B** | Straightforward fix; solved by fluid layout/label wrap in production |
| V3 | Heroes sheet lacks a close control | **B (moot)** | The sheet is not in the Blueprint (N12) |
| V4 | Defeat text "Rewards are credited on victory…" | **B** | **Audit correction:** SYS §17 line 345 states "a defeat grants nothing and consumes nothing" (Sweep context); first-clear is defined by victory (line 343). Wording is reasonably supported; the "no first-clear rewards" phrase is inferred. Recommend copy that quotes the documented sentence. No product decision |

## 6. Approved decisions that already resolve outstanding questions

- **16F:** strict TypeScript, Vite, DOM UI, layered core, IndexedDB `BlobStore`, SHA-256 save generations, no backend, deterministic tests, clock port.
- **Decisions 12 and 14:** offline consumption (Option C) and starvation/settlement are finalized — **no open contract blocks core economy/settlement** (their "unresolved questions" §10/§11 were not reopened here; engineering should read them at that phase).
- **Decision 2:** Sweep allowance, 40% repeat rewards, shared 10/day bank 20 (deferred in 18C).
- **Decision 15 (daily missions):** finalized for 13 scope items but **deferred in 18C item 5**; no effect on the next phase.
- **18C:** Release 1 scope (Stages 1–4, Bagwis fixed, no Sweep/bosses/missions/heroes beyond commander) and its 12 placeholder treatments.
- **Blueprint/SYS items marked A in §§2–4** (C4, C8, N1, N2, N4, N6, N7, N12, N13, R1, R3, R5).

## 7. Product decisions requiring your approval (6 items, 5 decisions)

| Decision | Items | Needed before | Recommended answer |
|---|---|---|---|
| D-1 Authorization C for the first production phase, and confirmation that production scope = the 18C Release 1 scope (18C describes a *disposable* prototype; production scope is otherwise undefined) | X1 | **Foundation (the only item needed now)** | Authorize foundation + core economy/settlement; scope = 18C list |
| D-2 Battle exit and Results mapping | N8, N9 | Results UI wiring | Auto-advance to Results; Skip → Results; Next Stage → next Prep; Retry → same Prep; Improve Army → Army; Home → Kingdom |
| D-3 Continue button | N5 | Campaign UI | Omit for first release (your earlier instruction) |
| D-4 Wounded deployability and loss-rounding interpretation | C3 | Canonical battle golden tests / Army UI | Keep 18C temporary treatments, labeled "assumption" |
| D-5 Training quantity increment | C7 | Army UI | Choose a step or slider-only |

## 8. Technical details needing no approval

C1, C2, C11 (draw-order documentation), C12; N3, N10, N11; R2, R4, R6, R7, R8; V1–V4; X3. These are implementation choices within 16F's preserved flexibility (layout/names within layers, import-boundary method, UI approach) — **plain DOM; any runtime dependency would need approval** (CLAUDE.md, 16F §2).

## 9. External verification requirements (D)

| # | Item | Why unavailable here |
|---|---|---|
| X4 | Hosted Artifact interactivity | Viewer check fails ("not_alone"); only local Playwright was possible |
| X5 | Real-device safe areas, viewport units, keyboard/back behavior (R5, R7) | Needs physical/emulated Android devices |
| X6 | Low-end Android performance, WebView kill during save, storage eviction, Capacitor/Windows checks | 16F §2 lists these as accepted but unverified risks; Android persistence deferred |

## 10. Deferred items (E)

C6 (stage names, enemy commander art), C9 (Dangal icon, filters), X2 (3D/chibi asset pipeline — Decision 21 remains an unapproved proposal), repeat-clear drops, Sweep/allowance and missions (18C), PRNG draw order's *canonical* status (before golden vectors), other building screens (N1), and all other 18C-deferred features.

## 11. Recommended implementation sequence (recommendation only)

| Phase | Content | Contracts that block it |
|---|---|---|
| **P0 Foundation** | Verify the existing scaffold (`typecheck`, `test`, `build`); enforce layer import boundaries; `BlobStore`/clock ports; save-generation scaffolding per 16F | **None** (needs D-1) |
| **P1 Core economy & settlement** | Resources, buildings, population, offline settlement, starvation per Decisions 12/14; ArmyCap (SYS §4/§14); training math | None. 18C placeholders #6–#9 (bonuses, tradition, Kamalig L0, update order) must be kept as labeled, isolated assumptions |
| **P2 Battle engine** | SYS §16 simulator, seeded PRNG, formations, stars; internal event/result shapes (C1, C2) | C3 only for canonical golden tests; C11 for draw order |
| **P3 UI** | Shell, tab bar, safe areas, Home/Heroes/Profile/Army/Campaign first (N1–N4, N6, N7, N11–N13); Battle Prep sheet; Results last | Results UI needs C2, C3, C4(first-clear), D-2; Army UI needs C7; Campaign needs D-3 |
| **P4 Integration & verification** | Wire application commands to UI; full-flow tests; real-device checks (X4–X6) | Everything above; D items |

## 12. Final approval checklist

- [ ] **D-1** Authorize C for P0 + P1 and confirm production scope = 18C scope.
- [ ] **D-2** Approve the Battle-exit/Results mapping (N8, N9) — before Results UI.
- [ ] **D-3** Confirm Continue stays omitted (N5) — before Campaign UI.
- [ ] **D-4** Decide wounded deployability and loss-rounding treatment (C3) — before canonical battle tests.
- [ ] **D-5** Choose the training step (C7) — before Army UI.

Only D-1 is required to start. Everything else is either already decided or an engineering detail.
