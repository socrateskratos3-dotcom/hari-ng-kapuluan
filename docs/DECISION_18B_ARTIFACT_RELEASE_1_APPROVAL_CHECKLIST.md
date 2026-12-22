# Decision 18B — Artifact Release 1 Scope and Placeholder Approval Checklist

**Status: SUPERSEDED — approved scope is recorded in `DECISION_18C_ARTIFACT_RELEASE_1_APPROVAL_RECORD.md` (authoritative). This checklist is retained as the proposal.** Original note: nothing in this checklist itself was an approval. It does not authorize building an Artifact or any production work. Decision 18 is not finalized.
Sources: `DECISION_18_ARTIFACT_PROTOTYPE_STRATEGY.md`, `DECISION_18A_SPECIFICATION_GAP_AUDIT.md`; consistency re-check of SYSTEMS_SPECIFICATION (SYS) §2, §4–§7, §9, §11, §14–§18, §27, §31, GAME_BIBLE hero table, UI_UX_BLUEPRINT (targeted searches). `DECISION_1` exists only as integrated rules (SYS §4/§5/§18, PHASE_1A report), not as a separate file.

## 1. Proposed Release 1 scope
**Included:** (1) kingdom overview/navigation; (2) five resources; (3) ten buildings, construction/upgrades; (4) production, consumption, storage; (5) population growth and settlement; (6) Decision 14 starvation and 5-minute settlement where fully specified; (7) ArmyCap and four troop types; (8) troop training and documented wounded recovery (75 % of losses wounded, restored after 20 min — SYS §15); (9) fixed commander H01 Bagwis; (10) documented commander attributes, Pamumuno and Active skill; (11) campaign stage selection; (12) non-boss campaign battles; (13) deterministic test battles; (14) basic first-clear rewards; (15) controllable test clock; (16) local prototype save with manual export/import.
**Deferred:** hero collection/progression, summons, equipment progression, boss active skills and boss battles, Sweep and daily allowance, daily index and daily missions, Diplomacy/Ugnayan, Hatol, heirs/education, multiplayer, monetization, production-grade save integrity, trusted time/backend, Android packaging.
Labels required in-app: **PROTOTYPE — NOT CANON**; prototype save kept under its own storage key, separate from production saves; no backend; no external dependencies.

## 2. Fixed commander proposal — H01 Bagwis
- **Verified:** H01 Bagwis, Ilaya, Mandirigma, Karaniwan, "starting hero" (GAME_BIBLE hero table; SYS §9 class/rarity rules; SYS §31 data entry `hero_h01_bagwis`, level 1, star 1).
- **Attributes (SYS §9, derived from the written formula):** `Attr = (Base + Growth×(L−1)) × (1 + 0.10×(★−1))`. Mandirigma primaries Lakas, Liksi: Karaniwan 12 / 1.0; secondaries Tatag, Talino, Pamumuno 8 / 0.6. At **L1 ★1:** Lakas 12, Liksi 12, Tatag 8, Talino 8, **Pamumuno 8**. ArmyCap at Sanayan L1 = 150 + 5×8 + 50×1 = **240** (derived from SYS §15, not a stated example).
- **Active skill (SYS §11):** *Sugod* — army ATK +30 % "that round", triggers in rounds 2 and 6, commander only; effect `Base × RarityScale(1.00) × (1 + 0.15×(SkillLv−1))`. Skill level at L1 is not stated (SYS §31 example has `"skillLv":{}`) → **PARTIAL**; proposal: Lv 1 stated in-app as an assumption. Passive *Tapang* unlocks at hero L10, Command at L20; the Release 1 commander uses **Active only unless a test level ≥ 10 is chosen** (disclosed).
- **Rules:** documented values only; no summons, leveling, equipment or progression; no lieutenants and no additional commanders; any hero-level control is labeled "prototype control". "Signature modifier" is undefined (SYS §11: authored Phase 2; SYS §31 illustrative `add 0.0`) → not applied, disclosed.
- **Conflict note:** UI_UX_BLUEPRINT shows hero XP gains and "Power" labels; no Hero Power formula was found in SYS (only Skill Power). These are not included.

