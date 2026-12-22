# Decision 20 — Approval Checklist

**Status: PROPOSAL — AWAITING USER APPROVAL.** Preparing this checklist approves nothing. Each item is independently approvable or rejectable. Detailed evidence: `DECISION_20_RULE_RESOLUTION_PROPOSAL.md` (section letters below). "Later files" = files that would change in a separately authorized alignment task; none are changed now.

## 1. Rule approvals
| # | Item | Status | Proposed resolution | Gameplay impact | Later files | More investigation? |
|---|---|---|---|---|---|---|
| R1 | Rounding convention (A) | Practice, unwritten | Building costs round to nearest integer, halves up | none (documents practice) | SYS §5 note | No |
| R2 | Bahay-Hari costs (A) | 4 cells conflict with formula | Formula governs | ±1 unit at KL9–10 | — (see D1) | No |
| R3 | Population cap formula (B) | L10 printed 617 vs 619 | Formula governs; L10 cap = 619 | +2 pop at KL10 | — (see D2–D3) | No |
| R4 | Tahanan tax (D) | Sources conflict | **I1**: `0.08×Pop×(1+A+R)`, no level multiplier (alt. I2 with ×1.18^(L−1)) | Late-game Ginto: 49.5 (I1) vs 219.6 (I2) /h at L10 | SYS §6, §7 | Optional economy simulation |
| R5 | Palay storage clamp (E1) | Unspecified | Net result then clamp: `min(cap, max(0, P + p·dt − c·dt))` shape per D14 net formula | ≤ 2 Palay at cap; "storage full" shows at cap | SYS §4/§7 | No |
| R6 | Rates basis (E2) | Unspecified | Start-of-step Pop/troops feed production, tax and consumption; decline/growth after | ≈ 0.004 Palay/step | SYS §7 | No |
| R7 | Completion inside a step (E3) | Unspecified | Completions ≤ step end apply before that step's rates (alt.: next step) | ≤ one step of one level's gain | SYS §7 | No |
| R8 | Tutorial instant training (F) | Wording ambiguous | First 80 troops trained cumulatively (alt. F1 first order only; F3 two-type first order) | Bounded ≈ 500 Palay of troops | SYS §5, UI §22 | Instant when tutorial skipped? |
| R9 | Enemy tier (G) | Stage 3 example verifies T1×S | T1×S for Stages 1–4; no assumption for Chapters 2–4 | none for Release 1 | — | Chapters 2–4: separate decision |

## 2. Documentation corrections (after rule approval; not performed now)
| # | Correction | Later files |
|---|---|---|
| D1 | SYS §2: L9 Kahoy 4,028→4,027; L9 Ginto 2,685→2,684; L10 Kahoy 6,443→6,442; L10 Bakal 1,289→1,288 | SYSTEMS_SPECIFICATION.md |
| D2 | SYS §7 Pop cap row: "L10 617" → "L10 619" | SYSTEMS_SPECIFICATION.md |
| D3 | SYS §7 KL10 example: "Pop 617… → 373" → "Pop 619… → 374" (0.2×619 + 0.25×1,000 = 373.8); production ≈ 519 unchanged | SYSTEMS_SPECIFICATION.md |
| D4 | SYS §16 worked example: Talim DEF "9.9" → "8.8" (result 11.35 unchanged) | SYSTEMS_SPECIFICATION.md |
| D5 | Start-population correction note (cap 130; Decision 18A said 180) recorded in the Decision 20 approval record; 18A unchanged | new approval record only |
| D6 | Written clarifications for approved R4–R8 | SYSTEMS_SPECIFICATION.md, UI_UX_BLUEPRINT.md (§22) |
| D7 | Optional: annotate printed approximations (Palayan L5 175 vs 174.49; Kamalig bonus 3,323 / 14,900) | SYSTEMS_SPECIFICATION.md |

## 3. Test-quality work (separate authorization needed; no test code touched)
| # | Item |
|---|---|
| T1 | ArmyCap test must call `armyCap()` |
| T2 | Replace Kamalig L1 tautology with `storageCap()`/`offlineCapMs()` tests |
| T3 | Label expected values: spec literal / formula-derived / hand arithmetic |
| T4 | Recheck Bahay-Hari L7–L10 time expectations against SYS literals |
| T5 | Add golden tests for each approved R-item |
| T6 | Add tests for the untested behaviors listed in Proposal §H.6 |
| T7 | Keep Kamalig L0 skipped until specified |

## 4. Deferred topics (not decided here)
Wounded deployability · boss active skill · Kamalig L0 storage cap · PRNG draw order · loss rounding · Founding Tradition · repeat-clear drops · Ruler/advisor/decree bonuses · Chapters 2–4 enemy tiers · instant training when tutorial skipped · hosted-Artifact verification.

## 5. How to respond
Reply item by item, e.g.: "Approve R1, R2, R3, R4 = I1, R5, R6, R7 = next-step alternative, R8, R9; approve D1–D5; defer T1–T7." Unlisted items remain unapproved. Approval of rules does not authorize editing specifications, tests or the Artifact; each needs separate authorization. Authorization C is not granted.
