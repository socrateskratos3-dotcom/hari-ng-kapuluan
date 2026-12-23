/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname, '../..');
const LAYERS = ['core', 'application', 'infrastructure', 'platform', 'ui', 'content'] as const;
type Layer = (typeof LAYERS)[number];
// CLAUDE.md dependency rules (inward only). core may use content as types only (checked below).
const ALLOWED: Record<Layer, Layer[]> = {
  core: ['core', 'content'], application: ['application', 'core', 'content'],
  infrastructure: ['infrastructure', 'application', 'core', 'content'],
  platform: ['platform', 'application', 'core', 'content'],
  ui: ['ui', 'application'], content: ['content'],
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') ? [p] : [];
  });
}
const strip = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const importsOf = (src: string): { spec: string; typeOnly: boolean }[] =>
  [...src.matchAll(/^\s*(?:import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]/gm)]
    .map((m) => ({ spec: m[2] as string, typeOnly: m[1] !== undefined }))
    .concat([...src.matchAll(/^\s*import\s+['"]([^'"]+)['"]/gm)].map((m) => ({ spec: m[1] as string, typeOnly: false })));

describe('layer dependency rules (CLAUDE.md, Decision 16F)', () => {
  for (const layer of LAYERS) {
    it(`${layer} imports only allowed layers`, () => {
      for (const f of files(join(SRC, layer))) {
        for (const { spec, typeOnly } of importsOf(strip(readFileSync(f, 'utf8')))) {
          if (!spec.startsWith('.')) {
            // bare imports (packages/node:) are not allowed in core, application, content
            if (['core', 'application', 'content'].includes(layer)) expect.fail(`${f}: bare import ${spec}`);
            continue;
          }
          const target = relative(SRC, resolve(f, '..', spec)).split(sep)[0] as string;
          if (!(LAYERS as readonly string[]).includes(target)) continue; // same-folder files
          expect(ALLOWED[layer], `${relative(SRC, f)} -> ${spec}`).toContain(target);
          if (layer === 'core' && target === 'content') expect(typeOnly, `${f} must use import type`).toBe(true);
        }
      }
    });
  }
  it('only the battle API may import the unvalidated resolver', () => {
    const all = LAYERS.flatMap((l) => files(join(SRC, l))).concat(join(SRC, 'main.ts'));
    const users = all.filter((f) => importsOf(strip(readFileSync(f, 'utf8'))).some(({ spec }) => spec.startsWith('.') &&
      relative(SRC, resolve(f, '..', spec)).split(sep).join('/') === 'core/battle/simulate'));
    expect(users.map((f) => relative(SRC, f).split(sep).join('/'))).toEqual(['core/battle/api.ts']);
  });
  it('core has no DOM, storage, wall clock, performance or randomness access', () => {
    const banned = /\b(document|window|localStorage|indexedDB|Math\.random|Date\.now|new Date|performance\.now|crypto|process)\b/;
    for (const f of files(join(SRC, 'core'))) {
      expect(strip(readFileSync(f, 'utf8')), relative(SRC, f)).not.toMatch(banned);
    }
  });
});

it('each button action of the app is handled in one place', () => {
  const app = readFileSync(join(SRC, 'ui/app.ts'), 'utf8');
  const act = app.slice(app.indexOf('  private act('), app.indexOf('\n  }\n', app.indexOf('  private act(')));
  const names = [...act.matchAll(/case '([a-z-]+)'/g)].map((m) => m[1]);
  expect(names.length).toBeGreaterThan(50);
  expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
});

it('every button that leads to a main screen names one that exists', () => {
  const app = readFileSync(join(SRC, 'ui/app.ts'), 'utf8');
  const tabs = [...(/type Tab = ([^;]+);/.exec(app)?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  expect(tabs).toContain('kingdom');
  const used = files(join(SRC, 'ui')).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/['"`]tab:([a-z]+)/g)].map((m) => m[1]));
  expect(used.length).toBeGreaterThan(5);
  expect(used.filter((t) => !tabs.includes(t))).toEqual([]);
});
