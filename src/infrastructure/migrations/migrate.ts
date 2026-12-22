/** Ordered schema migrations: `migrations[v]` upgrades a document from version v to v+1. */
export type Migration = (doc: unknown) => unknown;

export function migrateDocument(
  doc: unknown, fromVersion: number, currentVersion: number,
  migrations: Readonly<Record<number, Migration>>,
): unknown {
  let d = doc;
  for (let v = fromVersion; v < currentVersion; v++) {
    const step = migrations[v];
    if (!step) throw new Error(`Missing migration from schemaVersion ${v}`);
    d = step(d);
  }
  return d;
}
