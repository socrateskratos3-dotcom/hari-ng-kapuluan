# Decision 22 — Kamalig Level 0 Storage Cap

**Status: FINALIZED — APPROVED.** Basis: the user's explicit instruction in "Authorization D — Production Foundation Defect Repair": *"Kamalig Level 0 storage cap: 1,500. This is now an approved rule."* (Number 22 is assigned by this record; Decisions 1–21 are unchanged.)

## Rule
With no Kamalig built (level 0), `KamaligBonus = 0`, so the storage cap for Palay, Kahoy, Bakal and Ginto is the stated base: **1,500**. From Kamalig level 1 the existing formula applies unchanged: `Cap = 1,500 + 1,000 × 1.35^(L−1)`.

## Scope
- Resolves the open item "Kamalig L0 storage cap" (Decision 18A line 15; Decision 18B/18C placeholder #8) as a **production rule**.
- Does **not** change the starting state (SYS §5), the offline cap formula (`8 h + 0.5 h × KamaligL`, already defined at L0 = 8 h), the Dangal cap, any other formula, or the overflow behavior ("overflow is lost; production stops at cap").
- Reward/earn overflow behavior remains unspecified and is not decided here.
- Documentation changed: this record and one sentence in `SYSTEMS_SPECIFICATION.md` §4 (Storage). The SYS §4 table figures "L5 3,323" and §7 "L10 617" are **not** corrected here (separate documentation errata).
