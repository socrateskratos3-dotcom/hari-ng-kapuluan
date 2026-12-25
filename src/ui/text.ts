import { FEAT } from './feat-text';
import { isleByBattle, isleChief } from './isle-text';
import type { GiantId } from '../application';
import { GIANT } from './samahan-text';
import type { BattleReport, FactionId, Granted, ItemId, ActiveSkillId, CommandSkillId, PassiveSkillId, Aptitude, Attributes, GearSlot, HeirRole, HeirStage, HeroClass, HeroId, PostBonus, Cost, EffectName, FormationId, GameBuildingId, Notice, Refusal, ResourceId, TroopCounts, TroopType, StrikeKind } from '../application';

/** Bible §6: invented peoples, each inspired by a real culture group. */
export const FOLK: Record<FactionId, { readonly name: string; readonly short: string; readonly about: string; readonly roots: string }> = {
  ilaya: { name: 'Ilaya Confederacy', short: 'Ilaya', about: 'Allied towns of the rivers and the lake. They keep careful ledgers, work gold beautifully, and never forget an oath.', roots: 'Inspired by the river and lake communities of the Tagalog-speaking lands.' },
  dagatPulo: { name: 'Dagat-Pulo League', short: 'Dagat-Pulo', about: 'Shipwrights and sailors of a hundred small islands. They are proud, quick to laugh, and respect courage.', roots: 'Inspired by Visayan seafaring communities.' },
  hagdanan: { name: 'Hagdanan Highlands', short: 'Hagdanan', about: 'Rice growers of the mountain terraces. They have no king: elders decide together, and fairness wins them over.', roots: 'Inspired by the terrace-building communities of the Cordillera.' },
  kasultanan: { name: 'Tatlong Kasultanan', short: 'Kasultanan', about: 'A compact of three houses, each its own people: Tabid of the sea, Lawa of the lake, and Ilog of the river valley. They honor learning, lineage and fine metalwork.', roots: 'Inspired by three separate peoples of the south: Tausug, Maranao and Maguindanaon.' },
  amihan: { name: 'Amihan Coast', short: 'Amihan', about: 'Weavers and traders of a dry, windy shore. They bargain quietly, waste nothing, and value those who keep their word.', roots: 'Inspired by the coastal trading communities of the Ilocano-speaking north.' },
};
export const RES: Record<ResourceId, readonly [name: string, gloss: string]> = {
  palay: ['Palay', 'rice'], kahoy: ['Kahoy', 'wood'], bakal: ['Bakal', 'iron'], ginto: ['Ginto', 'gold'], dangal: ['Dangal', 'honor'],
};
export const BLD: Record<GameBuildingId, readonly [name: string, gloss: string, about: string]> = {
  bahayHari: ['Bahay-Hari', 'the ruler’s house', 'Its level is your Kingdom Level. No other building can rise above it.'],
  palayan: ['Palayan', 'rice fields', 'Grows the Palay that feeds your people and troops.'],
  kahuyan: ['Kahuyan', 'woodland', 'Supplies Kahoy for building and training.'],
  minahan: ['Minahan', 'mine', 'Your only steady source of Bakal.'],
  pandayan: ['Pandayan', 'smithy', 'Makes and improves equipment for your heroes.'],
  pantalan: ['Pantalan', 'harbor', 'Earns Ginto, trades, sends ships on voyages, and lets you train Sagwan.'],
  kamalig: ['Kamalig', 'storehouse', 'Stores more, and keeps the kingdom working longer while you are away.'],
  tahanan: ['Tahanan', 'homes', 'Houses your people. More people pay more Ginto.'],
  sanayan: ['Sanayan', 'training ground', 'Trains troops and lets you send a larger army.'],
  bulwagan: ['Bulwagan', 'council hall', 'Earns Dangal and lets you hold more of it. Petitions are heard in the throne room.'],
};
export const TRP: Record<TroopType, readonly [name: string, gloss: string]> = {
  bantay: ['Bantay', 'shield guards'], talim: ['Talim', 'blade fighters'],
  mamamana: ['Mamamana', 'archers'], sagwan: ['Sagwan', 'paddle crews'],
};
export const FRM: Record<FormationId, readonly [name: string, gloss: string]> = {
  hanay: ['Hanay', 'line'], pader: ['Pader', 'wall'], sibat: ['Sibat', 'spear'],
};

export const HERO: Record<HeroId, string> = { bagwis: 'Bagwis', lapuLapu: 'Lapu-Lapu', marikit: 'Marikit', habagat: 'Habagat',
  salihah: 'Salihah', agum: 'Agum', alon: 'Alon', lagud: 'Lagud', sulayman: 'Rajah Sulayman', lakandula: 'Lakandula', gabriela: 'Gabriela Silang', kudarat: 'Sultan Kudarat',
  humabon: 'Rajah Humabon', diego: 'Diego Silang', lamang: 'Lam-ang', humadapnon: 'Humadapnon', labaw: 'Labaw Donggon', bernardo: 'Bernardo Carpio',
  dagohoy: 'Francisco Dagohoy', urduja: 'Princess Urduja', aliguyon: 'Aliguyon', nurjana: 'Nurjana', taray: 'Taray', anwar: 'Anwar',
  sumuroy: 'Agustin Sumuroy', salamat: 'Magat Salamat', bantugan: 'Prince Bantugan', handyong: 'Handyong', tambuli: 'Tambuli', naimas: 'Naimas',
  sikatuna: 'Datu Sikatuna', kalangitan: 'Dayang Kalangitan', palaris: 'Juan Palaris', tuwaang: 'Tuwaang', agyu: 'Agyu', kuyag: 'Kuyag' };
