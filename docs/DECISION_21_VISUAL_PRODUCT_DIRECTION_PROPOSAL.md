# Decision 21 — Visual Product Direction Proposal (Revision 21C)

**Status: PROPOSAL — AWAITING USER APPROVAL.** Nothing here is approved, finalized or authorized. No mechanic, formula, rule or architecture is changed. Decision 20 remains an unapproved proposal; its open rules (tax, settlement edges, tutorial batch, etc.) are **not** resolved or hard-coded here. The Artifact stays a disposable mechanics-validation prototype; its text UI is not the target.
Reference: **Be The King: Judge Destiny / Palace Game (Chuang Cool Game)**, user-confirmed.
Evidence tags: **[DIR]** directly observed (4 official store screenshots viewed) · **[OFF]** officially described · **[3P]** third-party · **[GEN]** genre-convention assumption (not a reference fact) · **[ORIG]** original HARI design choice · **[UNK]** unknown.

## 1. Consolidated direction
A polished, illustrated, portrait, mobile-first kingdom-management RPG in the original Kingdom of Dalisay (Liwayway Archipelago): a scenic home the player taps, a portrait-card hero roster, a campaign map, a versus-style battle preparation, a readable battle and a clear results screen. It must not read as a dashboard.
- **Observed patterns used as inspiration [DIR]:** portrait orientation; 2D painterly portraits; 3-column framed portrait-card roster with level, name bar, count line, sort control and notification dots; versus screen (portrait tiles, VS emblem, one prominent action button); dark framed panels with a back arrow.
- **Provisional conventions [GEN]:** illustrated kingdom home with tappable buildings; persistent resource bar; bottom tab navigation (already in UI_UX_BLUEPRINT §1); campaign map; results panel. Layouts are to be re-fitted if captures arrive.
- **Not adopted:** Chinese setting/costumes/architecture/characters/assets, historical-figure heroes, judging cases, marriage/offspring, clan wars, Auto-hunt, Interim Buffs, any new consumable/currency/reward.

## 2. Player journey and navigation review
Kingdom home → (resource bar / production collect) → building panel → Heroes tab (roster → profile) → Army/troop training → Campaign tab (map → stage) → Battle preparation → Battle → Results → Kingdom home (or next stage).
Gap review (no mechanics added): (a) *Army/troop management* has no tab in the 5-tab bar; proposal: reach it from the Sanayan building and from battle preparation (blueprint §10 content, entry points only). (b) *Resource info* is a sheet from the resource bar. (c) *Offline-return summary* appears on entering home (existing UI §25). (d) After defeat, results offer retry/return, using existing outcomes only. (e) Locked screens (Council, Diplomacy, Trade, Missions beyond approved rules) show the standard Locked state. Structure judged intuitive; open point: whether missions need a home shortcut (depends on D15 scope).
Bottom tabs: Kingdom · Heroes · Campaign · Council · More (UI §1; Council/More mostly deferred).

## 3. Screen specifications (core journey; mobile 360×800 portrait, desktop = centered column ≈ 480 px over a decorative backdrop)
| # | Screen / evidence | Purpose & composition | Key UI & interactions | HARI systems | Entry → exit | Assets | Animation/feedback |
|---|---|---|---|---|---|---|---|
| 1 | **Kingdom home** [GEN] | Full-bleed Dalisay scene (river, stilt houses, terraces) with building hotspots; resource bar top; tabs bottom | Tap building; collect button; timer badges; ready markers | Production, storage, offline return (D12/D14 as finalized) | Launch/tabs → 2, 3, tabs | Layered background (4–5 layers), building sprites (Bahay-Hari, Palayan, Tahanan, Sanayan, Pantalan, Kamalig, tiered), icons | Idle ambience, collect pop (+n floating), construction progress |
| 2 | **Building panel** [GEN; frame style DIR] | Bottom sheet over scene: art, level, effect, cost chips, time, requirements | Upgrade, cancel, Get-more sheet | SYS §2 costs/times, KL gating | 1 → 1 | Building art, cost icons | Build start flash, progress bar |
| 3 | **Resources/kingdom info** [GEN] | Sheet from resource bar: stocks, rates, caps, Pop, food balance, army cap | Read-only | SYS §4, §7 (values shown as computed by core) | Bar → 1 | Icons | Counter tick |
| 4 | **Hero roster** [DIR] | 3-column grid of framed portrait cards | Tap card, sort, filter, count line | Hero collection | Heroes tab → 5 | Original portraits; frames per *existing* rarity/★ only; red dots only for real states (e.g., upgradable) | Card press, new-hero highlight |
| 5 | **Hero profile** [GEN; roster link DIR] | Large full-body illustration, name/class/level, attributes, skills, equipment (only if in approved scope), progression info | Level-up using existing rules; skill info | Attributes (Lakas, Liksi, Tatag, Talino, Pamumuno), skills | 4 → 4 | Full-body art per hero, class emblems | Subtle idle, level-up flash |
| 6 | **Troop training** [GEN] | Sanayan sheet: tier tiles, quantity, cost, queue | Train; tutorial instant case per D20 outcome | Training SYS §14 | 1/2 → 1 | Troop icons/sprites | Trained troops appear in a parade strip |
| 7 | **Campaign map** [GEN] | Illustrated Chapter 1 map, Stages 1–4 nodes (locked/cleared/stars) | Select node | Stage rules, first-clear rewards | Campaign tab → 8 | Map art, node states | Node unlock, star pop |
| 8 | **Battle preparation** [DIR versus pattern] | Left: player commander/army panel; right: enemy panel; centre VS emblem; battle info (stage, enemy N, power summary from core); prominent **Start** button | Select formation/troops (existing), Start | Army, formation, ArmyCap, enemy table | 7 → 9 | Original VS emblem, two panels, enemy portrait, banners | VS entrance, button pulse |
| 9 | **Battle** [GEN/ORIG] | Side-view stage with both armies as sprite groups; round counter; HP bars; ≤ existing skill (Sugod) banner | Speed / skip (presentation only) | Deterministic SYS §16–18 results *replayed*, never recomputed in UI | 8 → 10 | Backdrop, troop/enemy sprites, hit/skill effects | Advance/clash, damage numbers, round tick |
| 10 | **Results** [GEN] | Victory/defeat, ★, survivors, wounded, dead, existing first-clear rewards | Continue, Retry | Results and rewards as defined | 9 → 7 or 1 | Result panel, stars | Star reveal, reward count-up |
| 11 | Missions/daily [GEN] | List with claim | Claim | D15 rules only | — | Icons | Claim burst |
| 12 | Council/Diplomacy/Trade/Dynasty | Deferred (Locked state) | — | Deferred | — | Later | — |
| 13 | Player progression | Ruler profile (existing) | — | Existing | — | Frame | — |
| 14 | Settings (§21) | Standard DOM lists | — | — | — | None | — |
Battle visualization is presentation only: any visual mapping from rounds/troop counts to sprites must be derived from the core's result log; no new actions, phases or rewards.

