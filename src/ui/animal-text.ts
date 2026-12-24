import type { CompanionId } from '../application';

interface Words { readonly name: string; readonly kind: string; readonly alt: string; readonly young: string; readonly arrival: string; readonly about: string; readonly ate: readonly string[]; readonly played: readonly string[] }
/** PROVISIONAL - NOT CANON: names and tales. */
export const ANIMAL: Readonly<Record<CompanionId, Words>> = {
  tiyaga: {
    name: 'Tiyaga', kind: 'Carabao', alt: 'Tiyaga, a carabao with great curved horns and a red woven cloth', young: 'Tiyaga, a carabao calf with a red ribbon and a small bell',
    arrival: 'A farmer brings a calf to your gate. It will not follow the rope, the whistle or the farmer. Then it sees you, walks past four guards, and leans on your leg.',
    about: 'Tiyaga means patience. Nobody has ever seen her hurry, and nobody has ever seen her stop.',
    ate: ['Tiyaga eats slowly and looks at you the whole time.', 'She finishes the grass, then tries your sash.', 'She chews. The evening becomes calmer.'],
    played: ['You both sit in the mud. Your chamberlain says nothing, loudly.', 'She pushes you with her head. For her, that was gentle.', 'She lets a small bird ride on her back all afternoon.'],
  },
  tilaok: {
    name: 'Tilaok', kind: 'Labuyo, the wild rooster', alt: 'Tilaok, a proud wild rooster with copper feathers and a long blue-green tail', young: 'Tilaok, a striped chick with its wings held out',
    arrival: 'Each morning this week, something very small has shouted under your window. Today the guards catch it. It is a chick, and it is not sorry.',
    about: 'Tilaok means the crowing of a rooster. He believes the sun comes up because he tells it to.',
    ate: ['He eats one grain, crows, and eats another.', 'He gives the best grain to a hen, and pretends he did not.', 'He looks into the empty bowl, then at you, then into the bowl.'],
    played: ['He chases your shadow and wins.', 'He crows at noon to see what the sun will do.', 'He stands on your shoulder and looks down at everyone taller.'],
  },
  mulat: {
    name: 'Mulat', kind: 'Tarsier', alt: 'Mulat, a small tarsier with great amber eyes and an indigo cloth, holding a branch', young: 'Mulat, a small tarsier with great amber eyes, holding a branch',
    arrival: 'The night watch says that someone is watching them. They are right. Two amber eyes look down from the beam above your seat. They have been to every council this month.',
    about: 'Mulat means with open eyes. He forgets nothing he has seen, and he has seen everything. He is shy: please talk softly.',
    ate: ['He takes a cricket from your hand and bows, or it looks like a bow.', 'He eats without looking down. He is looking at you.', 'He hides one cricket for later. You saw. He saw that you saw.'],
    played: ['You both keep still. He wins. He always wins.', 'He jumps from beam to beam and makes no sound at all.', 'You hide a shell. He finds it before you have hidden it.'],
  },
  pilyo: {
    name: 'Pilyo', kind: 'Pilandok, the mouse-deer', alt: 'Pilyo, a slim mouse-deer with white stripes on the throat and a green and gold sash', young: 'Pilyo, a tiny mouse-deer with great dark eyes and a leaf on the head',
    arrival: 'Somebody has eaten the flowers in the council hall. The guards follow very small footprints around the palace, twice, and end up behind themselves. Then something bumps into your foot and looks up.',
    about: 'Pilyo means naughty. He is no taller than your knee, and he has never lost an argument.',
    ate: ['He eats the leaf, the fruit, and then the list of what he may eat.', 'He takes one fruit and looks innocent. Two are missing.', 'He eats politely until you look away.'],
    played: ['He runs between the legs of six guards. Six guards sit down.', 'You hide. He hides better. It becomes evening.', 'He taps the floor with one foot. It means: again.'],
  },
  payapa: {
    name: 'Payapa', kind: 'Pawikan, the sea turtle', alt: 'Payapa, a great sea turtle with a shining shell and a garland of small shells', young: 'Payapa, a newly hatched sea turtle that lifts one flipper',
    arrival: 'At sunrise a whole nest hatches under your watchtower. You and the guards keep the birds away until every hatchling has reached the water. One turns around, comes back up the beach, and waves.',
    about: 'Payapa means peaceful. She swims wherever she likes, for as long as she likes, and always comes back to your beach.',
    ate: ['She eats sea grass and closes her eyes. It must be very good sea grass.', 'She eats so slowly that the tide comes in.', 'She offers you a piece. You are now a turtle too.'],
    played: ['She swims under your boat and comes up on the other side, pleased.', 'A wave carries both of you up the beach. She asks for another.', 'You race on the sand. You are told not to win.'],
  },
  tanaw: {
    name: 'Tanaw', kind: 'Philippine eagle', alt: 'Tanaw, a great Philippine eagle with a raised crest, a white chest and wings half open', young: 'Tanaw, a white eagle chick with a wild crest and a very serious look',
    arrival: 'After the storm, a scout finds a chick on the forest floor and a broken branch above it. You have a new nest built in the highest tree of your garden. The chick looks at the nest, then at you, and moves in.',
    about: 'Tanaw means the view from far away. She sees a boat before the sea does, and she flies free over the whole kingdom.',
    ate: ['She eats the fish and looks at you as if you had caught it badly.', 'She raises her crest. The cook bows without knowing why.', 'She leaves you the tail. It is an honor.'],
    played: ['She drops a leaf from the sky. You catch it. She drops a bigger one.', 'She flies one circle around the palace, and everyone stands a little straighter.', 'She teaches you to stare. You blink first.'],
  },
};
