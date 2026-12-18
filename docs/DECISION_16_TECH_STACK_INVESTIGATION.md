# Decision 16 — Game Technology Stack Investigation

**Status: INVESTIGATION / RECOMMENDATION — NOT APPROVED.** No project, code, config or package was created; no other file modified. Decisions 1–15 not reopened.
Labels: **[V]** verified this session from official/search sources · **[K]** from my background knowledge, not re-verified now (check before committing) · **[R]** recommendation · **[A]** assumption.

## 1. Requirements that drive the choice (from approved docs)
UI-heavy menu/management game (few real-time visuals); turn-based, seeded deterministic battles (pure `simulate(inputs, seed)`, SYS §16/§29); offline settlement in 5-min steps; single JSON save + backups + migrations (SYS §27); data-driven JSON content; Android first, web prototype early; solo/AI-assisted development on **Windows with Claude Code** (terminal/text-first workflow). No multiplayer or server in MVP.
Key insight [R]: this is mostly a **data/rules/UI application with light graphics**. The heaviest engineering risk is correctness (settlement, saves, rewards, determinism), which is engine-independent and best tested headless.

## 2. Candidate comparison
| Criterion | Godot 4 | Unity 6 | Defold | TypeScript web (Vite + DOM UI, optional PixiJS/Phaser) + Capacitor | Flutter / Kotlin native |
|---|---|---|---|---|---|
| UI-heavy 2D menus | Good (Control nodes) [K] | Heavy (UI Toolkit/uGUI) [K] | Weak built-in UI [K] | **Best** (HTML/CSS, lists, scroll, text) | Flutter good; Kotlin good Android-only |
| Android | Export supported (GDScript); C# Android experimental [V] | Strong [K] | Strong [K] | Via Capacitor (wraps web in Android WebView) [V workflow; known pitfalls reported, e.g. Phaser+Capacitor white-screen thread] | Native |
| Web deployment | GDScript web export works; **C# projects cannot export to web** in 4.x docs [V] | WebGL, large builds [K] | Good, small [K] | Native target | Flutter web OK; Kotlin none |
| Desktop dev/test | Editor on Windows | Editor on Windows | Editor | Browser + Node | Yes |
| Headless logic tests | Possible (GUT/GdUnit, headless run) [K]; less mature than JS tooling | NUnit EditMode tests [K] | Weak [K] | **Excellent** (Vitest/Node, no engine) | Good (Dart/Kotlin tests) |
| Deterministic sim | Own PRNG in script; fine | Own PRNG in C# | Lua; fine | Own seeded PRNG (mulberry32 already in SYS); plain integers/floats consistent | Fine |
| Persistence | `FileAccess`/JSON, user:// | files/JSON | files | IndexedDB (web); Capacitor Filesystem/Preferences (Android) [K] | files/SQLite |
| Asset/animation | Strong | Strongest | Good | CSS/Canvas/Pixi; manual | Limited |
| Build size | Web export of several MB+ [K]; APK moderate | Large | Small | Smallest | Small–moderate |
| License/cost | MIT, free for any use [V] | Personal free under US$200K revenue/funding; Pro above; runtime fee reported cancelled — **confirm on unity.com** [V, sources partly conflicting] | Free [K] | Free OSS (MIT-class) [K] | Free [K] |
| Learning curve | Moderate | Steep | Moderate | Low if TS known; Android Studio for APK | Moderate |
| Claude Code workflow | Scene/`.tscn`/`.tres` files are text but editor-centric; GDScript works, but visual wiring needs the editor | Prefab/scene YAML, editor-dependent; heavy | Editor-dependent | **Fully text/CLI: edit, test, run in one loop** | Text-based |
| Community/longevity | Large, growing | Largest | Smaller | Largest overall (web) | Large |