## 4. Cultural and artistic identity
Setting: Liwayway Archipelago, Dalisay; architecture/environments precolonial Filipino and Southeast Asian inspired; five factions kept distinct (never merged; evidence tags H/I/C/M/F/V carried into the Codex). **Concepts requiring cultural review before final art:** each faction's costume, architecture and motifs; weaponry and armor per troop type; the Bahay-Hari/Tahanan/Pantalan building forms; woven-pattern UI ornament sources; hero designs; any ritual/spiritual imagery. No historical figures as MVP heroes; no Code of Kalantiaw.

## 5. Rendering and implementation approach (approved stack unchanged)
Approved: strict TypeScript, Vite, DOM UI, pure `core`, IndexedDB, Capacitor planned; PixiJS excluded.
| Responsibility | Proposed technology | Reasoning |
|---|---|---|
| Menus, panels, text, controls, responsive layout | DOM + CSS | Accessible, scalable text, simple; matches 16F |
| Kingdom/campaign/battle scenes | **Canvas 2D** layers (background parallax, building sprites, effects), or layered DOM images when static | No new dependency; hotspots via hit-testing or DOM overlay buttons (preferable for accessibility) |
| Light transitions | CSS transitions/animations; canvas for sprite sheets/particles | Cheap, GPU-composited |
| Images | WebP/AVIF/SVG assets, lazy loaded per screen, manifest in `content`/assets | Controls payload |
Implications: **Performance** — many animated sprites plus full-screen parallax may stress low-end Android WebViews; *unmeasured*, no budget claimed. **Maintainability** — a small in-house scene/sprite helper is needed (display list, animation clips, hit-test); risk of re-implementing engine features. **Asset loading** — screen-scoped preloading, texture atlases, cap on simultaneous sprite sheets; IndexedDB is for saves, not assets. **Boundary** — scene code lives in `ui`/`platform`, reads state via `application`, never inside `core`.
**Limitation statement:** canvas-2D likely suffices for the slice (a few hundred sprites, simple effects). If measured performance or effects needs fail, or rich VFX/shaders/3D are wanted, the right step is a **separate architecture proposal** (e.g., revisiting a WebGL renderer); this document does not make or presume it.

## 6. Smallest visual vertical slice (proposal only; not authorized)
| Element | Minimum art | Minimum UI | Minimum animation |
|---|---|---|---|
| 1. Home scene | 1 background in 3 layers | resource bar, tab bar stub | ambient drift (clouds/water) |
| 2. ≥3 buildings (Sanayan, Palayan, Tahanan) | 1 sprite each, 2 tiers (L1, upgraded) | building sheet | build progress, upgrade swap |
| 3. Resources & collection | 4 resource icons | collect button, floating +n | pop + counter tick |
| 4. Troop training | Bantay & Talim icons, 2 parade sprites each | training sheet | troops appear in strip |
| 5. Campaign Stages 1–4 | 1 map, 4 node states | map screen | node pulse, star pop |
| 6. Battle prep VS | VS emblem, 2 panels, commander H01 Bagwis portrait, 1 enemy portrait | prep screen | VS entrance |
| 7. Deterministic battle | 1 backdrop, 2 troop + 2 enemy sprite sets, 2 hit effects | round counter, HP bars | clash loop, damage numbers |
| 8. Results | panel, stars | results screen | star/reward reveal |
| 9. Return flow | — | button | transition to home with updated state |
Excluded: summons, other heroes, bosses, missions, diplomacy, trade, heirs, multiplayer, monetization, audio beyond placeholders. Prerequisites: Authorization C, art sourcing/budget decision, font choice, performance spike, and settlement of the Decision 20 rules the slice touches.

## 7. Sequence
Design tokens/UI kit + asset pipeline → home + interactive buildings + collection → troop training → campaign map → battle prep + battle + results → hero roster/profile → supporting systems → mobile polish.

## 8. Unresolved
Art sourcing (commissioned/AI/stock policy not decided), font licensing, low-end Android performance, cultural review process, orientation on desktop, additional reference captures (optional), Decision 20 outcomes.
