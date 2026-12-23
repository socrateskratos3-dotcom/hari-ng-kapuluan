import type { IsleId, IsleTaleId } from '../application';

interface Chief { readonly art: 'kintab' | 'dagundong' | 'sakim'; readonly name: string; readonly role: string; readonly alt: string; readonly before: string; readonly skill: string; readonly beaten: string }
interface Words { readonly name: string; readonly gloss: string; readonly rumor: string; readonly foe: string; readonly they: string; readonly meet: string; readonly paths: readonly string[]; readonly finds: readonly string[]; readonly chief: Chief; readonly end: string }
/** PROVISIONAL - NOT CANON: islands, people and tales. All of them are made up. */
export const ISLE: Readonly<Record<IsleId, Words>> = {
  alitaptap: {
    name: 'Alitaptap', gloss: 'Island of fireflies', rumor: 'Boats follow its lights at night, and wake up on the rocks.',
    foe: 'Wreckers', they: 'wreckers', meet: 'The wreckers put out their false lamps.',
    paths: ['Crabs move aside, one after the other, like polite guards.', 'Only mangroves here, and the sound of water.', 'Someone swept this path today.', 'The sand is warm. You find old footprints, and make new ones.'],
    finds: ['A chest hangs in a tree, where the tide cannot reach it.', 'Under the roots lies a bag that somebody meant to come back for.', 'A broken boat still keeps its cargo dry.'],
    chief: {
      art: 'kintab', name: 'Kintab', role: 'The wrecker with a hundred lamps', alt: 'Kintab, a woman in dark blue with many small lamps and shining shells on her sash',
      before: 'Pretty, are they not? Each lamp was a boat. I never touched one of them. They all came to me.',
      skill: 'Kintab uncovers all her lamps at once. Your army cannot see.',
      beaten: 'Kintab puts out her lamps, one by one. Without them the real fireflies shine again. “I had forgotten those,” she says. From now on she lights the safe way in.',
    },
    end: 'You have seen all of Alitaptap. Its lights now show boats the safe way home.',
  },
  kulog: {
    name: 'Kulog', gloss: 'Island of thunder', rumor: 'It thunders there each noon, under a clear blue sky.',
    foe: 'Cliff bandits', they: 'bandits', meet: 'Drums roll from the cliffs. The bandits come down.',
    paths: ['The ground hums under your feet.', 'Warm stones, and a lizard who owns them.', 'Black sand. It keeps your footprints for a long time.', 'You wait for the thunder. It waits for you.'],
    finds: ['Behind a small waterfall stands a dry chest.', 'The bandits hid this well, but not from a goat.', 'A split rock shows a warm hollow, and something shines in it.'],
    chief: {
      art: 'dagundong', name: 'Dagundong', role: 'The man who sells thunder', alt: 'Dagundong, a very big man with a shaved head, a great drum on his back and two heavy drumsticks',
      before: 'Villages pay me to keep the thunder away. It is good work. I only have to stop drumming.',
      skill: 'Dagundong beats the great drum. Even the rocks step back.',
      beaten: 'Dagundong sits down on his drum. “Nobody ever asked me to play for joy,” he says. That night he does. Three villages dance, and nobody pays.',
    },
    end: 'You have seen all of Kulog. The only thunder now comes with rain, as it should.',
  },
  gumagalaw: {
    name: 'Gumagalaw', gloss: 'The island that moves', rumor: 'Three captains have drawn it on their maps, each in another place. All three are right.',
    foe: 'Shell hunters', they: 'hunters', meet: 'The hunters pick up their hammers and their spears.',
    paths: ['You could swear that this hill was on your left before.', 'The trees all lean the same way, as if they were in a slow wind.', 'The ground rises a little, and sinks a little. Like breathing.', 'No bird here has a nest from last year.'],
    finds: ['The hunters left this behind. They were running from something slow.', 'Between two plates of stone lies treasure from a hundred shores.', 'A chest grows out of the moss. It has traveled far.'],
    chief: {
      art: 'sakim', name: 'Sakim', role: 'Captain of the shell hunters', alt: 'Sakim, a lean older man with a grey beard, a coat of polished shell plates and a long iron hook',
      before: 'You still think that you stand on stone? Look closer. It is one shell, the biggest in the world. And I will sell it in pieces.',
      skill: 'Sakim strikes the iron deep into the ground. The whole island trembles.',
      beaten: 'Sakim drops his hook. The ground rises, and far away an old head lifts out of the sea and looks at him for a long time. He takes off his coat of shell, puts it down, and never hunts again.',
    },
    end: 'You have seen all of Gumagalaw. She is a turtle, older than any kingdom. She lets you walk on her back once more, slowly, toward home.',
  },
};
/** `says`: what the guide does, and what comes of it. The first way needs something from the guide. */
export const ISLE_TALE: Readonly<Record<IsleTaleId, { readonly title: string; readonly line: string; readonly says: readonly [readonly [string, string], readonly [string, string]] }>> = {
  net: { title: 'Stuck in the roots', line: 'A fisherman’s boat is stuck between mangrove roots, and the tide is rising. He is telling the boat what he thinks of it.',
    says: [['Lift the boat out', 'One deep breath, one great pull, and the boat is free. The fisherman looks at the boat, then at you, and gives you half of his catch.'], ['Wait for the tide with him', 'The water does the work. He shares his rice and three stories about the boat.']] },
  bridge: { title: 'A bridge of old rope', line: 'A rope bridge hangs over a channel. Half of the steps are gone. The other half are thinking about it.',
    says: [['Run across', 'The steps fall behind you, one after the other, always one too late. On the other side lies a bag that nobody could reach.'], ['Build a new one', 'It takes all morning. Now everyone can cross, and some good wood is left over.']] },
  shell: { title: 'The humming shell', line: 'A shell as big as a basket lies in the sand. It hums, but there is no wind.',
    says: [['Listen to the tune', 'It is not a tune. It is a count: nine steps, then five. You walk them, and dig, and laugh.'], ['Take it with you', 'It hums the whole way home. A trader pays well to have it hum for someone else.']] },
  lamp: { title: 'The firefly tree', line: 'An old woman sits under a tree full of fireflies. “They leave,” she says. “Too many lamps on this island. Soon nobody will know the real ones.”',
    says: [['Promise that the lamps will go out', 'She looks at you for a long time and believes you. She tells every village on the coast who gave that promise.'], ['Sit with her and watch', 'You both say nothing until morning. It is the best talk you have had in weeks.']] },
  steam: { title: 'The field of steam', line: 'Hot steam shoots out of the ground, here and there and everywhere. Something metal shines in the middle.',
    says: [['Walk straight through', 'You walk slowly, and do not flinch once. In the middle lies star iron, still warm.'], ['Go around', 'The long way leads through a quiet wood with very good timber.']] },
  goat: { title: 'A goat on a cliff', line: 'A goat stands on a cliff where no goat can stand. Around its neck hangs a bag of gold. It looks at you and chews.',
    says: [['Climb after it', 'Up, left, up again. The goat lets you win on the last step. It wanted company, not gold.'], ['Offer it sweet potatoes', 'It comes down, eats all of them, and leaves with the gold. But it shows you a field where more grow.']] },
  marks: { title: 'The black stone', line: 'A black stone is covered with small cuts. Some are old and soft. Some are from last week.',
    says: [['Read them', 'It is a calendar of the thunder: each noon, for two years, and never on a rainy day. No sky works like that. Someone is drumming.'], ['Copy them for later', 'Your scholars are delighted. They argue about it for days and pay you to be allowed to.']] },
  drums: { title: 'The silent village', line: 'In this village nobody speaks loudly. “It hears us,” a child whispers, and points at the cliffs. “We pay, and still it comes.”',
    says: [['Beat a drum yourself', 'You take their festival drum and strike it hard, in the middle of the square. Nothing falls from the sky. A second drum joins you, then twenty.'], ['Stay for the night', 'You keep watch at their gate. In the morning they stand a little straighter.']] },
  shore: { title: 'The beach that left', line: 'You turn around. Your boat is still there. The beach is not where it was.',
    says: [['Work out where it went', 'You watch the sun, the birds and one floating coconut. The sea did not move. The island did, by forty steps. You write it down, and your hand shakes a little.'], ['Tie the boat to a tree', 'If the island goes, the boat comes along. On the way you find what others have lost here.']] },
  chain: { title: 'The iron spike', line: 'The hunters have driven a great iron spike into the ground. Around it the moss is turning brown.',
    says: [['Pull it out', 'It comes out slowly, and then all at once. Deep below you something breathes out. The iron is of the finest kind.'], ['Dig it free, little by little', 'By evening it lies on its side. The ground feels warmer, and you keep the wooden beams.']] },
  pool: { title: 'The dark pool', line: 'You come to a round, dark pool. You look into it. Then it blinks.',
    says: [['Stand still and let it look', 'You do not step back. The great eye looks at you, and at what you carry, and at what you do not carry. Then it closes, gently. Pearls lie on the bank.'], ['Bow, and walk away backward', 'Slowly, politely, one step after the other. Halfway you step on a purse.']] },
  hunter: { title: 'The young hunter', line: 'A young hunter sits apart from the others with his hammer on his knees. “They say it is only a rock,” he says. “Rocks do not sing at night.”',
    says: [['Ask him to come with you', 'He leaves the hammer where it lies. Two of his friends come after him, and they show you the camp from behind.'], ['Tell him to go home', 'He nods and starts to walk. Later you hear that he told everybody on the way.']] },
  ride: { title: 'The hill that rises', line: 'The hill under you begins to rise. Trees bend, birds fly up, and the whole slope turns slowly toward the sea.',
    says: [['Run to the top', 'You run while the ground lifts you, and for a moment you see it all: the round shell, the four great fins, the sea on every side.'], ['Hold on to a tree', 'You hold on, and laugh, because what else can one do? Fruit falls all around you.']] },
};
export const isleChief = (n: number, per = 3): Chief | undefined => (n % per === 0 ? ISLE[(Object.keys(ISLE) as IsleId[])[n / per - 1]!]?.chief : undefined);
export const isleByBattle = (n: number, per = 3): Words => ISLE[(Object.keys(ISLE) as IsleId[])[Math.ceil(n / per) - 1]!]!;