## 3. Placeholder register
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
No placeholder is a permanent rule; each is removed from the Artifact when the corresponding decision is made.

## 4. Deferred systems
As listed in §1, plus (by implication) Ruler XP/level, advisors, equipment drops, H02 (Stage 1 story hero) grant, hero XP from battle, Panawagan summons, Aral use, Pantalan trade/expeditions (Pantalan buildable for Ginto and Sagwan unlock only), Dangal sinks.

## 5. Consistency audit findings
**Verified consistent:** H01 data and attribute formula; ArmyCap `150+5×Pam+50×SanayanL` (D3); building cost/time/KL rules; Bahay-Hari table; troop table and counter-cycle; formations (Sibat KL2); battle formula, 10-round limit, stars; D12 credited offline duration and D14 5-minute settlement/starvation (single Morale 0.9); first-clear reward formulas (Ginto `80+30×s`, Palay/Kahoy `60+25×s`, Aral Small `2+⌊s/3⌋`, 1 Panawagan Token); starting resources and Stage-1 tutorial (N=75, S=1.00, Founders' Salvage +150 Bakal, instant first 80-troop batch).
**Consistency issues introduced by the proposed exclusions (must be decided):**
- **C1 — Boss exclusion blocks progression.** SYS §17: stages "sequential unlock"; Stage 5 is a boss. Excluding bosses means non-boss battles are **only Stages 1–4**; Stages 6–20 are unreachable (no sequential bypass may be invented). Release 1's campaign is therefore Stages 1–4 (Chapter 1, KL1, enemy mix 40/40/20/0, no Sagwan). Alternatives (user decision): accept Stages 1–4 only; or include Stage 5 with a disclosed placeholder boss skill.
- **C2 — Reward items without their systems:** first-clear includes Panawagan Token and Aral Small (grantable as counters only), equipment drops (§12, deferred → omitted), Stage 1's free hero H02 and hero XP (deferred → omitted). Disclose.
- **C3 — UI blueprint expects tradition choice, Power comparisons and hero XP**; Release 1 omits them (disclosed).
- **C4 — Sweep omitted:** ★★★ is recorded but unlocks nothing; repeat clears give no rewards.
**Remaining uncertainty:** commander skill level; Kamalig L0; step-order details; Decision 1 reports not separately re-read; GAME_BIBLE/UI read only by targeted search. No outright CONFLICT between authoritative documents was found in the parts read.

## 6. Known limitations
Only Stages 1–4 playable (C1); non-durable save (per browser, may throw; export/import); test clock only (no real offline accuracy); battle results not comparable to a canonical golden (PRNG order/rounding); many economy bonuses disabled; prototype pacing is not representative of the design targets.

## 7. Required approvals (check/answer each)
1. Approve the Release 1 included/deferred lists (§1).
2. Approve fixed commander H01 at the documented level-1 values (or specify a test-level control and its allowed range) and Skill Lv 1 assumption (§2).
3. Decide C1: Stages 1–4 only, or add Stage 5 with a disclosed boss placeholder.
4. Approve each placeholder treatment 1–12 (§3), especially #4 (wounded not deployable), #7 (no tradition), #8 (Kamalig L0).
5. Confirm "PROTOTYPE — NOT CANON" labeling, separate save key, manual export/import.
6. Confirm omissions in C2–C4.

## 8. Authorization boundaries
**A — Scope approval:** approves the scope, fixed commander and placeholder treatments above; permits writing a formal approval record only. *Not yet given.*
**B — Artifact construction:** separate explicit authorization to build a **private** Claude Artifact; does not authorize production-code changes; the Artifact remains disposable and non-canonical. *Not given.*
**C — Production implementation:** completely separate (the Authorization C of Decision 17); never inferred from A, B or from successful prototype testing. *Not given.*
**Suggested wording for A:** "I explicitly approve Decision 18B items 1–6 as listed, with C1 resolved as: [Stages 1–4 only / add Stage 5 with placeholder]. This authorizes the approval record only."
