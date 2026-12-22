import type { FactionId, RequestId, TrialId } from '../application';

/** What each people asks for, and what happens if the player helps. All invented for this game. */
export const REQUEST: Record<RequestId, readonly [ask: string, thanks: string]> = {
  ferry: ['The river took three of our ferries in one night. We can build more, if you can spare the timber.', 'By the next market day, the ferries run again.'],
  tools: ['Our goldsmiths are ready, but their hammers are worn to the handle. Can you send iron?', 'A week later, a small, perfect gold bead arrives for your table.'],
  oathFeast: ['Two towns that fought for years will swear peace. A peace needs a feast. Will you send rice?', 'The feast lasts two days. Your name is said at both ends of the table.'],
  crews: ['Our crews rowed all week to chase raiders. They came home hungry. Will you feed them?', 'They sing a song about your rice. It is not a respectful song, but it is a grateful one.'],
  nails: ['Six hulls wait on the beach for want of iron. Help us finish them before the wind turns.', 'Six new boats pass your harbor, and every crew waves.'],
  wager: ['Two captains made a foolish wager, and the loser cannot pay. Settle it quietly, before it becomes a feud.', 'The captains now insist that they never argued.'],
  wall: ['A terrace wall has fallen. We have the hands and the stone, but we need iron tools.', 'The wall is standing before the next rain.'],
  roofs: ['A storm took the roofs from nine houses. Will you send wood?', 'Nine families sleep dry. The elders remember who sent the wood.'],
  seed: ['The birds came early, and we lost our seed rice. Lend us some, so that we can plant.', 'In the planting season, they send you back a basket from the first field.'],
  ribs: ['Our boats have good masters and tired wood. Send timber for new ribs, and they will sail for another ten years.', 'The oldest boat comes to your harbor to show you her new ribs.'],
  teacher: ['Our teacher’s house is too small for all who want to learn. Will you help us to build a bigger one?', 'The new house is full on its first morning.'],
  flood: ['The river rose over our fields. We will manage by the next harvest, but not before it. Can you send rice?', 'Boats carry your rice up the valley, house by house.'],
  looms: ['Our looms are older than the weavers. Send good wood, and we will make new ones.', 'The first cloth from the new looms is yours, they say. It is very plain, and very fine.'],
  drought: ['The rain has forgotten us this year. Will you sell us rice at a friend’s price, which is nothing?', 'They write down the amount, though you told them not to.'],
  lamp: ['Boats miss our shore at night. We want to keep a fire burning on the point. Help us to pay the keepers.', 'The fire can be seen from far out at sea.'],
};
/** The one great test before a pact. */
export const TRIAL: Record<TrialId, readonly [ask: string, done: string]> = {
  ledger: ['The towns share one purse for hard years. Whoever wants a pact must first put gold in it.', 'Your gold is in the shared purse, and your name is in the ledger.'],
  strength: ['We follow those who can stand in a storm. Show us that you have broken Baha’s hold on the river.', 'They have heard how Baha was beaten, and they tell it better than you do.'],
  fairness: ['The elders want to know how you judge your own people. Hear their petitions, and we will listen at the door.', 'The elders listened. They did not agree with everything, and they told you so. They trust you more for it.'],
  tabid: ['The house of the sea asks for timber, for a boat that both our peoples will sail.', 'The boat is on the water, with a crew from both shores.'],
  lawa: ['The house of the lake asks you to help to pay for the copying of old songs and family records, before they are lost.', 'The records are safe, and you may ask to hear them read.'],
  ilog: ['The house of the river valley asks for rice, to fill the storehouses that everyone shares.', 'The storehouses are full, and the doors are open to all three houses.'],
  word: ['You have promised us much, and promises are light. Send rice and timber before the dry season, on the day you name.', 'It came on the day you named. Nothing more needed to be said.'],
};
export const HOUSE = { tabid: 'House Tabid, of the sea', lawa: 'House Lawa, of the lake', ilog: 'House Ilog, of the river valley' } as const;
export const PACT: Record<FactionId, string> = {
  ilaya: 'The oath is spoken aloud, written down twice, and read back to you.',
  dagatPulo: 'Forty boats come into your bay at once, with drums. It is a friendly visit. They wanted you to wonder for a moment.',
  hagdanan: 'The elders talk until morning. Then the oldest one nods, and it is done.',
  kasultanan: 'The houses speak one after another, each in its own way. You answer each of them in turn.',
  amihan: 'They measure out a length of cloth, cut it in two, and give you half.',
};
