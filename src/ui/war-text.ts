import type { WarOutcome } from '../application';

/** PROVISIONAL - NOT CANON. Nobody dies or is captured in a war between samahan: it is a contest for honor. */
export const WAR: Readonly<Record<WarOutcome, { readonly title: string; readonly line: string }>> = {
  won: { title: 'Your samahan won the war!', line: 'The rowers sing all the way home, and nobody minds that they sing badly.' },
  even: { title: 'The war was even', line: 'Both sides eat together on the beach. Everyone says that they were holding back.' },
  lost: { title: 'Your samahan lost the war', line: 'Your people mend the banner and hang it up again. There is another war to come.' },
};