export const CLASS: Record<HeroClass, readonly [name: string, gloss: string]> = {
  mandirigma: ['Mandirigma', 'warrior'], mandaragat: ['Mandaragat', 'navigator'], babaylan: ['Babaylan', 'healer'],
  panday: ['Panday', 'smith'], pantas: ['Pantas', 'sage'],
};
export const POST: Record<PostBonus, string> = {
  palay: 'more Palay', kahoy: 'more Kahoy', bakal: 'more Bakal', ginto: 'more harbor Ginto', dangal: 'more Dangal',
  tahananTax: 'more Ginto from your people', trainingTime: 'less training time', craftCost: 'cheaper equipment',
};
/** Skill name, what it does for a round, and the battle line when a leader uses it. */
export const SKILL: Record<ActiveSkillId, readonly [name: string, effect: (pct: number) => string, call: string]> = {
  sugod: ['Sugod', (n) => `your army attacks ${n}% harder`, 'calls the charge. Your army attacks harder.'],
  tuso: ['Tuso', (n) => `enemy attacks are ${n}% weaker`, 'springs a trick. The enemy attacks weaken.'],
  daluyong: ['Daluyong', (n) => `enemy defense is ${n}% lower`, 'strikes like a wave. The enemy guard breaks.'],
  hasik: ['Hasik', (n) => `your army defends ${n}% better`, 'raises the defenses. Your army stands firm.'],
};
/** The special skill of a hero in front of one kind of troops: effect, and what is said when it happens. */
export const STRIKE: Record<StrikeKind, readonly [name: string, effect: (pct: number, troops: string) => string, call: (troops: string) => string]> = {
  charge: ['Charge', (n, t) => `${t} attack ${n}% harder`, (t) => `${t} strike with all their strength.`],
  guard: ['Guard', (n, t) => `${t} take ${n}% less damage`, (t) => `${t} hold their ground.`],
  break: ['Break', (n) => `enemy defense is ${n}% lower`, () => 'The enemy guard opens.'],
  daze: ['Daze', (n) => `enemy attacks are ${n}% weaker`, () => 'The enemy hesitates.'],
};
export const PASSIVE: Record<PassiveSkillId, readonly [name: string, effect: (pct: number) => string]> = {
  tapang: ['Tapang', (n) => `your Talim attack ${n}% harder`],
  bihasa: ['Bihasa', (n) => `your Sagwan have ${n}% more health`],
  panalangin: ['Panalangin', (n) => `your army defends ${n}% better`],
  matibay: ['Matibay', (n) => `your Bantay have ${n}% more health`],
  mapanuri: ['Mapanuri', (n) => `your Mamamana attack ${n}% harder`],
};
export const COMMAND: Record<CommandSkillId, readonly [name: string, effect: (pct: number) => string]> = {
  pangunguna: ['Pangunguna', (n) => `your whole army attacks ${n}% harder in every round`],
  hangin: ['Hangin', (n) => `your army does ${n}% more damage in the first round`],
  armas: ['Armas', (n) => `your own equipment gives ${n}% more`],
  estratehiya: ['Estratehiya', (n) => `the bonus of your formation is ${n}% larger`],
};
export const ATTR: Record<keyof Attributes, string> = { lakas: 'Lakas', liksi: 'Liksi', tatag: 'Tatag', talino: 'Talino', pamumuno: 'Pamumuno' };
export const GEAR: Record<GearSlot, readonly [name: string, gloss: string]> = {
  sandata: ['Sandata', 'weapon'], panangga: ['Panangga', 'shield'], kasuotan: ['Kasuotan', 'garment'], alahas: ['Alahas', 'ornament'],
};
export const STAGE: Record<HeirStage, string> = { infant: 'Infant', child: 'Child', youth: 'Youth', adult: 'Adult' };
export const APT: Record<Aptitude, readonly [name: string, gloss: string]> = {
  pamamahala: ['Pamamahala', 'governing'], digma: ['Digma', 'war'], kalakalan: ['Kalakalan', 'trade'],
};
export const ROLE: Record<HeirRole, readonly [name: string, gloss: string]> = {
  regent: ['Regent', 'more of everything your kingdom makes'], marshal: ['Marshal', 'stronger attacks in battle'], envoy: ['Envoy', 'Ugnayan from each envoy journey'],
};
export const percent = (v: number): string => `${(v * 100).toFixed(1)}%`;

