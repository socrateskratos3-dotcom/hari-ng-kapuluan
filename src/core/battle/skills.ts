/** SYS §11: Effect = Base × RarityScale × (1 + growth × (SkillLv − 1)). */
export function skillEffect(base: number, rarityScale: number, level: number, growth: number): number {
  return base * rarityScale * (1 + growth * (level - 1));
}
