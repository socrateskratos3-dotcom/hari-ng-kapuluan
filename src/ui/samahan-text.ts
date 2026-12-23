import type { GiantId } from '../application';

/** PROVISIONAL - NOT CANON: storybook beasts of the game's own. They are not spirits, and nobody kills them. */
export const GIANT: Readonly<Record<GiantId, { readonly art: GiantId; readonly name: string; readonly role: string; readonly alt: string; readonly before: string; readonly skill: string; readonly beaten: string }>> = {
  buwaya: {
    art: 'buwaya', name: 'Batong Likod', role: 'The hill that swims', alt: 'Batong Likod, a crocodile as big as a hill, with trees and mossy stone on its back, rising from the river',
    before: 'The fishers thought it was an island. They had tied their boats to it for a hundred years. This morning the island woke up, hungry.',
    skill: 'Batong Likod slams its tail. The whole river stands up.', beaten: 'Batong Likod yawns, turns around twice, and swims back to deep water. By evening, birds are nesting on the island again.',
  },
  pugita: {
    art: 'pugita', name: 'Inang Pugita', role: 'Keeper of lost nets', alt: 'Inang Pugita, a giant red octopus covered in shells and old fishing nets, rising from the sea under the moon',
    before: 'Every net that was ever lost is on her head, and she wants to know who threw them there. She has eight arms to ask with.',
    skill: 'Inang Pugita clouds the sea with ink. Nobody can see where to strike.', beaten: 'The fishers cut the last old net off her, and she looks at them for a long time. Then she sinks, and leaves a pearl-white shell on the beach for each boat.',
  },
  baboy: {
    art: 'baboy', name: 'Haring Pangil', role: 'The mountain that runs', alt: 'Haring Pangil, a wild boar as big as a mountain, with vine-wrapped tusks and ferns on its shoulders, at sunset',
    before: 'It ate one terrace of sweet potatoes and liked it. There are nine hundred terraces, and it can count.',
    skill: 'Haring Pangil charges. The ground forgets to stay still.', beaten: 'Haring Pangil sits down, and the valley shakes. The farmers leave it one field of sweet potatoes, far from the houses. It seems fair to everyone.',
  },
};
export const COLORS = [['Red', '#a8201c', '#5e0d12'], ['Blue', '#1f55b5', '#0b2358'], ['Green', '#1d7a46', '#0a3a22'], ['Gold', '#d99a22', '#7c4a08'], ['Violet', '#6b3aa8', '#2e1457'], ['Black', '#2d2f3d', '#0c0d14']] as const;
export const SIGNS = ['Sun', 'Boat', 'Wave', 'Mountain', 'Rice', 'Star'] as const;
