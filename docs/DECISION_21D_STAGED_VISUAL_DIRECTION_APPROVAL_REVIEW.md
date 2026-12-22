# Decision 21D — Staged Visual Direction Approval Review

**Status: PROPOSAL — AWAITING USER REVIEW.** Review document only. **No Decision 21 item is approved by this document**, and no approval record exists. The three Decision 21 documents remain `PROPOSAL — AWAITING USER APPROVAL` and are unchanged. Decision 20 stays an unapproved proposal. Nothing here authorizes coding, assets, dependencies or any mechanic change.
Sources read: Decision 21 analysis, proposal and checklist (Revision 21C); SYS §16 (battle, line 311) and §29 (pure `simulate(inputs, seed) → result`, line 556); Decision 12 §13 (offline accounting, FINALIZED — Option C), Decision 14 §13 (settlement, FINALIZED), Decision 16F (architecture, FINALIZED). Evidence tags as before: DIR observed · OFF officially described · 3P third-party · GEN genre-convention assumption · ORIG original HARI choice · UNK unknown.

## A. Current proposed direction
A polished, illustrated, portrait-orientation kingdom-management RPG in original Dalisay (Liwayway Archipelago): interactive illustrated buildings, resource indicators with production/collection feedback, illustrated hero roster and profiles, campaign stage selection (Stages 1–4 in the slice), VS-style battle preparation, a visually presented deterministic battle, and a results screen with progression feedback.
| Element | Status |
|---|---|
| Portrait orientation; 2D painterly portraits; 3-column framed portrait-card roster (level, name bar, count line, sort, notification dots); VS versus screen with portrait tiles, emblem and one prominent action; dark framed panels | **Observed [DIR]** in 4 official store screenshots |
| Retainer recruitment/upgrade, alliances, trade, academy, offspring/marriage, building/army growth | Officially described [OFF] (not observed in UI; several not adopted) |
| Illustrated kingdom home with tappable buildings, resource bar, tabs, campaign map, results panel, building sheets | **Provisional genre conventions [GEN]** — not observed in the reference |
| Original Dalisay art, cultural identity, replay-driven battle visualization, rendering split | **Original HARI choices [ORIG]** |
Not adopted: Chinese setting/characters/costumes/assets, historical-figure heroes, judging, marriage/offspring, clan wars, Auto-hunt, Interim Buffs, new currencies/rewards/modes.

## B. Stage 1 — Overall product direction (proposed for approval)
**Items:** A1–A3 (overall direction, reference role, exclusions); B1 (provisional home); C1–C2 (roster, profile); D1–D2 (campaign map, VS battle-preparation presentation); E1–E2 (navigation, screen inventory); H3 (cultural-review process).
**Approval would establish:** (1) the confirmed reference is a presentation/structure *inspiration* only; (2) the product feels like an illustrated mobile RPG, not a dashboard; (3) the listed screens, their purposes and journey are the *design target* for later UI specification; (4) exclusions are binding on the direction; (5) a cultural-review step must precede final art for each faction/concept; (6) B1 is provisional and may be re-fitted to later captures.
**Approval would NOT establish or permit:** code, assets, dependencies, production implementation (Authorization C), mechanics/formula changes, a Hunt game mode, UI changes to canonical specs (those need a separate alignment authorization), or any Stage 2–4 approval.
**B2 remains conditional:** home-layout *fidelity* to the reference is unverified (no home screenshot was seen); optional captures could re-open B1's layout only.

## C. Stage 2 — Visual vertical slice (F1, F2)
**Slice target (proposal):** 1 illustrated kingdom home → 2 three interactive buildings (Sanayan, Palayan, Tahanan) → 3 resource-collection feedback → 4 troop training → 5 campaign Stages 1–4 → 6 VS battle preparation → 7 deterministic battle visualization → 8 results → 9 return to kingdom.
**F1** is the target. **F2** (dependence on Decision 20 outcomes) is unresolved: the slice touches tax (Pop/Ginto), Palay clamp/rates basis, mid-step completion and the tutorial instant-training allowance, all open in Decision 20.
**Minimum additional specifications before Stage 2 can be approved:**
1. Decision 20 either decided for these rules, or an explicit *isolation* statement (the slice shows core-computed values and hard-codes no rule from D20; temporary behaviors are labeled placeholders).
2. Slice rules list: which buildings/levels, starting state, which tutorial steps appear, whether tutorial instant training is included.
3. Hero scope (commander H01 Bagwis only per Decision 18C) and the stage/enemy source (Stages 1–4 tables).
4. A per-screen content spec (data bindings, states: loading/empty/locked) and acceptance criteria for "playable".
5. Persistence expectation (none vs. IndexedDB per 16F) and the offline-return presentation scope (D12/D14 finalized rules consumed as core outputs).
6. Art-asset list per element and a source decision (Stage 4) — or approval to use clearly labeled placeholders.
7. D3 replay contract (section F) accepted.
Approval of Stage 2 would approve the *scope document only*; it would not authorize building it.

