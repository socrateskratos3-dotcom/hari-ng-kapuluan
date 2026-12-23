import { describe, expect, it, vi } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { LetterId } from '../../content/court/mail';
import { answerLetter, letterIds, letters, townIds, writerToday } from '../../core/index';
import { DAILY, LETTER, WRITER } from '../../ui/mail-text';
import { TOWNSFOLK } from '../../ui/visit-text';
import { G, T0, fresh, levels, upgrade, won } from '../fixtures/game';

const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const IDS = letterIds(G);
const friends = (d: SaveDocument, ...ids: string[]): SaveDocument =>
  ({ ...d, visits: { fullAtUtcMs: T0, met: Object.fromEntries(townIds(G).map((id) => [id, ids.includes(id) ? 3 : 0])) as SaveDocument['visits']['met'] } });
const day = (d: SaveDocument, n: number): SaveDocument => ({ ...d, sweep: { ...d.sweep, dayIndex: d.sweep.dayIndex + n } });

describe('letters', () => {
  it('come when something has happened', () => {
    const d = fresh();
    expect(letters(G, d)).toEqual(['welcome']);
    expect(letters(G, levels(d, { bahayHari: 5 }))).toEqual(['welcome', 'granary', 'towers']);
    expect(letters(G, { ...d, stageStars: won(1, 1, 1, 1, 1) })).toEqual(expect.arrayContaining(['gate', 'ledger', 'channel', 'river']));
    expect(letters(G, { ...d, summon: { ...d.summon, called: ['alon'] } })).toContain('alonJoins');
    const her = (over: object): SaveDocument => ({ ...d, consorts: { ...d.consorts, hiyas: { ...d.consorts.hiyas, ...over } } });
    expect(letters(G, her({ scenes: 1 }))).toEqual(['welcome', 'hiyasFirst']);
    expect(letters(G, her({ scenes: 6, status: 'consort' }))).toEqual(['welcome', 'hiyasFirst', 'hiyasHome']);
  });
  it('give their gift once, and cannot be answered before they come', () => {
    const r = must(answerLetter(G, fresh(), 'welcome'));
    expect(r.granted.items).toEqual({ aralSmall: 2 });
    expect(r.state.inventory.aralSmall).toBe(fresh().inventory.aralSmall + 2);
    expect(code(answerLetter(G, r.state, 'welcome'))).toBe('NO_LETTER');
    expect(code(answerLetter(G, fresh(), 'islands'))).toBe('NO_LETTER');
    expect(code(answerLetter(G, fresh(), 'nothing' as LetterId))).toBe('NO_LETTER');
  });
  it('are written only by original characters, and all have words', () => {
    expect(Object.keys(LETTER).sort()).toEqual([...IDS].sort());
    for (const id of IDS) { expect(LETTER[id].lines.length).toBeGreaterThan(0); expect(Object.hasOwn(WRITER, G.mail.letters[id].from)).toBe(true); }
    expect(Object.keys(DAILY)).toEqual(Object.keys(TOWNSFOLK));
  });
});

describe('notes from friends', () => {
  it('need a friend, come once a day, and friends take turns', () => {
    expect(writerToday(G, fresh())).toBeNull();
    expect(code(answerLetter(G, fresh(), 'daily'))).toBe('NO_LETTER');
    const d = friends(fresh(), 'uhay', 'pili');
    const r = must(answerLetter(G, d, 'daily'));
    expect(r.granted.items).toEqual({ aralSmall: 1 });
    expect(code(answerLetter(G, r.state, 'daily'))).toBe('NO_LETTER');
    expect(code(answerLetter(G, day(r.state, 1), 'daily'))).toBe('ok');
    expect(new Set([writerToday(G, d), writerToday(G, day(d, 1))])).toEqual(new Set(['uhay', 'pili']));
  });
});

it('the view shows each letter with its writer', () => {
  expect(kingdomView(G, fresh()).mail).toEqual([{ id: 'welcome', from: 'masinop', gift: { aralSmall: 2 }, read: false }]);
  expect(kingdomView(G, friends(fresh(), 'uhay')).mail[0]).toEqual({ id: 'daily', from: 'uhay', gift: { aralSmall: 1 }, read: false });
});

it('saves: version 30 starts with every letter unread, and damaged mail is refused', () => {
  const d = fresh();
  const { mail, ...old } = d;
  expect(parseSaveDocument(upgrade(old, 30), G)).toEqual(d);
  const used = must(answerLetter(G, friends(d, 'uhay'), 'daily')).state;
  expect(parseSaveDocument(JSON.parse(JSON.stringify(used)), G).mail).toEqual(used.mail);
  for (const bad of [{ ...mail, read: ['welcome', 'welcome'] }, { ...mail, read: ['toString'] }, { ...mail, read: null }, { ...mail, day: 1.5 }, { ...mail, day: d.sweep.dayIndex + 1 }]) {
    expect(() => parseSaveDocument({ ...d, mail: bad }, G)).toThrow();
  }
});

it('the list tells who attacked the Arena army, with safe names, and leaves out the own attacks', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => undefined }));
  const { mailSheet } = await import('../../ui/screens/mail');
  vi.unstubAllGlobals();
  const v = kingdomView(G, fresh());
  const log = [{ name: '<b>Tala', attacked: false, won: true, change: -12, agoSeconds: 90 }, { name: 'Mine', attacked: true, won: true, change: 10, agoSeconds: 90 }];
  const view = { ranked: true, mine: null, offers: [], top: [], log, left: 5 } as unknown as NonNullable<Parameters<typeof mailSheet>[1]['view']>;
  const html = mailSheet(v, { view, busy: false, problem: null })[1];
  expect(html).toContain('News from the Arena');
  expect(html).toContain('Tala attacked you');
  expect(html).not.toContain('<b>Tala');
  expect(html).not.toContain('You attacked');
  expect(mailSheet(v, { view: null, busy: false, problem: null })[1]).not.toContain('Arena');
});
