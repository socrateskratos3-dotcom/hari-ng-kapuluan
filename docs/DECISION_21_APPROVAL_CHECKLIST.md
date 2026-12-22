# Decision 21 — Approval Checklist (Revision 21C)

**Status: PROPOSAL — AWAITING USER APPROVAL.** No item is approved. Preparing this approves nothing; no approval record exists. Items are independent. "Ready now" = can be approved on existing evidence; "Needs work" = needs further evidence, research or implementation-readiness before approval. Reference: Be The King: Judge Destiny (user-confirmed); viewed evidence = 4 official store screenshots + store text. Later files change only after separate authorization.

| # | Decision | Evidence class | Recommendation | Consequences | Later files | Readiness |
|---|---|---|---|---|---|---|
| **A. Overall direction** |
| A1 | Record the confirmed reference as primary product/presentation reference (inspiration only, no content copied) | User confirmation; OFF text; DIR screenshots | Approve | Fixes direction; no IP use | UI_UX_BLUEPRINT note | Ready now |
| A2 | Overall direction: polished illustrated mobile kingdom RPG, not a dashboard; original Dalisay identity | GEN/ORIG | Approve | Drives art/UI scope | UI_UX_BLUEPRINT | Ready now |
| A3 | Exclusions: Chinese setting/assets, historical-figure heroes, judging, marriage/offspring, clan wars, Auto-hunt, Interim Buffs, new currencies/rewards | OFF/DIR; MVP rules | Approve | Prevents scope creep | — | Ready now |
| **B. Kingdom/home** |
| B1 | Provisional illustrated home with tappable buildings, resource bar, visual collection feedback | **GEN** (not observed) | Approve as provisional | May be re-fitted to captures | UI §2 | Ready now (provisional) |
| B2 | Reference-fidelity of home layout | UNK | Await captures (optional) | Higher fidelity | — | Needs evidence |
| **C. Roster and profile** |
| C1 | 3-column framed portrait-card roster (level, name, sort, filter, real-state dots; frames only from existing rarity/★) | **DIR** | Approve | Original art only | UI §6 | Ready now |
| C2 | Hero profile content: portrait, class, level, attributes, skills, equipment if in scope, progression (no new attributes/currencies) | GEN | Approve | Equipment shown only if approved scope | UI §8–9 | Ready now |
| **D. Campaign and battle** |
| D1 | Campaign map for Stages 1–4 | GEN | Approve | — | UI §11 | Ready now |
| D2 | Battle prep uses VS composition (Hunt as visual reference only; not a mode) | **DIR** | Approve | No Hunt mode, auto-hunt or buffs | UI §12 | Ready now |
| D3 | Battle presentation replays deterministic results; results screen shows existing outcomes only | ORIG | Approve | Visual mapping spec needed | UI §12–13 | Needs implementation-readiness (log→visual mapping) |
| **E. Navigation/architecture** |
| E1 | Journey and 5-tab structure; troop management reached via Sanayan/battle prep | GEN; UI §1 | Approve | Deferred tabs show Locked | UI §1, §10 | Ready now |
| E2 | 14-screen inventory and priority order | GEN/DIR | Approve | — | UI_UX_BLUEPRINT | Ready now |
| **F. Vertical slice** |
| F1 | Slice scope (9 elements, §6) as a target | ORIG | Approve as target only | Needs Authorization C, art, perf spike | src/* later | Ready as target; build needs more |
| F2 | Slice dependency on Decision 20 outcomes | — | Resolve D20 first for touched rules | Rules not hard-coded meanwhile | — | Needs D20 decision |
| **G. Rendering within the approved stack** |
| G1 | DOM/CSS for UI; Canvas 2D for scenes/effects; CSS for light transitions; PixiJS excluded | ORIG; 16F | Approve as candidate division | Failure → separate architecture proposal | 16F unchanged; src/ui | Candidate; Needs performance evidence |
| G2 | Low-end Android performance budget | UNK | Spike before commitment | — | — | Needs research |
| **H. Art production** |
| H1 | Art sourcing strategy (commissioned / generated / hybrid) and licensing | UNK | Decide separately | Cost, legality | Art spec | Needs decision |
| H2 | Font selection and licensing | UNK | Decide separately | — | Art spec | Needs research |
| H3 | Cultural review process per faction before final art | ORIG | Approve process | Delays art finalization | Art spec | Ready now (process) |
Unlisted items stay unapproved. No Authorization C granted.
