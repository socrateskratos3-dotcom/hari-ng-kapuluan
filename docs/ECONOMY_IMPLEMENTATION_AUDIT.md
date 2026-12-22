# Economy Implementation Audit (Targeted)

**Status: INVESTIGATION ONLY — no production code, specification, decision or test was modified; no rule selected.** Subject: Phase A/B (`docs/PRODUCTION_IMPLEMENTATION_REPORT.md`).
**Evidence tags:** **[CT]** confirmed by code and tests in the repo · **[CP]** confirmed by a probe I ran against the real code in a scratch directory outside the repo (`…/scratchpad/audit/probe.test.ts`, not committed; no existing test covers it) · **[SPEC]** confirmed by approved specifications · **[INF]** inferred, not explicitly specified · **[UNV]** unverified.
`SYS` = `SYSTEMS_SPECIFICATION.md`.

## 1. Executive summary

| # | Topic | Verdict |
|---|---|---|
| 1 | Kamalig L0 cap | **Specification gap.** No authoritative value is derivable; one reading (cap 1,500) is natural but inferred. Needs your decision (3 options, §2). |
| 2 | Cap vs net-Palay ordering | Implementation matches Decision 14 wherever the spec speaks. The spec is **silent** on caps in settlement; the implementation adds a final clamp. One **latent defect**: stock already above a cap is clipped down. |
| 3 | Tail growth partial step | **Valid technical implementation**, deterministic, error ≤ ~0.25 population; needs a one-line clarification only if you want it documented as canon. |
| 4 | `clockChangeFlag` | **Unresolved state-management requirement**; UI evidence leans to a dismissible notification, but nothing is specified. |
| 5 | Persistence | Core logic is tested against an in-memory store only. **Two confirmed defects** (concurrent saves overwrite a generation; prune failure rejects a successful save) and two code-reading risks in the IndexedDB adapter. |
| 6 | Formula discrepancies | Formulas authoritative; both table values are documentation errors/rounding. No rule change. |

**New defects found: 5** (2 persistence-confirmed, 1 latent cap clipping, 2 adapter risks unverified by test). None changes an approved gameplay rule.

## 2. Kamalig Level 0

**Facts**
- Fresh state has Kamalig L0: SYS §5 "Starting state: Bahay-Hari L1, Palayan L1, Kahuyan L1, Tahanan L1; Kamalig/Sanayan buildable immediately" **[SPEC]**; `src/content/economy/rules.ts` `start.buildings.kamalig = 0` **[CT]**.
- SYS §4 line 110: `Cap = 1,500 (base, Palay/Kahoy/Bakal/Ginto) + KamaligBonus`, `KamaligBonus = 1,000 × 1.35^(L−1)` with examples only for L1, L5, L10 **[SPEC]**. The expression at L0 would give 740.7, but the examples start at L1, and no text says the formula holds for L0 **[INF]**.
- Decisions 9 and 10 only repeat the formula (`DECISION_9…md` line 19, `DECISION_10…md` line 18); Decisions 12, 13, 14 never mention a cap in settlement. `DECISION_18A…md` line 15 classifies the L0 cap as **PARTIAL ("Reading 'bonus 0' is an inference")**; 18B #8 and 18C #8: "Do not guess" **[SPEC]**.
- Offline cap `8 h + 0.5 h × KamaligL` is defined for L0 (= 8 h) **[SPEC by formula; L0 use INF]**; the code already handles it.
- Behavior today: `settle()` throws `UndefinedRuleError` for a fresh game **[CT: `settlement.test.ts`; CP: P1 `settleKingdom(createNewSaveDocument(...))` → `UndefinedRuleError`]**.

**Conclusion:** an authoritative L0 cap **cannot** be derived. The natural reading (base 1,500 + bonus 0) is an inference already flagged as such in Decision 18A.

**Gameplay context [computed, INF]:** starting stocks are 500/300/100/200; Palay nets about +70/h and Kahoy +70/h, so a 1,500 cap binds only after roughly 11–17 h of unspent accumulation; the 8 h L0 offline window (≈ 560–720 production) cannot overflow it by itself. The L0-vs-L1 difference (1,500 vs 2,500) therefore matters mainly for a player who delays building Kamalig.