export const num = (v: number): string => Math.floor(v + 1e-9).toLocaleString('en-US');
export const compact = (v: number): string => (v >= 100_000 ? `${Math.floor(v / 1000)}k` : v >= 10_000 ? `${(Math.floor(v / 100) / 10).toFixed(1)}k` : num(v));
export const rate = (v: number): string => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(Math.abs(v) < 10 ? 1 : 0)}/h`;
export function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
export function span(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return m > 0 ? `${h} h ${m} min` : `${h} h`;
  return s % 60 > 0 ? `${m} min ${s % 60} s` : `${m} min`;
}
export const missingText = (c: Cost): string =>
  `You need ${(Object.entries(c) as [ResourceId, number][]).map(([k, v]) => `${num(v)} more ${RES[k][0]}`).join(' and ')}.`;

export function refusalText(r: Refusal): string {
  switch (r.code) {
    case 'BUILDER_BUSY': return 'Every builder is busy with another building.';
    case 'NOTHING_TO_CANCEL': return 'Nothing is being built.';
    case 'MAX_LEVEL': return 'Already at the highest level.';
    case 'NEEDS_KINGDOM_LEVEL': return `Raise Bahay-Hari to level ${r.amount} first.`;
    case 'NEEDS_OTHER_BUILDINGS': return `Two other buildings must reach level ${r.amount} first.`;
    case 'NOT_ENOUGH_RESOURCES': return missingText(r.missing ?? {});
    case 'TRAINING_BUSY': return 'Sanayan is already training a group.';
    case 'NEEDS_BUILDING': return `Build ${BLD[r.building ?? 'sanayan'][0]} to level ${r.amount} first.`;
    case 'INVALID_AMOUNT': return 'Choose an amount first.';
    case 'ALREADY_USED': return 'The first muster has already been called.';
    case 'STAGE_LOCKED': return 'Win the stage before this one first.';
    case 'FORMATION_LOCKED': return `This formation needs Bahay-Hari level ${r.amount}.`;
    case 'NOT_ENOUGH_TROOPS': return 'Some of those troops are no longer ready.';
    case 'EMPTY_ARMY': return 'Choose at least one troop to send.';
    case 'NO_PETITION': return 'That petition has already been heard.';
    case 'NEEDS_REPUTATION': return `Your people do not know you well enough for this yet. It needs ${r.amount}.`;
    case 'HERO_ABSENT': return 'That hero is not free for this post.';
    case 'SEATS_FULL': return 'Every court seat is taken. Call someone back first.';
    case 'ALREADY_POSTED': return 'That hero already holds this post.';
    case 'COMMANDER_AWAY': return 'Your leader has another duty now. Choose another leader, or bring them back first.';
    case 'NOT_FREE_TO_MEET': return 'She has her own work to do right now.';
    case 'STORY_LOCKED': return 'She is not ready to talk about that yet.';
    case 'NO_HEIR': return 'That is no longer possible for this heir.';
    case 'TOO_YOUNG': return 'This heir is still too young.';
    case 'HEIR_AWAY': return 'This heir is away on a journey.';
    case 'HEIR_RESTS': return 'This heir has fought today and needs rest.';
    case 'NEEDS_TITLE': return `A successor needs a title first. It takes ${r.amount} respect.`;
    case 'HERO_BUSY': return 'That hero already has another duty.';
    case 'SQUADS_FULL': return r.amount ? `Raise Bahay-Hari to level ${r.amount} to let one more hero lead troops.` : 'Every place is filled.';
    case 'SWEEP_LOCKED': return 'Win this stage with three stars to sweep it.';
    case 'NO_ATTEMPTS': return 'No repeat rewards left today.';
    case 'NOT_ENOUGH_TOKENS': return 'You do not have enough Panawagan Tokens.';
    case 'DAILY_LIMIT': return 'Ugnayan with them cannot rise any further today.';
    case 'NO_REQUEST': return 'They are not asking for this now.';
    case 'NEEDS_UGNAYAN': return `This needs ${r.amount} Ugnayan.`;
    case 'TRIAL_NOT_MET': return 'You have not passed their trial yet.';
    case 'NOT_ALLIED': return 'They are not your allies now.';
    case 'ENVOY_SENT': return 'You have already sent them an envoy today.';
    case 'FESTIVAL_SOON': return `You can hold another festival with them in ${r.amount} ${r.amount === 1 ? 'day' : 'days'}.`;
    case 'TRADE_CLOSED': return 'They refuse to trade with you.';
    case 'TRADE_LIMIT': return 'Your traders have carried all they can today.';
    case 'TRADERS_AWAY': return 'Your traders are resting between trades.';
    case 'STORAGE_FULL': return 'Your storage has no room for what you would receive.';
    case 'NO_SHIP': return 'That ship cannot do this now.';
    case 'SHIPYARD_BUSY': return 'Your harbor is already building a ship.';
    case 'HARBOR_FULL': return `Your harbor can hold ${r.amount} ships.`;
    case 'VOYAGES_FULL': return 'You cannot have more ships at sea now.';
    case 'NEEDS_REPAIR': return `Repair this ship first. It needs a condition of ${r.amount} to sail.`;
    case 'NO_ITEM': return 'That item is not available.';
    case 'GEAR_FULL': return `Your store holds ${r.amount} items. Discard one first.`;
    case 'NOT_ENOUGH_METAL': return `You need ${r.amount} more Bakal-Bituin.`;
    case 'NO_LETTER': return 'You have already answered this letter.';
    case 'NO_WALKS': return 'You have walked enough for now. Rest a while, and you can go out again.';
    case 'NO_TRIES': return 'You have no tries left in the watchtower today.';
    case 'BEATEN_THIS_WEEK': return 'You have already beaten this boss this week.';
    case 'NO_ALLIES_HERE': return 'No ally can join this battle.';
    case 'FESTIVAL_CLOSED': return 'The harvest festival is over for now.';
    case 'SOLD_OUT': return 'You have taken all of these.';
    case 'OVER_LIMIT': return 'This is more than your spending limit allows now.';
    case 'NOT_ENOUGH_PERLAS': return `You need ${r.amount} more Perlas.`;
    case 'NOT_ENOUGH_MARKS': return 'You do not have enough Ani Marks.';
    case 'NO_BAON': return 'You have no baon left. A new one is packed soon.';
    case 'TOO_FAR': return 'Your guide cannot get there yet.';
    case 'GUIDE_CANNOT': return 'Your guide cannot do that. Another hero might.';
    case 'CARED_TODAY': return 'Not again today. Tomorrow is another day.';
    case 'NOT_READY': return 'That is not ready to claim.';
    case 'MAX_STAR': return 'This hero already has every star.';
    case 'NOT_ENOUGH_FRAGMENTS': return 'You do not have enough Alaala Fragments.';
    case 'SKILL_LOCKED': return 'This hero has not learned that skill yet.';
    case 'MAX_SKILL': return 'This skill is already at its highest level.';
    case 'NOT_ENOUGH_HUSAY': return 'You do not have enough Husay Tokens.';
    case 'CHOICE_LOCKED': return 'That choice is not open now.';
    case 'HERO_AT_CAP': return `Heroes can reach level ${r.amount} at most until Bahay-Hari is upgraded.`;
    case 'NOT_ENOUGH_ARAL': return 'You do not have enough Aral.';
    case 'ROLE_TAKEN': return 'Another heir already has this role.';
    case 'OVER_ARMY_CAP': return `You can send ${r.amount} troops at most.`;
  }
}
export const EFFECT: Record<EffectName, readonly [label: string, unit: string]> = {
  perHour: ['Makes per hour', ''], housing: ['Room for people', ''], storage: ['Storage for each resource', ''],
  offlineHours: ['Works while you are away', ' h'], armyCap: ['Largest army', ''], trainingSpeed: ['Faster training', '%'],
  dangalCap: ['Dangal you can hold', ''], kingdomLevel: ['Kingdom Level', ''],
};
export const ITEM: Record<ItemId, readonly [one: string, many: string]> = {
  panawagan: ['Panawagan Token', 'Panawagan Tokens'], aralSmall: ['Small Aral', 'Small Aral'], aralMedium: ['Medium Aral', 'Medium Aral'],
  aralLarge: ['Large Aral', 'Large Aral'], husay: ['Husay Token', 'Husay Tokens'], perlas: ['Perlas', 'Perlas'], bituin: ['Bakal-Bituin', 'Bakal-Bituin'],
};
export const rewardText = (r: { readonly resources: Cost; readonly items: Granted['items'] }): string => [
  ...(Object.entries(r.resources) as [ResourceId, number][]).filter(([, n]) => n >= 1).map(([k, n]) => `${num(n)} ${RES[k][0]}`),
  ...(Object.entries(r.items) as [ItemId, number][]).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${ITEM[k][n === 1 ? 0 : 1]}`),
].join(', ');

