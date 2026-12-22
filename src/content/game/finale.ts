export type EndingId = 'consensus' | 'arms' | 'council';
/** SYS §19: the number of allied peoples decides the ending: 3 or more, 1 or 2, none. Story only; it changes no numbers. */
export const FINALE: { readonly afterStage: number; readonly allies: Readonly<Record<EndingId, number>> } = {
  afterStage: 20, allies: { consensus: 3, arms: 1, council: 0 },
};