## 3. Assessment
- **Godot:** strongest engine candidate with GDScript; MIT [V]. Disadvantages for this project: editor-centric workflow, weaker headless-test ecosystem, C# cannot target web [V], so web prototype only via GDScript.
- **Unity:** overkill for a menu-driven 2D game; heavier builds and tooling; licensing terms have changed before (history of runtime-fee controversy [K]) — a long-term risk to weigh.
- **Defold:** lightweight and good for performance, but Lua and a small UI/library ecosystem make a UI-heavy management game slower to build.
- **TypeScript web + Capacitor:** best match for UI density, testing, Claude Code workflow, and web-first prototype. Trade-offs: WebView performance is lower than native engines (acceptable for this genre), Android packaging adds Android Studio/Gradle, and WebView-specific rendering pitfalls exist [V thread].
- **Flutter / native Kotlin:** viable; Kotlin is Android-only (no web), Flutter splits ecosystem; neither beats TS on headless testing plus web.

## 4. Architecture recommendation [R]
**Offline-first, pure logic core + thin presentation layer; no backend in MVP.** Not "all logic inside the engine"; not client-server (but "server-authoritative-ready" per SYS §29 via intent/command API).
```
core/        pure TS, no DOM/engine/time/random globals
  rules/       economy, settlement (5-min), population, daily index/clock math
  battle/      simulate(inputs, seed) → {result, log}
  missions/ rewards/ ledger/   transactions, claim, chests, token cap
  content/     schema validation of JSON content
  save/        (schema, migrations, serialization — pure functions)
platform/    adapters behind interfaces: Clock, Storage, Rng-seed source
ui/          DOM UI (screens per UI blueprint) calling core commands
data/        content JSON (buildings, heroes, troops, stages, missions, rewards)
tests/
```
- **Time:** core takes `now` as an argument (injected clock) — enables deterministic offline-settlement tests; adapter supplies wall clock, `anchorOffsetMin`, `lastSeenUtc`.
- **Transactions:** every state change via one `apply(command)` returning new state + ledger entries; reset/claim are atomic transitions of the whole state object (satisfies Decision 15 atomicity as a design property).
- **Battle:** pure function, seeded integer-friendly PRNG, event log output; golden-log tests.
- **Content:** JSON files validated at load (schema, id references, ranges) and in CI.
- **Future server:** commands/ledger already serializable; add later without rewrite. Trusted time would replace the Clock adapter only.

## 5. Technical foundations [R]
**Persistence:** one JSON document (as in SYS §27) with `schemaVersion`, ordered migration functions (v→v+1, each unit-tested with fixture saves), content hash, SHA-256 integrity. Write path: serialize → write to new slot → verify read-back/hash → promote; keep 3 rolling backups. Web: IndexedDB single-record transaction (atomic). Android: write temp file then rename in app-private storage via Capacitor Filesystem, or use SQLite single-row transaction [K — verify plugin atomicity guarantees at setup]. Load: verify hash → fall back to newest valid backup → recovery dialog. Honest limit: client-side saves are not tamper-proof.
**Time/settlement:** integer milliseconds; 5-min steps with `settleRemainderMs`; settlement loops are pure and reused for online ticks and offline catch-up so both paths are identical (split-session equivalence test). Client clock is untrusted; future trusted-time = optional server timestamp behind the Clock adapter.
**Battle engine:** mulberry32-class PRNG seeded per battle; no `Math.random`/`Date` in core (lint rule); results compared to stored golden logs.
**Content:** schema validation library optional; a small hand-written validator avoids a dependency.

## 6. Testing [R]
Vitest (Node, no browser) for unit/integration; fixtures for save migrations; property-style tests for settlement equivalence and idempotent reset; scripted "playthrough" tests driving commands through campaign stage 1–20 headlessly; Playwright (optional, later) for UI smoke tests; crash-injection tests via a fake Storage that fails mid-write.