export function noticeText(n: Notice): string {
  if (n.type === 'chests') return `Your finished missions gave you: ${rewardText(n.granted)}`;
  if (n.type === 'envoyHome') return `${HERO[n.hero]} is home with news`;
  if (n.type === 'shipReady') return 'Your new ship is ready';
  if (n.type === 'shipHome') return `${HERO[n.captain]} is home from the sea`;
  if (n.type === 'heirBorn') return 'An heir has come to your family';
  if (n.type === 'heirHome') return `${n.name ?? 'Your heir'} is home from the journey`;
  if (n.type === 'heirGrown') return `${n.name ?? 'Your heir'} is now ${{ infant: 'an infant', child: 'a child', youth: 'a youth', adult: 'an adult' }[n.stage]}`;
  if (n.type === 'petition') return 'A petitioner waits in the throne room';
  if (n.type === 'feat') return `Achievement: ${FEAT[n.id][0]}`;
  if (n.type === 'ruler') return `You are now Ruler Level ${n.level}`;
  if (n.type === 'built') return `${BLD[n.building][0]} is now level ${n.level}`;
  return n.type === 'trained' ? `${n.count} troops finished training` : `${n.count} wounded are ready again`;
}

/** Boss commanders by stage. Bible §19 names only the role; PROVISIONAL - NOT CANON: their names and words. */
export const BOSS: Readonly<Record<number, { readonly art: 'baha' | 'silim' | 'laho' | 'tuklaw' | 'unos' | 'alipato' | 'ulop'; readonly name: string; readonly role: string; readonly alt: string; readonly before: string; readonly skill: string; readonly beaten: string }>> = {
  5: {
    art: 'baha', name: 'Baha', role: 'Flood-bandit chief',
    alt: 'Baha, a scarred man with long wet hair and a red headcloth, leaning on a carved paddle before his fort in the rain',
    before: 'The flood took my fields, and no king came. So I learned to take, as the flood does. Now you come?',
    skill: 'Baha strikes like a flood. Your guard breaks.',
    beaten: 'Baha lays down his paddle. “I waited years for a king to come,” he says. “I had stopped waiting.” He opens the gate, and the stolen rice goes back down the river.',
  },
  10: {
    art: 'silim', name: 'Silim', role: 'Black-sail captain',
    alt: 'Silim, a woman with a white streak in her windblown hair, in dark woven armor, holding a rope on the deck of her warboat at dusk',
    before: 'You counted my boats. Good. Did you count the ones behind you? Go home, little river. The sea is already sold.',
    skill: 'Silim turns her sails and is gone. Your blows meet empty water.',
    beaten: 'Silim unties the black pearl from her neck and puts it in your hand. “This was my pay,” she says. “He pays all of us, from every shore. He never fights. He keeps accounts. When you find him, ask him what I was worth.”',
  },
  15: {
    art: 'laho', name: 'Laho', role: 'Coalition admiral',
    alt: 'Laho, a tall man with tied silver hair, in dark braided cord armor, holding knotted counting cords on the deck of his warship under an eclipsed sun',
    before: 'You think I made the sky go dark. I only sold rice on the day it did. Hungry people pay well, and frightened people pay twice. Come, then. I have counted your army too.',
    skill: 'Laho closes his line, boat against boat. Nothing gets through.',
    beaten: 'Laho puts his counting cords in your hand. Every knot is a sack, a dam or a rumor, and all of them lead to one name: Tuklaw. “He kept the harbors once,” Laho says. “He knew what everyone needed. It is a short step from there to the price.” Behind him, the sun comes back.',
  },
  20: {
    art: 'tuklaw', name: 'Tuklaw', role: 'Lord of the Black Sails',
    alt: 'Tuklaw, a lean man with grey at his temples and a polite smile, in indigo-black and gold cloth, his hand on a merchant’s scale on the deck of his fortress of ships',
    before: 'I kept the harbors for twenty years, and nobody learned my name. Then I closed one, for a week, and everyone did. You want to give them peace. I only ask who will pay for it.',
    skill: 'Tuklaw calls in every debt at once. His crews strike all together.',
    beaten: 'Tuklaw unties the ring of harbor keys from his belt and weighs it in his hand, out of habit. “I kept them open once,” he says. “It never paid.” He puts the keys in your hand. Behind him, crew after crew takes down the black sails, and there is only cloth, and people who want to go home.',
  },
  25: {
    art: 'unos', name: 'Unos', role: 'Queen of the nineteen islands',
    alt: 'Unos, a tall weathered woman with long gray-streaked hair and a crown of shells, in a heavy sea-green cloak, holding a steering oar on her great ship in the storm',
    before: 'I ruled nineteen islands. I know the name of every one, and now only the fish do. Your Council drew a map of the whole sea, and there was no place on it for us. So I came with the storm, to draw my own.',
    skill: 'Unos raises her oar, and the sea stands up with it. Your guard is swept back.',
    beaten: 'Unos takes off her crown and looks for somewhere dry to put it down. There is nowhere, so you hold it for her. “Nineteen,” she says. “Say that you will remember that it was nineteen.” The rain stops. On the rafts behind her, thousands of people stand up to see where they are.',
  },  30: {
    art: 'alipato', name: 'Alipato', role: 'Master of the forge',
    alt: 'Alipato, a huge grey-bearded smith with burn scars on his arms, in a dark tunic, a leather apron and a bronze shoulder plate, leaning on a great hammer that glows',
    before: 'They call me a thief. Yes, I took your anchors. A boat can wait. When my mountain opens its eyes, nothing on this sea will wait. One strike, the greatest ever heard, and it sleeps for another hundred years. So stand aside, king. Or hold the hammer.',
    skill: 'Alipato’s smiths close up like a door of iron. Your blows ring, and slide off.',
    beaten: 'Alipato strikes the gong all the same. The sound goes out over the whole sea, and the mountain does not even blink. He sits down. Then a lamp is lit on the horizon, and another, and then hundreds. “They heard it,” you say. “They are coming, with boats.” He looks at his hammer for a long time. “So that is what it is for,” he says.',
  },
  35: {
    art: 'ulop', name: 'Ulop', role: 'Keeper of the paths',
    alt: 'Ulop, a stern old woman with a long silver braid, in a hooded cloak of moss green fiber, leaning on a tall staff cut with hundreds of notches',
    before: 'I made the first path into this forest. I was nineteen, and proud of it. In ten years there was a road, and in twenty there was no hill left to look back from. So I have spent forty years taking the paths away again. You will not find me. You will not even find your own feet.',
    skill: 'Ulop’s people whistle from every side at once. Your soldiers turn around, and around again.',
    beaten: 'The fog goes up like a curtain. She is standing ten steps away, and she has been there the whole time. “You held on to each other,” she says. She sounds almost angry about it. “All those years, and nobody ever thought of that.” She sits down on a root, and suddenly she looks exactly as old as she is. “Well. You are here now. You may as well see what it is that I was hiding.”',
  },
};
/** The same skills when a boss uses them. */
export const BOSS_SKILL: Record<ActiveSkillId, (pct: number) => string> = {
  sugod: (n) => `the enemy attacks ${n}% harder`, tuso: (n) => `your attacks are ${n}% weaker`,
  daluyong: (n) => `your defense is ${n}% lower`, hasik: (n) => `the enemy defends ${n}% better`,
};

