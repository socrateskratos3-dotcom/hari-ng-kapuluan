# Decision 23 — Battle Core Rules

**Status: FINALIZED — APPROVED.** Basis: the user's explicit approval of all four recommendations in `docs/BATTLE_CORE_PRODUCT_DECISIONS_PROPOSAL.md`. This record is authoritative for the four rules below. The proposal is preserved unchanged as the supporting analysis. Number 23 is assigned by this record.
**Documentation only:** these rules are approved but not yet implemented. Current production behavior (`src/core/battle/`) still differs until a separately authorized implementation phase.

## 23.1 — Battle input ownership
- Public API: `simulate(rules, { stage, player }, seed)`.
- The public simulator constructs the enemy from the approved stage table (SYS §18).
- An internal generic battle resolver accepts two independently configured sides.
- The public API must not permit stage and enemy configuration to disagree.

## 23.2 — Defender and tie resolution
- The enemy is the defender in all campaign battles.
- At battle end, compare each side's remaining HP percentage.
- An eliminated side has 0% remaining HP.
- The strictly higher percentage wins.
- An exact tie goes to the enemy defender.
- Mutual elimination results in an enemy victory.
- A tie is a defeat with zero stars. No draw state is required.

## 23.3 — Casualty calculation
- `totalWounded = roundHalfUp(totalLost × 0.75)`.
- Allocate the total proportionally across troop types by largest-remainder allocation:
  - assign whole units first (`⌊lost_t × 0.75⌋`);
  - distribute the remaining units by largest fractional remainder;
  - break equal remainders by larger loss count, then canonical troop order Bantay → Talim → Mamamana → Sagwan.
- `dead_t = lost_t − wounded_t`. Troop conservation (`remaining + lost = start`) and wounded/dead conservation (`wounded + dead = lost`) are preserved.
- This replaces the provisional independent per-type rounding.

## 23.4 — Wounded deployability and three-star HP
**Deployability**
- Wounded troops cannot be deployed until their 20-minute recovery completes.
- No restricted-deployment mechanic exists.

**Three-star HP**
- Remaining HP% is calculated using the army deployed at the start of that battle.
- Previously wounded troops are excluded from both sides of the deployed-army HP calculation.
- Troops wounded during the current battle count as lost.

## Scope and what stays open
Documentation changed: this record, `SYSTEMS_SPECIFICATION.md` §15, §16, §17 and §29, and `docs/DECISION_23_SPEC_ALIGNMENT_REPORT.md`. No other decision or formula is changed.
Still **open / provisional (not decided here):**
- whether wounded troops count toward ArmyCap;
- PRNG algorithm, seed normalization and draw-order versioning;
- enemy formation (Hanay assumed), largest-remainder enemy troop-mix allocation, per-group fraction carry, HP% excluding carry, Sugod level 1, passive HP scaling, unsupported Command skills and Gamot, float-equality handling for ties;
- enemy wounded/dead reporting, seed validation, and any casualty or battle behavior not explicitly superseded above.
Not all battle rules are canonical.