## D. Stage 3 — Rendering implementation readiness (G1, G2)
Proposed (unchanged, from Decision 16F-compatible proposal): DOM/CSS for UI; Canvas 2D for scene rendering and effects; CSS for lightweight transitions; **PixiJS excluded** from the initial approved architecture. If the plan cannot be met, the response is a *separate architecture proposal*, not a silent change.
**Performance validation plan (no spike performed; no dependency installed):**
1. Define reference devices: one low-end and one mid-range Android phone (selection to be approved by the user).
2. Build a throwaway test scene later (requires separate authorization) matching the slice's maximum sprite count and layers.
3. Measure on-device, in the Capacitor WebView and in Chrome, over defined sessions (≥ 5 min per scene; transitions repeated ≥ 20 times).
4. Record results in a report; compare with the criteria below; decide go/no-go.
**Proposed acceptance criteria — RECOMMENDATIONS requiring user approval, not existing requirements; thresholds are illustrative starting points, not derived from evidence:**
| Area | Metric | Proposed criterion (to approve/adjust) |
|---|---|---|
| Frame-rate stability | Frames over the session | Median ≥ 30 fps and 1%-low ≥ 20 fps during home scene and battle |
| Memory | Peak JS heap + decoded image memory | Stays under a device-specific ceiling set after measuring, no monotonic growth over repeated scene transitions (leak check) |
| Scene transitions | Time to interactive after navigation | ≤ 1 s on the low-end device for cached scenes; no dropped input |
| Portrait responsiveness | Layout at 320–430 dp width, 16:9–20:9, safe areas, text scale 85–130% | No clipped or overlapping controls (matches UI §0) |
| Initial loading | Time to first interactive home | ≤ a budget set by the user (e.g., a few seconds on mid-range, cold start); initial payload cap to be set |
| Asset loading/caching | Per-screen lazy loading, cache hit behavior, offline availability | Second visit loads from cache; no blocking full-screen spinner for local data (UI §0.1) |
**Status:** G1 candidate; G2 needs research. No claim of feasibility on low-end Android is made.

## E. Stage 4 — Art and asset readiness (H1, H2)
Kept as separate workstreams; nothing selected or purchased.
| Workstream | Open questions |
|---|---|
| Original artwork production | commissioned vs in-house vs hybrid; style guide; brief per faction/class/building |
| Third-party asset sourcing | whether any is acceptable; provenance records |
| Licensing and commercial-use rights | per-asset license, attribution, redistribution inside APK, AI-generated art policy and rights |
| Font selection and licensing | display + body faces; script coverage (Filipino diacritics); bundling rights |
| Cultural and historical review | reviewers, scope per faction/costume/architecture/ornament, evidence tags H/I/C/M/F/V; H3 process (Stage 1) |
| Resolution, formats, optimization | target dp sizes and density buckets, WebP/AVIF/SVG, atlas strategy, size budgets (to be set from G2) |
H1 and H2 need decisions/research; they gate Stage 4 only (and any final art), not the Stage 1 direction.

