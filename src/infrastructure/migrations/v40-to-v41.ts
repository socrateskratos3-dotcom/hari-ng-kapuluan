import type { SaveDocument } from '../../application/save-document';

/**
 * v41 adds achievements. All but two count what the save already shows. Older wins and voyages were not written down, so an older
 * kingdom begins with what is certain: a win for each stage and hard stage won, or this week's wins if they are more, and this week's voyages.
 */
export function migrateV40ToV41(raw: unknown): unknown {
  const s = raw as SaveDocument;
  const won = [...s.stageStars, ...s.challenge.hard].filter((x) => x > 0).length;
  return { ...s, schemaVersion: 41, feats: { wins: Math.max(won, s.week.wins), voyages: s.week.voyages, claimed: [] } };
}
