# Decision 18C — Artifact Release 1 Scope Approval Record

**Status: DECISION 18 FINALIZED — ARTIFACT RELEASE 1 SCOPE APPROVED**
**Basis:** the user's explicit statement "I APPROVE the following six decisions for Artifact Release 1" and "I grant Authorization A only" (Decision 18C). Sources (unchanged): `DECISION_18_ARTIFACT_PROTOTYPE_STRATEGY.md`, `DECISION_18A_SPECIFICATION_GAP_AUDIT.md`, `DECISION_18B_ARTIFACT_RELEASE_1_APPROVAL_CHECKLIST.md` (checklist; status pointer updated to this record).
Approval applies **only** to the scope of Artifact Release 1, a disposable prototype. It changes no rule of the game, no Decisions 1–17, no specification and no production architecture.

## 1. Approved decisions
**1. Campaign scope.** Stages 1–4 only. Stage 5 and later stay locked. No boss battles. No workaround for sequential unlocking. The prototype must state clearly that its campaign ends at Stage 4. Sagwan enemy encounters and boss progression validation are deferred.
**2. Fixed commander.** H01 Bagwis is the sole commander, level 1, star 1, with SYS §9 attributes Lakas 12, Liksi 12, Tatag 8, Talino 8, Pamumuno 8, and the SYS §11 *Sugod* active skill. No summons, hero collection, leveling progression or equipment.
**3. Skill-level assumption.** *Sugod* skill level 1 is a **temporary prototype assumption**, labeled in the Artifact and its documentation; not a finalized canonical starting rule; no additional skill effects invented.
**4. Placeholder register.** All 12 treatments (below), strictly for Release 1. Conditions: wounded troops cannot deploy (prototype restriction, not a permanent rule); Founding Tradition selection omitted (no default invented or claimed); Kamalig L0 storage-cap tests skipped and disclosed; PRNG draw order and loss rounding prototype-only where unresolved; repeat-clear rewards excluded; Ruler/advisor/decree bonuses disabled; population/consumption ordering follows Decision 14 where specified and unresolved behavior is disclosed; no troop-tier restrictions invented.
**5. Deferred features and rewards.** Deferred: hero collection/progression, summons, equipment, daily missions and daily index, Sweep and daily allowance, Diplomacy/Ugnayan, Hatol, heirs/education, multiplayer, monetization, boss battles and later stages. Omitted rewards: Stage 1 H02 hero, equipment drops, hero XP. ★★★ results are recorded but connected to no unlocks. No Hero Power comparisons (no authoritative formula verified). Deferred rewards are not replaced by invented resources or compensation.
**6. Prototype limitations.** Disposable single-player prototype; labeled `PROTOTYPE — NOT CANON`; private/unpublished during development; controllable test clock; local prototype save with manual export/import; no backend, multiplayer or trusted-time claims; no production-grade save integrity or security claims; production rules remain governed by approved specifications and finalized decisions; Artifact calculations are validation references only and production logic must be independently implemented and tested in TypeScript.

## 2. Exact Release 1 scope
**Included:** kingdom overview/navigation; five resources; ten buildings with construction/upgrades; production, consumption, storage; population growth and settlement; Decision 14 starvation and 5-minute settlement where fully specified; ArmyCap and four troop types; troop training and documented wounded recovery; fixed commander H01 Bagwis (attributes, Pamumuno, Sugod); campaign stage selection (Stages 1–4); deterministic test battles; basic first-clear rewards (resource/token/Aral counters only, per SYS §17, minus omitted items); controllable test clock; local prototype save with export/import.
**Excluded:** everything under approved item 5 ("Deferred features and rewards"), including Stage 5+, bosses, Sweep, missions, heroes beyond the commander.