## F. Critical technical clarification — D3 (battle presentation contract)
**Principle:** The core is the single source of truth. SYS §29 requires a pure `simulate(inputs, seed) → result`. The presentation layer **only replays** what the core returns.
**The visual layer must:**
- consume the already-resolved result and event log;
- display the recorded sequence faithfully;
- **never** independently calculate damage, casualties, survival, victory or stars;
- never alter the outcome (speed/skip change only playback timing);
- handle missing presentation data by degrading (generic animation, plain number text), **never by inventing gameplay events**.
**Minimum event-log fields for a faithful replay (requirement, not a specified design):**
- `schemaVersion`, `battleId`, `seed`, input snapshot hash (so a result can be re-verified in tests);
- per side: groups with `groupId`, troop tier/type, `startCount`;
- per round (1…≤10): `round`, per group `countStart`, `damageDealt`, `lossesTaken`, `countEnd` (post-loss), applied modifiers listed as labeled values (formation, commander, passive, round skill, morale) *only if the UI shows them*, active skill triggers (`skillId`, `side`, `round`), and each side's remaining HP pool/% for the HP bars;
- final: `outcome` (victory/defeat/round-limit), `stars`, survivors, wounded, dead per group, `roundsFought`, HP% remaining;
- rewards as already computed by the core (not a presentation concern).
**Gap check:** I did not find a defined event-log format in the specification. SYS §16 defines the rules and §29 requires a pure `simulate`, but I found no specified per-round output structure. The Artifact's prototype `fight` returns a result, but it is prototype-only and not evidence. **Therefore the fields above are a future technical specification requirement**; mapping details (group/formation → sprite groups) also remain to be specified. Whether SYS §16 loss rounding and PRNG draw order (both listed as deferred placeholders) affect the log is open; the log merely records what the core computes.
**Does not change** battle mechanics or canonical specifications.

## G. Checklist mapping (IDs preserved; none approved)
All "Current status" = **Not approved (proposal)**. "Prohibited" always includes: code, assets, dependencies, mechanic changes, and any later-stage approval unless stated.
| ID | Proposed stage | Evidence / dependency | Approval would authorize | Remains prohibited |
|---|---|---|---|---|
| A1 | 1 | User confirmation; OFF text; DIR screenshots | Reference recorded as inspiration | IP copying; fidelity claims |
| A2 | 1 | GEN/ORIG | Direction: illustrated mobile RPG | Implementation |
| A3 | 1 | OFF/DIR; MVP rules | Binding exclusions | Adding excluded features |
| B1 | 1 (provisional) | GEN, not observed | Home direction as provisional design target | Claim of reference fidelity; coding |
| B2 | Conditional (after captures) | UNK; screenshots needed | Fidelity re-fit of home layout | Treating layout as verified |
| C1 | 1 | DIR (roster) | Roster presentation direction | New rarity/attribute systems |
| C2 | 1 | GEN; existing hero data | Profile content scope | New attributes/currencies/bonuses |
| D1 | 1 | GEN; Stages 1–4 | Campaign map direction | New campaign rules |
| D2 | 1 | DIR (VS screen) | VS presentation for battle prep | Hunt mode, Auto-hunt, buffs |
| D3 | 3-prerequisite (technical spec) | §F contract; no log spec found | Replay contract as a requirement for a later spec | Any battle-rule change; UI-side calculation |
| E1 | 1 | GEN; UI §1 | Navigation/journey direction | Adding systems |
| E2 | 1 | GEN/DIR; UI blueprint | Screen inventory and priority | Spec/blueprint edits (separate) |
| F1 | 2 | ORIG; D18C scope | Slice scope as target | Building the slice |
| F2 | 2 | Decision 20 unresolved | D20 resolution or isolation rule | Hard-coding D20 rules |
| G1 | 3 | ORIG; 16F | Candidate rendering split | Stack change; implementation |
| G2 | 3 | UNK; needs spike/devices | Validation plan and criteria (if user-approved) | Running the spike without authorization |
| H1 | 4 | UNK | Art sourcing/licensing strategy | Selecting/buying assets |
| H2 | 4 | UNK | Font strategy | Selecting/buying fonts |
| H3 | 1 | ORIG | Cultural-review process | Final art production |

## H. Authorization boundaries
Separate and non-transferable: (1) visual direction approval (Stage 1); (2) vertical-slice scope approval (Stage 2); (3) rendering implementation approval (Stage 3); (4) asset production approval (Stage 4); (5) production implementation authorization (Authorization C). Approval of one stage is not permission to start another; approval of a visual concept never alters game mechanics. Finalized rules (Decisions 12, 14, 16, 18 and the others) are unchanged and are consumed by the presentation layer as core outputs.

## I. Blockers and open items
Decision 20 outcomes (for F2); D3 event-log spec; reference captures (for B2, optional); low-end device selection and measurement (G2); art sourcing/licensing and fonts (H1–H2); cultural-review reviewers (H3); Authorization C for any build.

## J. Suggested review responses
"Approve Stage 1 items A1–A3, B1, C1–C2, D1–D2, E1–E2, H3; keep B2 conditional; defer F, G and H1–H2." Unlisted items remain unapproved.