| Option | What it is | Changes an approved rule? | Save/settlement implications | Notes |
|---|---|---|---|---|
| **A (recommended)** | Cap at L0 = 1,500 (KamaligBonus = 0 when no Kamalig) | **No** — completes an undefined point consistently with "base 1,500 + bonus" | No schema change; `storageCap` returns 1,500 for L0; later Kamalig L1 raises to 2,500 (never lowers a stored value) | Matches 18A's reading and the value 18A listed for tests |
| B | Extend the formula to L0 (≈ 2,240.7) | No, but extends a formula beyond its stated examples | Same; L0 cap would exceed the base value the spec names | Makes building Kamalig L1 add only ≈ 260 |
| C | Change the starting state so Kamalig starts at L1 | **Yes** — alters SYS §5 starting state and the "Kamalig buildable" tutorial | Fresh game would settle without special handling | Also changes early economy; not recommended |
| (D) | Keep refusing to settle at L0 | No | Fresh game cannot settle | Current behavior; not viable for production |

I did not select or implement any option.

## 3. Storage cap and net-Palay ordering

Code: `src/core/settlement/settle.ts` `economyStep` (lines ~40–62) **[CT]**.
Current order per credited step: (1) Kahoy/Bakal/Ginto/Dangal: `min(cap, stock + p·dt)`; (2) Palay: `net = P + (p−c)·dt`, then `P' = snap(min(cap, net))`; (3) `starving = P' == 0 && p_palay < c`; (4) decline if starving, else growth if `P' > 0` and `Pop < cap`.

| Question | Finding |
|---|---|
| Production before consumption as a net amount (D14 §13.1 B; SYS §4, §7) | **Matches** [SPEC; CT: net-order test p = c from Palay 0 → no starvation, population constant]. D14A §6 evidence table also matches cases "reaches 0 within step", "production restores within step", "exact equal P=0". |
| Starvation = Palay 0 **and** production < consumption, ends as Palay > 0 | Matches; evaluated on step-end `P'` per D14A §6, `epsilon 1e-6` per D14A §6 **[SPEC (evidence record)]**. A step that exhausts Palay mid-step is flagged for the whole step (D14A §2 accepts the 5-minute bias). |
| Storage cap in settlement | **Not specified** anywhere in Decisions 12–14; D14 §13.4 records the simulations as "single resource…" (no cap). SYS §4 states only "overflow lost; production stops at cap" **[SPEC]**. |
| How the cap combines with net Palay | **Unspecified.** Implementation: clamp the net result. Alternative reading ("clip production first, then subtract consumption") differs only while Palay is at the cap with `p > c`: current keeps the cap; the alternative sits at `cap − c·dt`. **Probe P3:** at Palay 2,500 (cap) and Pop 130, current = 2,500.0; alternative = 2,497.83 (difference ≤ one step of consumption, ≈ 2.2). Neither affects starvation (starvation needs `P' = 0`) **[CP]**. |
| Where the implementation could differ from the spec | Only the at-cap case above, and **latent defect L-1:** stock already above the cap is **clipped down** by `Math.min(cap, …)` (Kahoy 3,000 → 2,500 and Palay 3,000 → 2,500 after one step; **probe P2 [CP]**). This destroys resources the spec never says to remove. It cannot occur today (no `earn`, B-2 open), but any future reward credit that exceeds the cap would be silently erased by the next settlement. |

**Recommendation (technical, no new rule):** never reduce a stock that is already above the cap (`max(current, min(cap, …))` per resource) — it also leaves the overflow rule for rewards to your later decision. Document the at-cap clamp as an implementation note; ask for confirmation only if you want the alternative reading.

## 4. Real-time growth and partial steps

Code: `settle()` tail handling: whole 5-minute growth-only steps, then one exact partial step (`settle.ts` bottom) **[CT]**.

- D14 §13.1 A: fixed 5-minute steps, remainder carried; D: growth real time. D12 §13.1 6: growth continues in real time **[SPEC]**. None states the stepping of post-window growth **[INF: silent]**.
- D14A §1 compared two partial-step policies for the *economy* stream, "prorate" (≤ 0.4 Pop spread across splits) and "carry" (exact); D14 §13 adopted **carry** for that stream. The tail uses a **prorate** step but only once per absence, so no split inconsistency arises **[INF]**.
- **Determinism [CT/CP]:** pure function of `(state, elapsed, credited)`. **Probe P7 [CP]** (Pop 60, tail only): 3 min → +0.09; 5 min → +0.15; 7 min → +0.21015; 10 min → +0.3004 — monotone, near-linear. Worst-case partial-step contribution ≈ `max(1, 3%·Pop)·(5/60)` ≈ **0.25 population** at Pop ≤ 100.
- **Remainder handling:** the credited-stream remainder is not consumed by the tail; the carried remainder (< 5 min of economy time) is applied by the next settlement, so economy time and growth are neither lost nor double counted (growth for the remainder span is applied once, in the next economy steps) **[INF, by code reading]**.
- **Test gap [UNV]:** split-equivalence tests use `credited = elapsed` only; no test targets the tail partial step or a window/tail boundary mid-step.

