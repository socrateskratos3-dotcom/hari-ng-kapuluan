# Decision 15K — Daily Mission Implementation-Readiness Audit

Investigation only. Nothing implemented; no file other than this report was created or modified. Labels: **V** verified · **M** missing (verified absent) · **A** assumption · **R** recommendation · **D** deferred.

## 1. Executive readiness verdict: **NOT READY to begin coding the daily mission system** (design is ready; the code base is not)
**Verified [V]:** a bounded search of the project working directory (`/home/user`, depth 3) finds **only `docs/`** — no source files, no JSON/config, no package manifest, no repository (`git` reports "not a git repository"). The documents state that nothing is implemented (SYS §31 "illustrative; not implemented"; D14 §13 "design requirements only"). Consequently **every "existing support" entry below is "none"**; the design documents are the only existing support. The scratchpad scripts used for earlier simulations are throwaway models, not game code.
The approved Decision 15 rules are specified clearly enough to implement, but they depend on infrastructure that must be built first (save/atomic write, ledger, clock/daily index, settlement, battle and action events). No engine, language, or platform stack is documented (SYS §27 mentions Android file/SQLite and web IndexedDB only) [V], so tooling choice is also a blocker.

## 2. Architecture and file/function references
| Area | Documented design [V] | Code that exists |
|---|---|---|
| Save/load | One JSON document, autosave 30 s / on committed transaction / on pause; 3 rolling backups; SHA-256 hash; `schemaVersion` + ordered migrations; load-failure recovery (SYS §27) | **None [M]** |
| Resource transactions | single `spend/earn(ledger)` with atomic validation (SYS §27); ledger with stable string IDs and UTC timestamps (SYS §29 item 3) | **None [M]** |
| Daily index / clock | `dayIndex`, `anchorOffset`, monotonic clock, `max(wall, lastSeenUtc)`, ≤ 1 reset/launch (SYS §27, D2 §9.2); save excerpt shows `sweep:{bank,dayIndex,anchorOffsetMin,lastSeenUtc}` (SYS §31) | **None [M]** |
| Missions | pool and tables SYS §24; illustrative `missions.json` (SYS §31); `missions: {}` placeholder | **None [M]** |
| Settlement | fixed 5-minute steps, `settleRemainderMs` (SYS §7, §27; D14 §13) | **None [M]** |
| Battle results/Sweep | pure `simulate(inputs, seed) → result` (SYS §29 item 1, §31); Sweep rules (SYS §17) | **None [M]** |
| Tokens | cap 999 (SYS §4) | **None [M]** |
| UI | screens specified (UI §2, §19, §24, §25) | **None [M]** |

## 3. 13-rule implementation matrix
(All "Existing support" = none; "Required work" is therefore create unless a design contract exists to follow.)
| # | Approved rule | Required work / dependencies | Risk | Test |
|---|---|---|---|---|
| 1 | Reuse D2 daily index | Create a single `dailyIndex(now)` provider shared by Sweep and missions; depends on clock service, `anchorOffsetMin`, `lastSeenUtc` in save | Two consumers computing the index differently; DST/offset drift; forward-jump double reset | Unit: tz change, rollback, forward jump, relaunch, same index for Sweep and missions |
| 2 | Five distinct eligible missions persisted per index | Create generator + persisted set; depends on eligibility, RNG, save | Re-draw on reload; fewer than 5 eligible | Unit: ≥ 5 eligible at earliest unlock, distinctness, persistence across load |
| 3 | Eligibility for all 12 | Create predicates over buildings/systems/KL; depends on building state, Diplomacy unlock, ship/Hatol access | Predicate drift from spec; Hatol access (D: Bulwagan built) | Table-driven test per mission and state |
| 4 | Triggers and increments | Create event bus + per-mission handlers; depends on actions emitting events (upgrade, training, dispatch, trade, Hatol, Aral, craft, gift, summon, battle, production credit) | Missing events, double delivery, wrong unit (gross vs net) | Per-trigger unit and replay tests |
| 5 | Claim = 20 points + 30 Ruler XP together | Create claim transaction; depends on ledger, Ruler XP system | Partial grant; double claim | Claim twice → once; crash mid-claim |
| 6 | Chests 20/40/60/80/100, once per index | Create chest state; depends on points; chest rewards via ledger | Re-claim after reset; threshold on claimed points only | Threshold boundaries; claim once |
| 7 | Auto-settle unclaimed missions + chests at reset | Create settlement routine; depends on 1, 5, 6, atomic save | Double grant, crash partial | Idempotency and crash-injection tests |
| 8 | Discard incomplete; no accumulation | Part of settlement | Accumulating multi-day sets | Several-days-away test |
| 9 | Gross Palay credit via 5-min settlement | Modify/create settlement to emit gross-production events; depends on D14 routine | Counting net instead of gross; double credit across remainder; overflow-clipped production | Compare event total vs gross production per step; split-session equivalence |
| 10 | "Collect everything that's ready" separate from production | Create UI action not touching production; contents deferred | Hidden coupling to production | UI test: pressing it changes no Palay credit |
| 11 | Sweep victories count, D2 unchanged | Emit one victory event per executed Sweep result; depends on Sweep implementation | Batch counted once; counted when unavailable | Batch of n wins → n events; 0 allowance → none |
| 12 | Gift = committed + Ginto deducted | Emit event inside the committed gift transaction; capped-gift handling deferred | Event on rejected gift | Reject/blocked gift → no event |
| 13 | Token overflow discarded above 999 | Create `min(amount, 999−balance)` grant path with warnings | Exceeding cap; silent loss | Cap boundary tests (998, 999) |
Common dependency for all: atomic save and ledger (§4A).

