import type { ConsortId } from '../application';

/** One choice: what the king says, and her last words if the meeting ends there. */
type Say = readonly [king: string, closing?: string];
export interface ConsortText {
  readonly name: string; readonly role: string; readonly about: string; readonly alt: string;
  readonly scenes: Readonly<Record<string, readonly { readonly line: string; readonly says: readonly Say[] }[]>>;
  readonly notYet: string;
  readonly meals: readonly string[];
}
const PEARL = 'We will see. Keep this pearl until I ask for it back. If you lose it, I will know what sort of king you are.';

export const CONSORT: Record<ConsortId, ConsortText> = {
  hiyas: {
    name: 'Hiyas', role: 'Diplomat and pearl trader',
    about: 'She knows every harbor chief on the coast, and which of them pays late. She came to Dalisay to see whether its king is worth her counsel.',
    alt: 'Hiyas, a woman in a teal blouse and crimson woven cloth, holding a pearl in a shell',
    scenes: {
      arrival: [
        { line: 'Most kings send a servant to ask my business. You came yourself. Is that courtesy, or are you short of servants?', says: [['Courtesy. You crossed the sea to be here.'], ['Both, if I am honest.']] },
        { line: 'Then I will repay it with the truth. Three harbor chiefs doubt that Dalisay will last the season. I told them I would look for myself.', says: [['And what do you see?'], ['Tell me what they fear.']] },
        { line: 'An honest king. I had begun to think they were a story for children. Ask me something, and I will be as honest with you.', says: [['Why did you leave your own harbor?'], ['What would you change here first?']] },
        { line: 'A roof that needs mending, and people who stay anyway. That second part is rare. I will remain a while, if the invitation stands.', says: [['It stands for as long as you wish.', PEARL]] },
        { line: 'Raiders on the river, and no one to answer for it. Make the water safe and the traders will argue your case better than I can.', says: [['Stay, and hold me to it.', PEARL]] },
        { line: 'My brothers wanted a wedding to settle a debt. I paid the debt with pearls and bought a boat. I choose my own shores now.', says: [['Then I hope you choose this one.', PEARL]] },
      ],
      river: [
        { line: 'The upriver boats came in this morning with their cargo still on board. Nobody could remember the last time. Was it you, or did the raiders grow bored?', says: [['My people did it. I only sent them.'], ['It was me, of course.']] },
        { line: 'I wrote to the three harbor chiefs. One has stopped doubting. One wants proof. The third wants a lower price for your rice. What shall I tell them?', says: [
          ['The truth, with what it cost us.', 'Then I will write it myself, before anyone can make it prettier.'],
          ['That we are strong now.', 'They will like that. I will add the parts you left out.'],
          ['What would you tell them?', 'That the king asked me. It is rarer than you think.']] },
      ],
      hall: [
        { line: 'I sat at the back while you heard the people. You did not notice. I was the only one there who wanted nothing.', says: [['What did you think?'], ['I noticed. You were frowning.']] },
        { line: 'You listen longer than most. But you looked at your guards before you answered. Were you asking them, or warning everyone else?', says: [
          ['Asking. They know the people better.', 'Good. Then turn your whole head next time, so they know they were asked.'],
          ['I did not know I did it.', 'Now you do. I have watched kings for ten years, and you are the first to say that.'],
          ['A king does not explain himself.', 'No. He only wonders, later, why nobody tells him anything.']] },
      ],
      pearl: [
        { line: 'I have come for my pearl. You do remember where you put it?', says: [['Here. I have carried it since that day.'], ['It is safe, with the harvest count.']] },
        { line: 'It is not worth much. It has a flaw, here, look. It was the first I ever dived for alone. I was certain I would drown.', says: [
          ['Then why give it to a stranger?', 'Because people show themselves in how they keep small things. Hold on to it a while longer.'],
          ['The flaw is the best part.', 'You practiced that. It was still good.'],
          ['I could find you a better one.', 'I am sure you could. That is not the same thing at all.']] },
      ],
      brothers: [
        { line: 'My brothers’ boat is in your harbor. They heard I am at court and decided it must be worth something. They will ask you for a bride price.', says: [['What do you want me to say?'], ['I will send them away.']] },
        { line: 'Say that I speak for myself. Then let me do it, and stand where they can see you.', says: [
          ['I will stand wherever you tell me.', 'They left before the tide turned. My younger brother embraced me first. I had not expected that.'],
          ['And if they are angry?', 'They were. It passed. They are my brothers, not a storm.']] },
        { line: 'That would be quick. It would also be one more man deciding for me.', says: [
          ['You are right. What do you need?'],
          ['I only meant to help.', 'I know. I told them myself, in the end. Next time, ask me first.']] },
      ],
      tide: [
        { line: 'The wind has turned. The trading boats leave with this tide, and one has room for me. I wanted to hear from you before I decide.', says: [
          ['Stay with me, as my consort.', 'Yes. I choose this shore, and I choose you. I am keeping my boat, my trade and my opinions. You may keep the pearl.'],
          ['Stay as my friend and counselor.', 'Friend. Good. That is a word I can stand on. Now, about your harbor accounts. They are a disgrace.'],
          ['Go, if the sea is calling you.', 'You would truly let me. Then I will take the next boat instead. Or the one after it.']] },
      ],
    },
    notYet: 'Not yet. I like you, and I do not say yes to things I only like. Ask me again when we know each other better.',
    meals: [
      'She tells you about a harbor chief who names his boats after his debts. There are eleven boats.',
      'You talk until the lamps burn low. She wins an argument about salt, and you are fairly sure you had been winning it.',
      'It rains, so you both stay longer than you planned. She teaches you to tell a true pearl by the way it warms in the hand.',
      'She says very little tonight. When you get up to leave, she asks you to stay until the moon is over the river.',
    ],
  },
};