## 7. Development workflow [R]
- Windows + Node.js LTS + npm (or pnpm), VS Code optional, Git. Android Studio only when first APK is needed (not before).
- Folder: repo root with `docs/` (existing), `src/core`, `src/platform`, `src/ui`, `data/`, `tests/`, `CLAUDE.md` (short rules: core purity, tests before merge, don't change canon/specs).
- Git: `main` always green; short feature branches; small commits; tag milestones; CI optional (GitHub Actions free tier) running `typecheck + lint + test`.
- Claude safety: core purity lint (no globals), tests required with every rule change, docs remain the source of truth (specs changed only by approved decisions), no committing secrets, no dependency additions without approval.
- Docs: continue DECISION_NN approval-record convention; add `docs/IMPLEMENTATION_NOTES.md` only when needed.
- External tools genuinely necessary: Node, Git, TypeScript, Vite, Vitest; later Capacitor + Android Studio. No paid services, no backend.

## 8. Risks and trade-offs
1. WebView performance/quirks on low-end Android (mitigate: DOM/CSS UI, minimal canvas; early device test).
2. Web storage can be evicted by browsers (mitigate: persistent-storage request, export/import save, native storage on Android).
3. Fewer built-in game features (tweens, particles, audio) than an engine; battle visuals must be built or add PixiJS later.
4. Dependency churn in JS ecosystem (mitigate: few dependencies, lockfile).
5. If heavy animation/3D-like polish becomes the priority, a Godot port of the UI layer is needed — core logic (plain TS) would need rewriting in GDScript, though content JSON and tests-as-spec carry over.
6. Google Play requirements (target API, signing) apply to any stack [K].

## 9. Complexity and learning curve [A]
Low–moderate if TypeScript is acceptable. Hardest parts are rules correctness (settlement, saves) and Android packaging, not the framework. Godot would add editor and GDScript learning; Unity the most.

## 10. Roadmap to first playable [R] (ordered, no dates)
0. Approval of stack; scaffold repo (Vite, TS, Vitest, lint), CLAUDE.md.
1. Core foundations: state model, ledger/`apply`, clock + daily index, save/load/backup/migration with tests.
2. 5-minute settlement + population/economy (D14) with offline-equivalence tests.
3. Content loader + validation; buildings, upgrades.
4. Battle engine + golden tests; stages 1–5.
5. Minimal DOM UI: kingdom screen, build, collect, battle.
6. Heroes/summon basics; campaign to 20 stages, Sweep (D2).
7. Daily missions per D15 on top of events; reset settlement.
8. Android wrap (Capacitor), device test; playable vertical slice.
Later: expeditions, diplomacy, Hatol, trade, polish.

## 11. Final recommendation
1. **Framework:** web-first stack — Vite + browser DOM UI; optional PixiJS only for battle/map visuals; Capacitor for Android.
2. **Language:** TypeScript (strict mode).
3. **Architecture:** offline-first, pure `core` module + platform adapters + thin UI; no server.
4. **Persistence:** versioned JSON document, atomic write/promote, 3 backups, SHA-256 integrity (IndexedDB web, app-private files/SQLite Android).
5. **Testing:** Vitest + golden battle logs + fixture migrations + crash-injecting fake storage; Playwright later.
6. **Environment:** Windows, Node LTS, Git, VS Code (optional), Claude Code; Android Studio later.
7. **Why over alternatives:** the game is UI/data-heavy with correctness-critical rules; TS gives the fastest headless test loop, native web prototype, and a fully text-based workflow for Claude Code, with no engine licensing exposure. **Closest alternative:** Godot 4 with GDScript (MIT [V]) if visual polish/animation becomes the priority; its web build works for GDScript, but C# does not export to web [V].
This is a recommendation, not an approved decision.

## 12. Decisions requiring your approval
1. Approve TypeScript + web-first + Capacitor as the stack (or choose Godot/other).
2. Approve "pure core module + adapters, no server in MVP".
3. Approve persistence approach and Vitest-based testing strategy.
4. Approve first-run scaffold authorization (separate from this decision).
5. Approve rule: no dependencies added without approval.
6. Before final approval I should re-verify [K] items (Defold, Capacitor storage atomicity, Unity current terms) if you want them treated as verified.

## Sources
- [Godot FAQ](https://docs.godotengine.org/en/4.5/about/faq.html) · [Godot features list (C# web limitation)](https://docs.godotengine.org/en/latest/about/list_of_features.html) · [Godot C# platform state](https://godotengine.org/article/platform-state-in-csharp-for-godot-4-2/)
- [Unity pricing updates](https://unity.com/products/pricing-updates)
- [Capacitor game development guide](https://www.capacitorjs.com/docs/guides/games) · [Phaser+Capacitor issue thread](https://phaser.discourse.group/t/phaser-3-capacitor-android-apk-white-screens-texture-rendering-failures-and-orientation-issues/15571)
