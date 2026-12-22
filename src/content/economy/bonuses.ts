// Data definitions only (no logic).
/** Additive production bonus totals (A+F+R+D, SYS §6). Supplied by the caller; core decides none. */
export interface ProductionBonuses {
  readonly palay: number;
  readonly kahoy: number;
  readonly bakal: number;
  readonly ginto: number;
  readonly dangal: number;
  readonly tahananTax: number;
}