/** Who the player fights in each chapter, and the chapter's title (Bible §19). */
export const CHAPTER = [
  { title: 'Paglalatag', gloss: 'the founding', foe: 'River bandits', they: 'bandits', meet: 'The armies meet at the river.', safe: 'the river is safe' },
  { title: 'Limang Tubig', gloss: 'the five waters', foe: 'Black-sail raiders', they: 'raiders', meet: 'The armies meet on the shore.', safe: 'the strait is open' },
  { title: 'Ang Dilim', gloss: 'the eclipse year', foe: 'Coalition crews', they: 'crews', meet: 'The armies meet under a dark sun.', safe: 'there is rice in the harbors again' },
  { title: 'Hari ng Kapuluan', gloss: 'the ruler of the islands', foe: 'Black-sail crews', they: 'crews', meet: 'The armies meet at the five rivers.', safe: 'the sea belongs to everyone again' },
  { title: 'Ang Unos', gloss: 'the great storm', foe: 'The people without a shore', they: 'storm crews', meet: 'The armies meet in the rain.', safe: 'every people has a place on the map' },
  { title: 'Bundok Alab', gloss: 'the mountain of flame', foe: 'The smiths of the mountain', they: 'smiths', meet: 'The armies meet in falling ash.', safe: 'nobody was left under the mountain' },
  { title: 'Ang Ligaw na Gubat', gloss: 'the forest that leads astray', foe: 'The people of the forest', they: 'forest guards', meet: 'The armies meet somewhere in the fog.', safe: 'everyone has found the way home' },
] as const;
export const chapterOf = (stage: number) => CHAPTER[Math.min(CHAPTER.length, Math.ceil(stage / 5)) - 1]!;

