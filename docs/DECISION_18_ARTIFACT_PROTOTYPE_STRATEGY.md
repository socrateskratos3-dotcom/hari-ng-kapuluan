# Decision 18 — Claude Artifact Prototype Strategy Investigation

Investigation only. No Artifact built or published; no production code, dependency, spec or decision changed.
Labels: **[V]** verified this session (Artifact guide/capability docs, or the project docs) · **[T]** assumption requiring testing · **[R]** recommendation.

## 1. Artifact capability assessment
**Platform facts [V]:** an Artifact is one HTML page (plain JS, inline CSS/data, up to 16 MiB) in a sandboxed frame under a content security policy. Scripts only inline or from allowed CDNs (cdnjs preferred); `fetch`/WebSocket to other hosts blocked; remote images blocked; no downloads, alert/confirm/prompt, or service workers; Web Workers from blob URLs work. `localStorage`/`sessionStorage`/IndexedDB exist **per viewer's browser only, may be missing or throw**, and the platform advises not to use them for state that must last. A republish **reloads open pages** (state must be re-registered via `claude.hot.snapshot/ready` or lost). Extra capabilities (`db`, `artifact`, `downloads`, `sample`…) exist but must be declared and may resolve `null`; I did not test any. There is **no trusted time** and no backend in the base page.
| Feature | Verdict |
|---|---|
| Multi-screen kingdom UI, responsive layout, resource displays, buildings/upgrades/timers, population/army, hero roster, daily-mission screen | **Reliable** (plain DOM/JS) |
| Deterministic battle simulation and settlement math | **Reliable** — pure JS; seeded PRNG works the same (determinism across browsers is assumed for integer/double math [T]) |
| Timers/production while page is open | Reliable; background tabs throttle timers → compute from timestamps, not tick counts (as D14 already requires) |
| Offline settlement | **Workaround**: needs a saved `lastSavedUtc` from storage; usable only if storage persists; test with a "simulate N hours away" button (testing aid, not a game feature) |
| Save/restore | **Workaround**: `localStorage` with try/catch + manual export/import via a text box (Copy button; file download needs the `downloads` capability [T]); `claude.hot` snapshot for republish reloads. Treat as non-durable |
| Larger data (20 stages, 20 heroes, items) | Reliable (inline JSON, or a data file if published from files) |
| Hash-verified generation ring, atomic writes, crash recovery | **Unsuitable / not meaningful** — belongs to production (D16F §3) |
| Trusted time, server, anti-cheat, Android/Capacitor behavior, Windows tooling verification | **Unsuitable**; production only |

## 2. Recommended prototype scope
**Include (first Artifact) [R]:**
1. Kingdom overview + navigation (tabs/screens).
2. Five resources (Palay, Kahoy, Bakal, Ginto, Dangal) with production.
3. The ten buildings (Bahay-Hari, Palayan, Kahuyan, Minahan, Pandayan, Pantalan, Kamalig, Tahanan, Sanayan, Bulwagan — SYS §5) with build/upgrade costs and timers per the SYS §5 formulas, KL gates, single builder queue, 80 % cancel refund.
4. Population/housing, Sanayan troop training, ArmyCap (D3), Founders' Salvage (D1).
5. Hero roster (starting H01, H02 at Stage 1) with leveling.
6. Campaign stages 1–20 with the deterministic battle simulator (SYS §16–§18) and Sweep rules (D2).
7. Daily missions per D15 using a **test clock** with a manual "advance to next day" control.
8. 5-minute settlement + offline simulation (D12/D14) driven by an injectable clock.
**Postpone:** expeditions/Pantalan trade/ships, Diplomacy, Hatol, Aral, Panawagan summon beyond the tutorial pull (unless specs complete), equipment crafting depth, heir events, story text, audio/art, animations. **Faithfulness rule:** any postponed system that missions reference (Expedition, Trade, Hatol, Envoy, Gift, Craft, Use Aral) is shown as *unavailable* and excluded by D15 eligibility rules — which already handle this (≥5 eligible missions exist at earliest unlock) — rather than faked. Document each omission on an in-page "Prototype limits" panel.

## 3. Recommended implementation approach [R]
One self-contained HTML file: (a) a **pure logic section** (no DOM; time and seed passed in; data tables as JSON constants copied from the specs with section references), (b) a thin **UI section**, (c) a **test panel** (`Run self-tests` button printing pass/fail). No frameworks (or at most one small CDN lib — avoid). Plain scripts, not minified. A dev-only "Prototype tools" drawer: advance clock, simulate offline hours, reset save, export/import save text. Build in stages (see §8) and publish only after each stage is self-tested.

## 4. Architecture separation [R]
- The Artifact is a **disposable validation prototype, never a source of truth**. Canon stays in `docs/` (SYS, decisions). Every formula in the Artifact cites its spec section in a comment; if the Artifact disagrees with the spec, the Artifact is wrong.
- **Transfer to production:** rewrite, don't paste. Logic functions (settlement, costs, battle, missions) are re-implemented in `src/core` as strict TypeScript against the specs, then validated with **golden vectors** exported from the Artifact's self-tests (inputs → expected outputs: costs by level, a 5-min settlement trace, seeded battle logs, mission progress sequences). Production tests assert the same vectors; mismatches are resolved against the spec, not the Artifact.
- **Rewrite rather than copy:** all UI (DOM structure differs), save code (production uses `BlobStore` ring), clock access (production uses adapters), content (production loads validated JSON in `src/content`). Only data tables and test vectors are reusable.