## 3. Placeholder register (12 treatments, as documented in Decision 18B §3)
| # | Unresolved mechanic | Source of issue | Blocks Release 1? | Proposed temporary behavior | Must display / document | Later decision needed? |
|---|---|---|---|---|---|---|
| 1 | Boss active skill | SYS §18 ("one Active skill", unspecified) | No (excluded) | Boss stages (5/10/15/20) not playable | "Boss stage: not in prototype". **Consequence — see §5-C1 (progression)** | Yes (boss design) |
| 2 | PRNG draw order | SYS §16 "mulberry32-style" only | No | Prototype-defined deterministic order, documented | "Prototype RNG; not canonical; no cross-implementation golden" | Yes, before production golden tests |
| 3 | Loss rounding / carry | SYS §16 step 5 | No | Isolate in one function; disclose | Show rounding mode in Tools | Yes |
| 4 | Wounded troop deployability | SYS §17 "Open (not decided)" | No | Wounded troops not deployable (**an assumption, not approved rule**) | Army screen: "Wounded can't deploy (prototype assumption)" | **Yes** |
| 5 | Repeat-clear drops / repeat rewards | SYS §17 (D2 repeat rewards depend on allowance) | No | Repeat clears grant **nothing** (Sweep/allowance deferred) | "Repeat rewards not in prototype" | Yes (drops open; allowance deferred) |
| 6 | Ruler / advisor / decree bonuses | SYS §6 | No | A=R=D=0 (Ruler level not modeled) | "Bonuses disabled" | Only if RL modeled later (RL1 value ambiguous: is +0.5 % at RL1?) |
| 7 | Founding Tradition | SYS §3; UI tutorial step 1 chooses it; SYS §31 example uses Ilaya | No | **No tradition, F=0** (no documented default found) | "Tradition not selected (F=0)" | Yes (UI tutorial implies a choice; start-screen scope) |
| 8 | Kamalig L0 storage cap | SYS §4 formula undefined at L0 | **Affects tests** (storage/offline-cap tests with no Kamalig) | Do not guess: storage-cap and overflow tests that need Kamalig L0 are **skipped/flagged**; tests use built Kamalig (L≥1) only; offline cap tests use L≥1 (8.5 h at L1) | Mark cap display "undefined without Kamalig" **or** require Kamalig first | Yes |
| 9 | Population/consumption order within a step | SYS §7 (D14) specifies production→consumption on net, not pop-growth interaction | No | Follow D14 text; apply growth/decline per its stated rule; isolate order in one function; test only order-independent properties | Disclose | Yes |
| 10 | Required troop tiers per stage | SYS §17–§18 (balance targets only) | No | No tier restriction added; any troop tier available per building level | None | No (design, not rule) |
| 11 | Commander skill level / signature | §2 above | No | Lv 1, no signature | Disclose | Yes (with hero system) |
| 12 | Daily/Sweep clocks | deferred | No | Not present | — | Already deferred |

*Prototype-only; none is a permanent game rule. The register's sources, temporary behaviors and unresolved status are preserved from Decision 18B; where Decision 18B's row 1 note refers to boss exclusion, the approved consequence is the Stage 1–4 campaign limit (approved item 1 above).*

## 4. Prototype-only assumptions (must be labeled in the Artifact)
Sugod skill level 1; wounded troops not deployable; no Founding Tradition (F=0); Kamalig L0 cap not modeled (tests skipped); prototype PRNG order and rounding; A/R/D bonuses disabled; no troop-tier restrictions; test clock instead of real time; campaign ends at Stage 4.

## 5. Accepted limitations
Per approved item 6 above; plus: only Stages 1–4 playable; battle results have no canonical external golden; non-durable per-browser save; pacing not representative of design targets; ★★★ unlocks nothing.

## 6. Authorization status
**Granted:** **A — scope approval** (this record, Release 1 scope finalized).
**NOT granted:** **B — Artifact construction/publication** (separate explicit authorization required; private Artifact only); **C — production implementation** (separate; never inferred from A, B or prototype results).
Not authorized by this record: building or publishing the Artifact, changing production code, changing the approved technology architecture, modifying Decisions 1–17 or the SYS/GAME_BIBLE/UI documents, adding gameplay systems, or treating any prototype assumption as canon.