/** The weather of Chapters 5, 6 and 7, by stage. PROVISIONAL - NOT CANON. */
export const WEATHER: Readonly<Record<number, string>> = { 21: 'Strong wind', 22: 'High waves', 23: 'Heavy rain', 24: 'The eye of the storm', 25: 'The great storm', 26: 'Falling ash', 27: 'The black steps', 28: 'Fire from the mountain', 29: 'Black smoke', 30: 'The mountain wakes', 31: 'Morning mist', 32: 'The signs that lie', 33: 'The hanging bridge', 34: 'A night without stars', 35: 'The white fog' };
export const weatherText = (stage: number, w: Partial<TroopCounts>): string =>
  `${(Object.entries(w) as [TroopType, number][]).map(([t, n]) => `${TRP[t][0]} hit ${Math.round(Math.abs(n - 1) * 100)}% ${n < 1 ? 'less hard' : 'harder'}`).join(', and ')}. It is the same for both sides.`;
export const fogText = (f: { readonly rounds: readonly number[]; readonly hit: number }, held: number): string =>
  `Fog hides the enemy in ${f.rounds.length === 1 ? 'the first round' : `the first ${f.rounds.length} rounds`}. Your army then hits ${Math.round((1 - f.hit) * 100)}% less hard. In a line (Hanay) your soldiers hold on to each other, and it is only ${Math.round((1 - f.hit) * held * 100)}%. The enemy knows every tree.`;
export const fireText = (f: { readonly rounds: readonly number[]; readonly loss: number }): string =>
  `Burning stones fall at the end of rounds ${f.rounds.slice(0, -1).join(', ')} and ${f.rounds.at(-1)}. Each time, both armies lose ${Math.round(f.loss * 100)}% of their troops. A shield wall (Pader) loses only half as many.`;
/** PROVISIONAL - NOT CANON: the watchtower and who waits there. */
export const shadowOf = (name: string): string => `Shadow of ${name}`;
export const bossOf = (r: BattleReport): { readonly art: 'baha' | 'silim' | 'laho' | 'tuklaw' | 'unos' | 'alipato' | 'ulop' | 'kintab' | 'dagundong' | 'sakim' | GiantId; readonly name: string; readonly role: string; readonly alt: string; readonly before: string; readonly skill: string; readonly beaten: string } | undefined => {
  if (r.giant) return GIANT[r.giant.id];
  if (r.challenge?.mode === 'isle') return isleChief(r.challenge.n);
  const boss = r.border ? undefined : BOSS[r.challenge ? r.challenge.boss ?? 0 : r.result.stage];
  return boss && r.challenge?.mode === 'tower' ? { ...boss, name: shadowOf(boss.name), skill: `The shadow uses ${boss.name}’s own skill.` } : boss;
};
/** The air over a battle: rain in Chapter 5, ash and fire in Chapter 6, fog in Chapter 7. */
export const skyOf = (r: BattleReport): 'storm' | 'fire' | 'mist' | null => {
  if (r.giant || r.rival || r.border || r.challenge?.mode === 'isle') return null;
  const stage = r.challenge?.mode === 'tower' ? r.challenge.boss ?? 0 : r.result.stage;
  return stage in WEATHER && (r.challenge?.mode !== 'tower' || stage % 5 === 0) ? stage > 30 ? 'mist' : stage > 25 ? 'fire' : 'storm' : null;
};
export const foeOf = (r: BattleReport): { readonly foe: string; readonly they: string; readonly meet: string } =>
  (r.giant ? { foe: GIANT[r.giant.id].name, they: 'giant', meet: 'The whole samahan is watching from the shore.' } : r.challenge?.mode === 'isle' ? isleByBattle(r.challenge.n) : r.border ? { foe: 'Border raiders', they: 'raiders', meet: 'The raiders wait behind the border stones.' } : r.challenge?.mode === 'tower' ? { foe: 'Tower guards', they: 'guards', meet: `The guards of Floor ${r.challenge.n} are waiting.` } : chapterOf(r.result.stage));