## 5. Testing strategy
| Area | In Artifact | Production |
|---|---|---|
| Resource calc, building cost/time (SYS §5 formulas), ArmyCap | Self-tests on pure functions with hand-checked values (e.g. Palayan L4→L5 example in SYS §5) | Vitest unit tests + shared vectors |
| Troop training, campaign progression, enemy scaling (§18 table) | Table-driven checks against the §18 stage table | Same |
| Battle | Seeded run repeatability (same seed ⇒ identical log); outcome sanity vs stage tables | Golden battle logs, property tests |
| Daily missions | Scripted event sequences with test clock; claim-once; chest thresholds; token 999 cap | Same + reset idempotency and crash tests |
| Offline settlement | "Away N hours" tool; split-session equivalence (one 8 h settle = many small settles); starvation cases (D14) | Same, plus clock rollback/forward |
| Save/load | Round-trip export/import; corrupt input rejected gracefully | Hash ring, migrations, fault injection — **production only** |
| Visual/responsive | Manual check in desktop and phone widths (and, if wanted, a Playwright screenshot of the published URL) | Playwright later |
Mathematical/simulation tests can run inside the Artifact; I can also run the same pure JS under Node here during development (no install needed) for faster iteration [R, T].

## 6. Limitations and risks
1. Non-durable save (per-browser; may throw) — progress can vanish; mitigate with export/import text.
2. A republish reloads the page; unsaved state is lost unless snapshotted.
3. No trusted time: all time rules testable only with an injected clock; real wall-clock behavior is the production concern.
4. Prototype drift: the Artifact may diverge from specs; mitigate with citations and golden vectors.
5. Size/complexity: one file for ten buildings + 20 stages + battle + missions grows large; keep code modular inside the file, and split data to a JSON file only if publishing from files is available.
6. Usage cost: each republish of a large file is expensive — prefer `edit_version` small edits after the first publish.
7. Accessibility/performance on phones: untested [T].
8. Two sources of logic (Artifact vs production) can mislead; mark the Artifact "PROTOTYPE — NOT CANON".

## 7. Specification gaps found (verified only where noted)
- **[V] Present:** building table and formulas (SYS §5), stage table and enemy scaling (§17–§18), Founders' Salvage, D2/D12/D14/D15 rules.
- **[T] Must be checked before building, not verified in this investigation:** complete hero roster stats and skill definitions (GAME_BIBLE lists 20 hero rows but numeric attribute/skill tables for all heroes were not re-verified); full battle-engine details (SYS §16) as a single executable ruleset; equipment tables; troop stat tables; mission target/progress numbers per mission type (D15 defines triggers/eligibility but target values come from the SYS §24 table).
- **[V] Known open design topics (not mechanics to invent):** training cancellation/refund, Dangal overflow, contents of "Collect everything that's ready", capped-gift behavior, weekly/login/event resets, Hatol without Bulwagan. The prototype must stub or hide these and say so.
- **[V] Earlier analysis scripts** (scratchpad battle/economy models) are exploratory, not canon, and must not be treated as the engine.

## 8. Recommended implementation sequence
1. Pre-check specs for the [T] gaps above (short audit, no changes).
2. Pure logic + self-tests: costs/timers, resources, population, ArmyCap.
3. Settlement (5-min, offline, starvation) with test clock.
4. Troops + Founders' Salvage + battle simulator + stages 1–20 + Sweep.
5. Heroes (roster, leveling).
6. Daily missions + reset (test clock).
7. UI shell: overview, buildings, army, heroes, campaign, missions; save/export/import; prototype tools.
8. Playtest, record discrepancies, export golden vectors for production.
Steps 2–6 are independent logic modules (parallelizable in principle); UI depends on them.

## 9. Estimated complexity
| Feature | Complexity |
|---|---|
| Navigation, resource display, responsive layout | Low |
| Buildings, upgrades, builder queue, timers | Medium |
| Population, troops, ArmyCap, Founders' Salvage | Medium |
| 5-min settlement, offline, starvation | Medium |
| Heroes (roster/leveling; skills/equipment deeper) | Medium → High |
| Battle simulator + 20 stages + Sweep | High |
| Daily missions + chests + reset | Medium |
| Save/export/import (non-durable) | Low–Medium |
| Overall single-file prototype | **High** (large but tractable if staged) |

## 10. Recommendation
**A Claude Artifact is suitable as a bounded, disposable validation prototype** for the core loop (buildings → resources → troops → battle → missions) and for checking formulas and pacing, provided it is staged, test-clock-driven, labeled non-canonical, and never treated as production. It is **not** suitable for validating persistence integrity, trusted time, Windows/Android behavior or security — those stay in the TypeScript/Vite project. Because the first Artifact would be large, **recommend a reduced first release** (stages 2–4 above: buildings, resources, settlement, troops, a few campaign battles, test clock) before adding heroes and missions, to conserve usage. [R]
Decisions needing your approval before building: (1) scope of first Artifact; (2) whether to include heroes/missions in release 1; (3) allow a short spec-gap audit (§8 step 1); (4) permit publishing a private Artifact; (5) accept non-durable save with export/import.
