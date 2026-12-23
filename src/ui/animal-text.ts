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
};