## 4. Critical technical risks
**A. Atomic reset and settlement.**
- Risk: granting rewards through the ledger and saving separately can duplicate or lose rewards on a crash; saving the new index before old rewards are applied loses them.
- Required property [R]: compute on an in-memory copy; commit all of {ledger entries, XP, claim flags, settled-index marker, new `dayIndex`, new set, `settleRemainderMs`} as **one state transition**; idempotent guard `dayIndex == current` → no-op.
- Technical options [R, not selected]: (1) single JSON write to a temp file then atomic rename + backup rotation; (2) SQLite transaction (Android) with the JSON as a row/blob; (3) IndexedDB single-object transaction (web); (4) write-ahead journal replayed on load. The mechanism is not specified in the documents [D].
- Backups: 3 rolling backups (SYS §27) rotate after a successful commit; restoring a backup re-opens an old state and replays settlement once against it — replay of spent rewards is an accepted limitation (SYS §27).
**B. Clock and daily index.** Missions must not hold their own clock: they call the same provider as Sweep. Rollback: `max(wall, lastSeenUtc)`; forward jump ≤ 1 reset per launch; time-zone change must not move the boundary (stored `anchorOffsetMin`). Consistent multi-reader requires the index be computed once per tick and passed to consumers [R]. D2's server rules (1)/(5) stay unimplemented (outside MVP).
**C. Progress events.** All 12 objectives need action events that do not exist. Duplicate delivery must be prevented with unique event ids per action (battle result, upgrade, batch, dispatch, trade, gift, petition, summon, production-credit step), stored or derivable so replay after a crash cannot double count. Sweep batches emit one event per victory. Gross Palay must be emitted by the settlement routine per step before consumption (D14 §13), clipped overflow excluded.
**D. Reward/save integrity.** Claim and chest claims must be flag + ledger entries in one transaction; token grant clamped at 999 with the credited amount reported to UI; settlement processes missions first then chests; missed days skipped.
**E. Pre-existing test-only hazards.** Eligibility depends on building states that do not yet exist; Hatol needs Bulwagan built (approved rule, access without Bulwagan undocumented).

## 5. Recommended implementation sequence [R]
1. **Prerequisite infrastructure (blockers):** choose engine/language/storage; project scaffold; save document with `schemaVersion`/migrations, atomic write, 3 backups, hash; single resource ledger; clock service with daily index; deterministic RNG utility. *Independent:* save, ledger, RNG, clock can be built in parallel; clock tests independent.
2. **5-minute settlement + `settleRemainderMs`** (depends on save, ledger, clock) — emits gross production events.
3. **Game events** from systems the missions observe (upgrade, training, expedition, trade, Hatol, Aral, craft, diplomacy, summon, campaign/Sweep) — each depends on its owning system; missions can be developed with stub events in parallel.
4. **Mission data and eligibility** (depends on building/system state; stub-able).
5. **Progress tracking** (depends on 3–4).
6. **Claim, points, chests, token cap path** (depends on ledger, Ruler XP system, token inventory).
7. **Daily reset settlement** (depends on 1, 5, 6 and atomic save).
8. **UI integration** (Missions screen, reset note, Claim/Claim all, token warnings, welcome-back sheet, "Collect everything that's ready").
9. **Migration/testing:** schema migration (`missions` default), crash-injection, clock fuzzing, event replay.

## 6. Required tests
Idempotent reset (repeat, crash before/after commit, backup restore); 5-mission draw distinctness/persistence/≥ 5 eligible; per-mission trigger tests including negative cases (rejected gift, defeat, unexecuted Sweep, cancellation); gross vs net Palay with split sessions and overflow; claim/chest single-grant; token 998/999/overflow; clock matrix (tz change, rollback, forward jump, relaunch, DST); schema migration from empty `missions`; UI text/behaviour checks per UI §19, §24, §25.

## 7. Deferred dependencies [D]
- Training cancellation/refund: affects mission 3 only by "cancellation keeps progress"; implementation can proceed but the refund path is undefined.
- Dangal overflow: no dependency for missions (chest gives 40 Dangal; overflow path undefined for that reward) — settlement must call a Dangal grant whose cap behaviour is unspecified.
- Contents of "Collect everything that's ready": UI action can ship as a stub that never touches production.
- Capped-gift behaviour: gift event must fire only on committed transactions; blocked/clipped logic belongs to diplomacy.
- Atomic-write mechanism: choice needed before settlement (step 7).
- Weekly/login/event resets: Missions screen tabs exist (UI §19) but those resets are undefined; leave tabs inactive or hidden.
- Hatol without Bulwagan: eligibility fixed to Bulwagan built; revisit only if later resolved.

## 8. Exact blockers before coding can begin
1. No codebase, engine, language or storage stack is chosen/documented.
2. No save system, ledger, clock/daily-index service or 5-minute settlement exists.
3. No battle/Sweep, building, training, expedition, trade, Hatol, Aral, craft, diplomacy or summon systems exist to emit mission events (stubs required).
4. Atomic write mechanism must be selected (options in §4A).
5. Ruler XP and token inventory systems do not exist.
6. Chest reward Dangal grants depend on the unresolved Dangal overflow rule.
**Conclusion:** coding of Decision 15 can start only after the prerequisite infrastructure (§5 steps 1–2) is built; the daily-mission logic itself can then be implemented with stub events. Implementation requires separate explicit authorization.