/** Chapter 2: the king meets each of the five regions (Bible §6, §19). Chapter 3: famine, fear of an omen, and sabotage traced to the coalition. Chapter 4: the Council at Limang Ilog, its defense, and Tuklaw. PROVISIONAL - NOT CANON: the scenes and words. */
export const STORY: Readonly<Record<number, { readonly before: string; readonly after: string }>> = {
  6: {
    before: 'A trader from the Ilaya Confederacy shows you an empty ledger. Three boats left your harbor this month, and black sails met all three.',
    after: 'The Ilaya trader writes your name in the ledger, in the column for debts. “Ours,” she explains. “We pay those.”',
  },
  7: {
    before: 'A warboat of the Dagat-Pulo League lies broken on an islet. Its crew has held the beach for two days. They have not asked for help.',
    after: 'The Dagat-Pulo captain looks at your troops, then at his boat. “We had them tired for you,” he says. Then he laughs, and shares the last of his water.',
  },
  8: {
    before: 'A village on stilts flies the green cloth of Tabid, the sea house of the Three Sultanates. The raiders want its boats by nightfall.',
    after: 'The village elder receives you formally, with every title you own and two that you do not. The other two houses will hear of this, she says, and they will argue about it for a month.',
  },
  9: {
    before: 'In the raiders’ cove lie bales of cloth from the Amihan Coast. Each took a weaver one season. The raiders are using them as tents.',
    after: 'The Amihan weavers count the bales and find one more than was stolen. They fold it and give it to you. It would be rude to ask how they knew your colors.',
  },
  10: {
    before: 'An elder has walked down from the Hagdanan hills to see the sea for the first time. The rice in that fort is from her terraces. She will watch how you take it back.',
    after: 'The elder from Hagdanan looks at the rice, and at you. “You did not keep any,” she says. She sounds surprised, and a little less suspicious.',
  },
  11: {
    before: 'The rains did not come. In the driest month of the year, armed crews walk up to the last full granary in the valley and offer to buy it, at a price that is really a threat.',
    after: 'The granary stands. An old farmer opens the door, looks in, and closes it again quickly, as if the rice might leave. Now it must be shared.',
  },
  12: {
    before: 'At noon the sun goes dark. The elders know what such a day asks for: stay together, make noise, wait. But strangers on the hill are telling people to sell everything and run.',
    after: 'The strangers were paid to shout. The elders bring out the gongs, and everyone makes noise together until the light returns. You have never heard anything so loud, or so calm.',
  },
  13: {
    before: 'The dam above the village broke in the night. The timbers did not rot. Someone sawed through them, and crews are waiting below to buy the dry fields.',
    after: 'Under the broken timbers, a child finds a saw with a black cord on its handle. Hiyas has seen such cords before, on sacks in the harbor.',
  },
  14: {
    before: 'The black cords lead to a storehouse deep in the mangroves. There is rice from five peoples inside, enough to end the famine. It was never lost. It was waiting for a better price.',
    after: 'You walk between the sacks. Some were already missing in the month before the drought. Someone knew that a hungry year was coming, and prepared for it.',
  },
  15: {
    before: 'The harbor of the coalition lies under the last of the dark. There are ships here from every shore. Nobody was born to this fleet. Every crew was hired.',
    after: 'Half of the hired crews put down their weapons and ask whether you also need sailors. The other half have already gone, to tell Tuklaw.',
  },
  16: {
    before: 'You have called the five peoples to Limang Ilog, where the five rivers meet and the old Council once sat. The first boats are at the landing. So are black sails, and they are asking the guests to turn back.',
    after: 'The guests step onto the landing, one by one. An old boatman ties up the last boat. He tied up his first one here, he says, for the Council before the famine.',
  },
  17: {
    before: 'There is no signal from the sandbar. Without its fires, the boats that come at night will find the rocks before they find you.',
    after: 'The fires burn again. All night, small lights come up the river in a long line, and nobody hits a rock.',
  },
  18: {
    before: 'The hall is full for the first time in years when the horns sound outside. Tuklaw has learned what you are building here. He would like it to stop tonight.',
    after: 'Nobody ran. When you come back in, the delegates are holding the doors from the inside, with benches, and are already arguing about whose idea it was.',
  },
  19: {
    before: 'Behind this wall, Tuklaw keeps the crews who owe him money. Most of them would rather be at home. The guards at the gate are there for them, not for you.',
    after: 'You burn the list of debts at the gate. Some of the crews leave at once. Many stay, and ask which way the fortress is. They know every rope of it.',
  },
  20: {
    before: 'His fortress has no land under it, only ships tied to ships. “Everything I have was bought,” Tuklaw likes to say. This morning, some of it is untying itself.',
    after: 'The black sails are down. At Limang Ilog, the mats are laid out in a circle, and the peoples are waiting for you.',
  },
  21: {
    before: 'The black sails are gone, and the sea should be quiet. But at noon all the birds fly inland. Behind them comes a storm, months too early. In front of the storm there are boats, more than anyone can count.',
    after: 'They fought like people with nothing behind them. On the beach you find what they had carried up first, before any rice: clay pots of earth, each with a small tree in it.',
  },
  22: {
    before: 'The wharf stands knee-deep in water, and the strangers row over it as if it were a road. An old sailor listens to their song. “The Walang-Pampang,” he says. “The people without a shore. My grandmother sang that they were coming.”',
    after: 'You give water to a wounded rower, and she laughs. “You have wells,” she says. “Of course you have wells.” Her island had wells too, until the sea came up through them.',
  },
  23: {
    before: 'Behind the reef lies a whole town of rafts, tied together, and the wind is pulling it apart. Their queen has put her best crews in front of it. She thinks that you have come for the rafts.',
    after: 'On the rafts are grandparents, weavers, goats and a school. The ropes are giving way, one by one. Nobody there asks who won.',
  },
  24: {
    before: 'At midnight the wind stops. There are stars straight above you, and a wall of cloud all around. The old sailor does not like it. “This is the eye,” he says. “We have as long as it takes to cook rice. So do they.”',
    after: 'The last captain lays down his oar. “She promised us a shore,” he says. “She has not slept since.” Then the wind comes back, from the other side.',
  },
  25: {
    before: 'In the middle of the storm is a ship, the Huling Pampang, the Last Shore. It was built from the houses of nineteen islands, and it still has their doors and windows. Somebody has left a lamp in one of them.',
    after: 'In the morning the sea is flat and very bright. The map of the Council lies on a wet table. Everyone looks at the empty places on it, and then at you.',
  },
  26: {
    before: 'This morning, eleven boats in your harbor have no anchors. The kitchen has no pots. On the beach you find footprints, all of them black with ash.',
    after: 'In their boats lie anchors, plows, hinges and one very old spoon. On each piece hangs a strip of palm leaf with the name of its owner. They mean to bring everything back.',
  },
  27: {
    before: 'The island has no beach, only black steps that go down into the sea, and guards on every step. Between two waves you can hear it: hammers, hundreds of them, and all in time.',
    after: 'One of the guards sits down next to your cook and asks for water. “We strike in turns, day and night,” she says. “My grandmother did it too. As long as the mountain hears us, it sleeps. This year, it turned over.”',
  },
  28: {
    before: 'Stones as big as bread ovens fall out of a clear sky. The guards at the second gate do not even look up. They only take one step to the left.',
    after: 'Behind the gate lies the forge town. The oldest smiths sit on the steps and count the strokes, so that nobody misses one. Nobody here has slept through a night since the rains. Nobody has packed, either.',
  },
  29: {
    before: 'Above the town hangs the gong. It is wider than your throne room, and everything that was ever stolen went into it, or into the fires under it. In front of it stand the last guards. They are very tired.',
    after: 'The guards let you touch it. It is the most beautiful thing that anyone has ever made out of cooking pots, and it will not put anything to sleep. Up at the crater, the smoke has stopped drifting. It stands straight up now, like a tree.',
  },
  30: {
    before: 'The ground hums under your feet. Alipato stands alone in front of the gong, with a hammer that no two of your soldiers could lift, and he has already started to raise it.',
    after: 'By midnight there are more boats at the black steps than there are waves. Five peoples, nineteen villages and your own harbor pass children, goats and grandmothers from hand to hand. Alipato is the last to leave. He counts everyone twice.',
  },
  31: {
    before: 'Every island is building boats for the families of the burned mountain, and the best trees stand in one old forest. Nineteen woodcutters went in on Monday. On Thursday they came out again at the place where they had gone in. Nobody was hurt. Their axes had been cleaned, and wrapped in leaves.',
    after: 'You take one step off the path to look at a flower, and the path is gone. Not hidden. Somebody has rolled up the moss and carried it away. Far off, a person laughs, and it is not an unkind laugh.',
  },
  32: {
    before: 'There are signs at every fork, beautifully carved. The first one says “Water”. The second one says “Home”. You follow the second one for half a day, and it leads you back to the first.',
    after: 'Habagat finds out how it is done. The posts stand on wooden pins, and at night somebody comes and turns them. Under each post lies a small bundle: rice, salt and a dry pair of socks, for whoever gets lost.',
  },
  33: {
    before: 'A bridge of rattan hangs over a gorge with no bottom, only white. The guards on the far side do not shout. They ring one small bell, and more bells answer it, from places where there cannot be anybody.',
    after: 'Behind the bridge the fog opens, and there are lamps. A whole village hangs up here between the trees, with bridges for streets. Three hundred people look down at you without a word. They have already packed.',
  },
  34: {
    before: 'It is so dark that your soldiers call out their names, to be sure that they are still there. Forty names go down the line. Then the forest calls out the forty-first. It is the cook’s.',
    after: 'The cook was sitting by a fire with six forest guards, teaching them to make rice cakes. “They only wanted to know if we would shoot at a voice,” the cook says. “I said that we would not. I hope that was right.”',
  },
  35: {
    before: 'On the last hill the fog is as white as milk, and just as thick. Something enormous is standing in it. You cannot see it, but the wind goes around it. Somewhere in front of it, a staff knocks twice on a root.',
    after: 'It is a tree. Thirty of your soldiers join hands, and they do not reach around it. Under it stand thousands of small ones, each with a tiny fence of twigs. Ulop has planted one for every tree that ever went down her road. She has a hundred and six still to go.',
  },
};

/** Who led the player's side: a hero, or an heir at the border. `name` is the heir's. */
export const captainOf = (r: BattleReport): { readonly art: HeroId | 'heir1' | 'heir2' | 'heir3'; readonly name: string } =>
  (r.border ? { art: (['heir1', 'heir2', 'heir3'] as const)[r.border.heir % 3]!, name: r.border.name } : { art: r.leader, name: HERO[r.leader] });
/** The hero in front of these troops in a battle; null = none, or not known. */
export const heroAt = (r: BattleReport, side: 'player' | 'enemy', t: TroopType): HeroId | null => (side === 'player' ? r.squads[t] : r.rival?.squads?.[t]) ?? null;
/** The other side's special skills, seen from the player's side. */
export const FOE_STRIKE = (k: StrikeKind) => (n: number, t: string): string => (k === 'break' ? `your defense is ${n}% lower` : k === 'daze' ? `your attacks are ${n}% weaker` : STRIKE[k][1](n, `their ${t}`));