**Recommendation:** valid technical implementation. Add two tests (tail partial-step boundary; sum of two absences) and record the choice in the spec at the next alignment pass; no approval required unless you want exact "fixed 5-minute steps" applied literally to the tail (then the partial step would be carried instead, a small change).

## 5. `clockChangeFlag` lifecycle

All references in `src/`: written `false` in `createNewSaveDocument`; set `true` in `settleKingdom` on a backward clock; validated as boolean in `parseSaveDocument`; stored in the save envelope. **Nothing reads it and nothing clears it** **[CT]**. No migration touches it (schema v1 includes it).
Documents: SYS §27 line 526 "0 offline credit and a clock-change flag" **[SPEC]**; D14 §13.1 G identical; D14B §6 line 58 notes that the UI message is tied to timers, not settlement **[SPEC (evidence)]**; UI Blueprint error table line 401: "Device time changed; timers adjusted." (backward clock: no offline credit until real time catches up) with an **OK** action **[SPEC]**; D13 §5(b) lists the wording mismatch as unresolved; D14 §13.5 defers it to "a future technical decision". UI §25 Welcome-back sheet does not mention the flag **[SPEC]**.

**Classification:** not a permanent historical record (no text calls for history); the UI row with an **OK** button suggests a **dismissible notification [INF]**; no clearing, persistence or re-raise rule is written. → **Unresolved state-management requirement.** Practical consequence today: the flag stays `true` after one backward clock forever (nothing in this phase consumes it, so no gameplay effect). Open questions for the future UI phase: who clears it (OK tap?), and whether a repeated backward clock re-raises it. No rule invented.

## 6. IndexedDB / persistence verification matrix

Tests: `src/tests/unit/save-generations.test.ts` against `MemoryBlobStore`. The IndexedDB adapter (`src/platform/web/indexeddb-blob-store.ts`) has **no repository test**; it was smoke-tested once in Chromium/Linux (scratch, success path only) in the prior phase.

| Behavior | Status |
|---|---|
| Generation ordering (new key, monotonic, never reuse) | **[CT]** sequential saves. **Defect S-1 [CP P4]:** two concurrent `save()` calls both returned generation 1 — one overwrote the other (`keys()` then `put()` is not serialized). SYS §27 autosaves on every transaction and every 30 s, so concurrency is plausible. |
| Read-after-write verification | **[CT]** passes the success path; **[CP P5]** a store that truncates the written value → save rejects "Save verification failed", previous generation still loads (corrupt gen 2 stays as an invalid key, load reports `invalidSkipped 1`). |
| Corrupt newest → fallback | **[CT]** |
| Retention of latest + 3 previous valid | **[CT]** (7 saves → 4 keys); corrupt-newest-then-save keeps older valid **[CT]** |
| Newer schema refused and file kept | **[CT]** |
| No valid generation → `recovery_required`, data untouched | **[CT]** |
| Migrations ordered, missing step errors | **[CT]** |
| `put` throws (quota/IO) | **[CP P5]** save rejects; prior generation intact and loadable. Not in repo tests. |
| Prune failure | **Defect S-2 [CP P6]:** if `delete` throws after a successful, verified put, `save()` rejects although the new generation is stored (5 keys). Callers could treat a good save as failed. |
| IDB transaction completion/errors | **[UNV]** adapter `put`/`delete` wait only for `oncomplete`/`onerror`; **no `onabort` handler** — a commit-time abort (e.g. quota) may leave the promise pending (inferred from the IndexedDB event model, not reproduced). **[UNV]** the cached open promise is never reset after a failed open, so one failure makes every later call fail; no `onblocked`/`onversionchange` handling. |
| Crash/kill during a save, eviction, Android WebView, Windows | **[UNV] — no failure-mode test exists; crash safety is not claimed.** |
| `crypto.subtle` availability (insecure contexts) | **[UNV]** |

