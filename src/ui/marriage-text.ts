import type { Aptitude } from '../application';

/** What an heir hopes to find in someone. {name} is the one who speaks, {other} the one they talk about. PROVISIONAL - NOT CANON. */
export const HOPE: Readonly<Record<Aptitude, string>> = {
  pamamahala: 'someone who rules well and listens first', digma: 'someone brave, who stands firm', kalakalan: 'someone who knows the harbor and the price of things',
};
export const YES: Readonly<Record<Aptitude, string>> = {
  pamamahala: '“{other} asked me what I thought, and then waited for the answer. I would like to meet again.”',
  digma: '“{other} would stand next to me in a storm. I would like to meet again.”',
  kalakalan: '“{other} made me laugh, and got a better price than I did. I would like to meet again.”',
};
export const NO: Readonly<Record<Aptitude, string>> = {
  pamamahala: '“{other} is kind. But I hope for someone who can lead a council better than I can.”',
  digma: '“{other} is kind. But I hope for someone braver than I am.”',
  kalakalan: '“{other} is kind. But I hope for someone who knows trade better than I do.”',
};
export const VOWS = '“I will share your boat, your rice and your worst jokes,” says {name}. “And you will share mine,” says {other}. Two kingdoms cheer, and somebody’s grandmother is already asking who will dance.';
