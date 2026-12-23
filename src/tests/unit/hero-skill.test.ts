import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { SkillSlot } from '../../content/heroes/roster';
import { commanderFor, playerSide, simulate, setSquad, upgradeSkill, xpAt, type SideSetup } from '../../core/index';
import { G, T0, army, fresh, levels, upgrade, withTroops, won } from '../fixtures/game';

const base = fresh();
/** Kingdom 5, every story hero at this level. */
const at = (level: number, husay = 200): SaveDocument => ({
  ...withTroops(levels(base, { bahayHari: 5 }, 3), army(100, 100, 60)), stageStars: won(3, 3, 3), inventory: { ...base.inventory, husay },
  heroXp: { ...base.heroXp, bagwis: xpAt(G, level), lapuLapu: xpAt(G, level), marikit: xpAt(G, level), habagat: xpAt(G, level) },
});
const up = (s: SaveDocument, id: Parameters<typeof upgradeSkill>[2], slot: SkillSlot, times = 1): SaveDocument => {
  for (let i = 0; i < times; i++) { const r = upgradeSkill(G, s, id, slot); if (!r.ok) throw new Error(r.code); s = r.state; }
  return s;
};
const code = (s: SaveDocument, id: Parameters<typeof upgradeSkill>[2], slot: SkillSlot): string => { const r = upgradeSkill(G, s, id, slot); return r.ok ? 'ok' : r.code; };

describe('skill levels', () => {
  it('cost 5, 10, 20 and 40 Husay and end 60% stronger', () => {
    let s = at(20, 75);
    const first = kingdomView(G, s).heroes[0]!.skill!.effect;
    for (const left of [70, 60, 40, 0]) { s = up(s, 'bagwis', 'active'); expect(s.inventory.husay).toBe(left); expect(parseSaveDocument(s, G)).toEqual(s); }
    expect(kingdomView(G, s).heroes[0]!.skill).toMatchObject({ level: 5, cost: null, next: null });
    expect(kingdomView(G, s).heroes[0]!.skill!.effect / first).toBeCloseTo(1.6, 9);
    expect(commanderFor(G, s, 'bagwis').active?.level).toBe(5);
    expect(code(s, 'bagwis', 'active')).toBe('MAX_SKILL');
    expect(code(s, 'bagwis', 'passive')).toBe('NOT_ENOUGH_HUSAY');
  });
  it('need the hero, and the hero level that opens the skill', () => {
    expect(code(at(9), 'bagwis', 'passive')).toBe('SKILL_LOCKED');
    expect(code(at(10), 'bagwis', 'passive')).toBe('ok');
    expect(code(at(19), 'bagwis', 'command')).toBe('SKILL_LOCKED');
    expect(code(at(20), 'bagwis', 'command')).toBe('ok');
    expect(code(at(20), 'gabriela', 'active')).toBe('HERO_ABSENT');
    expect(code(at(20), 'bagwis', 'toString' as never)).toBe('SKILL_LOCKED');
    const lagud = { ...at(20), summon: { ...base.summon, called: ['lagud' as const], total: 1, sinceDakila: 1, sinceAlamat: 1 }, heroXp: { ...at(20).heroXp, lagud: xpAt(G, 20) } };
    expect(code(lagud, 'lagud', 'passive')).toBe('ok');
    expect(code(lagud, 'lagud', 'command')).toBe('ok');
  });
  it('reach battle: the leader’s command only, the passive of a hero in front of troops at its level', () => {
    let s = up(at(20), 'marikit', 'passive', 2);
    const r = setSquad(G, s, 'bantay', 'marikit');
    if (!r.ok) throw new Error(r.code);
    s = r.state;
    const side = playerSide(G, s, { stage: 1, troops: army(50), formation: 'hanay' }, T0);
    expect(side.command).toMatchObject({ id: 'pangunguna', level: 1 });
    expect(side.passives.map((p) => [p.id, p.level, p.holder])).toEqual([['tapang', 1, 'commander']]);
    expect(side.squads?.bantay?.passive).toMatchObject({ id: 'mapanuri', level: 3 });
    expect(playerSide(G, at(19), { stage: 1, troops: army(50), formation: 'hanay' }, T0).command).toBeUndefined();
  });
  it('upgrades v15 saves and refuses impossible levels', () => {
    const { heroSkills: _k, ...rest } = base;
    expect(parseSaveDocument(upgrade(rest, 15), G)).toEqual(base);
    const one = base.heroSkills.bagwis;
    for (const bad of [{ bagwis: one }, { ...base.heroSkills, bagwis: { ...one, active: 6 } }, { ...base.heroSkills, bagwis: { ...one, active: 0 } }, { ...base.heroSkills, bagwis: { active: 1 } }, { ...base.heroSkills, kudarat: { ...one, active: 2 } }]) {
      expect(() => parseSaveDocument({ ...base, heroSkills: bad }, G)).toThrow();
    }
  });
});

describe('command skills in battle', () => {
  const side = (over: Partial<SideSetup>): SideSetup => ({
    troops: army(150, 150, 60), commander: { lakas: 20, liksi: 20, tatag: 20, talino: 20, pamumuno: 20 }, lieutenants: [], formation: 'hanay', strength: 1, starving: false, passives: [], ...over,
  });
  /** Damage dealt and taken in rounds 1 and 2. */
  const hits = (over: Partial<SideSetup>): number[] => simulate(G.battle, { stage: 5, player: side(over) }, 7).events.flatMap((e) => (e.type === 'attack' && e.round <= 2 ? [e.damage] : []));
  const cmd = (id: 'pangunguna' | 'hangin' | 'armas' | 'estratehiya', level = 1) => ({ command: { id, level, rarityScale: 1 } });

  it('Pangunguna adds 5% attack in every round', () => {
    const [a, b] = [hits({}), hits(cmd('pangunguna'))];
    expect(b[0]! / a[0]!).toBeCloseTo(1.05, 9);
    expect(b[1]).toBeCloseTo(a[1]!, 9);
    expect(b[2]!).toBeGreaterThan(a[2]!);
  });
  it('Hangin adds 15% damage in the first round only, more with its level', () => {
    const [a, b, c] = [hits({}), hits(cmd('hangin')), hits(cmd('hangin', 5))];
    expect(b[0]! / a[0]!).toBeCloseTo(1.15, 9);
    expect(c[0]! / a[0]!).toBeCloseTo(1.24, 9);
    expect(b[2]! / a[2]!).toBeCloseTo(1, 1);
    expect(b[2]!).toBeLessThan(a[2]! * 1.05);
  });
  it('Estratehiya makes a formation’s bonus 1.5 times as large and leaves its penalty', () => {
    const [a, b] = [hits({ formation: 'sibat' }), hits({ formation: 'sibat', ...cmd('estratehiya') })];
    expect(b[0]! / a[0]!).toBeCloseTo(1.225 / 1.15, 9);
    expect(b[1]).toBeCloseTo(a[1]!, 9);
    const [c, d] = [hits({ formation: 'pader' }), hits({ formation: 'pader', ...cmd('estratehiya') })];
    expect(d[0]).toBeCloseTo(c[0]!, 9);
    expect(d[1]!).toBeLessThan(c[1]!);
    expect(hits({ ...cmd('estratehiya') })).toEqual(hits({}));
  });
  it('refuses an unknown command skill or level', () => {
    for (const bad of [cmd('pagpapala' as never), cmd('hangin', 6), cmd('hangin', 0)]) expect(() => hits(bad)).toThrow();
  });
});