**Smallest useful automated test set to add (recommended; not added):**
1. Fault-injecting `BlobStore` wrapper: (a) `put` throws, (b) `put` stores truncated data, (c) `delete` throws — assert the previous generation always loads and `save()` semantics (S-2).
2. Concurrent-save test (`Promise.all` of two saves → distinct generations) — currently **fails** (S-1).
3. A shared `BlobStore` contract suite (`get/put/delete/keys` ordering and prefix) run against `MemoryBlobStore` now and the IndexedDB adapter later.
4. IndexedDB adapter test in a real environment: needs either `fake-indexeddb` (**new dev dependency — requires your approval**) or a browser runner; otherwise keep it a manual Chromium check.

## 7. Formula discrepancies

| Item | Spec statement | Formula result | Evidence |
|---|---|---|---|
| Kamalig bonus L5 | SYS §4 line 110: "L5 3,323" | `1000×1.35⁴ = 3,321.5` | The formula is stated as the rule, and L1 (1,000) matches exactly. L10 "14,900" vs computed 14,893.7 is visibly rounded to hundreds, so the parentheticals are illustrative. 3,323 matches no rounding of 3,321.5 (likely typo). Same figures repeat in `DECISION_18A…md` line 113 (copied). |
| Housing (Hari + Tahanan at the same level) L10 | SYS §7: "L10 617" | `40+10×10 + 80×1.22⁹ = 618.99` | L1 (130) and L5 (267.2) match exactly, so the formula and parameters are consistent; 617 appears to be an arithmetic slip (≈ −0.3 %). D14B uses 617 as the late-game cap in its examples (population rows from 617); those are illustrations, not rules. |

**Conclusion [SPEC/INF]:** formulas are authoritative; both table values are documentation errors (typo and arithmetic). Tests assert the formulas (`economy-rates.test.ts`: L5 ≈ 267, L10 Kamalig via formula; the 617 and 3,323 values are not asserted). **Correction path:** a documentation-only erratum in a separately authorized spec-alignment step (SYS §4 and §7; copies in 18A/D14B noted as non-normative). No code change.

## 8. Exact implementation defects

| ID | Location | Defect | Evidence | Rule change? |
|---|---|---|---|---|
| S-1 | `src/infrastructure/persistence/save-generations.ts` `save()` | Concurrent saves choose the same generation number and overwrite each other; violates "never overwritten" | **[CP P4]** | No |
| S-2 | same, `prune()` called inside `save()` | A prune/delete failure rejects a save that already succeeded | **[CP P6]** | No |
| E-1 | `src/core/settlement/settle.ts` `economyStep` (lines ~44, ~47) | Stock above a cap is reduced to the cap | **[CP P2]**; latent until an `earn`/reward path exists | No (preserves unspecified behavior only if fixed) |
| A-1 | `src/platform/web/indexeddb-blob-store.ts` `put`/`delete` | No `onabort` handling: possible hang on commit failure | **[UNV]** (code reading + IDB event model) | No |
| A-2 | same, `db()` | Failed open is cached forever; no blocked/versionchange handling | **[UNV]** (code reading) | No |
| (gap) | `settlement.test.ts` | No test of tail partial step, window boundary, or at-cap behavior | review | — |

Not defects (verified): net-order behavior, floor/decline math, backward-clock handling, remainder carry.

## 9. Product decisions requiring your approval

1. **Kamalig L0 storage cap** (§2) — Option A/B/C. **Only item blocking a fresh game from settling.**
2. *(Optional)* Confirm the at-cap reading (clamp net Palay) vs. clip-production-then-consume (§3). Impact ≤ ~2 Palay.
3. *(Later, UI phase)* `clockChangeFlag` lifecycle (§5): who clears it and whether it re-raises.
4. *(Later)* Reward/earn overflow rule (B-2, unchanged and not touched here).
5. *(Only if tests are wanted for the IDB adapter)* approval of a dev dependency such as `fake-indexeddb`.

## 10. Technical corrections that do not require approval

S-1 (serialize saves per store instance, e.g., an in-class promise queue), S-2 (do not let prune failure reject a verified save; surface it separately), E-1 (never clip above-cap stock), A-1 (handle `abort`), A-2 (reset the cached open promise on failure; handle `onversionchange`/`onblocked`), the test additions in §4 and §6 (items 1–3), documentation of the tail-step choice, and the spec errata path in §7 (documentation only, separate authorization).

## 11. Recommended next implementation steps (for your authorization)

1. Decide Kamalig L0 (§9 item 1).
2. A small hardening pass limited to §10 (S-1, S-2, E-1, A-1, A-2) plus the listed tests — no gameplay change.
3. Then proceed to the next authorized phase only after your review. Nothing in this audit started the Battle Engine, UI, `earn()`, Founders' Salvage or Decision 15.
