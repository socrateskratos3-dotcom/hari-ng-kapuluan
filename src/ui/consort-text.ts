import type { ConsortId } from '../application';

/** One choice: what the king says, and her last words if the meeting ends there. */
type Say = readonly [king: string, closing?: string];
export interface Exchange {
  readonly line: string;
  /** Said instead when the king already has another consort. */
  readonly withAnother?: string;
  readonly says: readonly Say[];
}
export interface ConsortText {
  readonly name: string; readonly role: string; readonly about: string; readonly alt: string;
  readonly scenes: Readonly<Record<string, readonly Exchange[]>>;
  /** What her work brings the kingdom. */
  readonly work: (pct: number) => string;
  readonly notYet: string;
  readonly meals: readonly string[];
}
const KNOT = 'Take this cord. I have tied one knot in it. That is what you owe me: a morning in the mud. Bring it back when you have paid.';
const PEARL = 'We will see. Keep this pearl until I ask for it back. If you lose it, I will know what sort of king you are.';

export const CONSORT: Record<ConsortId, ConsortText> = {
  hiyas: {
    name: 'Hiyas', role: 'Diplomat and pearl trader',
    about: 'She knows every harbor chief on the coast, and which of them pays late. She came to Dalisay to see whether its king is worth her counsel.',
    alt: 'Hiyas, a woman in a teal blouse and crimson woven cloth, holding a pearl in a shell',
    work: (n) => `With her in charge of trade, your people and harbor bring in ${n}% more Ginto.`,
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
        { line: 'The wind has turned. The trading boats leave with this tide, and one has room for me. I wanted to hear from you before I decide.',
          withAnother: 'The trading boats leave with this tide, and one has room for me. Ligaya walked me to the harbor. She says the house is big enough, and that she would miss arguing with me. So you are the only one I have not heard from.', says: [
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
  ligaya: {
    name: 'Ligaya', role: 'Water-keeper of the hill terraces',
    about: 'In the Hagdanan hills she decides who opens their channel, when, and for how long. Nine villages share her stream, and they have not fought over it in twelve years. She has never needed a king.',
    alt: 'Ligaya, a woman with a long braid, in a cream blouse and green woven skirt, holding a knotted cord in front of rice terraces',
    work: (n) => `With her in charge of the water, your fields bring in ${n}% more Palay.`,
    scenes: {
      shade: [
        { line: 'You are standing in the only shade in this yard, and I have walked for four days. Oh. You are the king. Move over anyway.', says: [['Gladly. Sit down.'], ['Do you know many kings?']] },
        { line: 'Thank you. I am Ligaya. I keep the water on the hill terraces. What we let go of up there becomes your river.', says: [['What brings a water-keeper to court?'], ['Your name means joy. You look tired.']] },
        { line: 'None. In the hills we have elders, and we argue until it is dark. It is slow. Nobody has burned a village over it.', says: [['Then why come down to us?'], ['Stay a while, and teach me.']] },
        { line: 'Your lower fields drown while the upper ones crack. It is the same water, in the wrong place. I could see it from the ridge, and I could not stop seeing it.', says: [['Then help me move it.', KNOT]] },
        { line: 'My mother named me before she had met me. I am joyful when channels run straight. Yours do not.', says: [['Show me where.', KNOT]] },
        { line: 'I do not teach kings. I mend channels. If you carry stones beside me, you might learn something by accident.', says: [['Where do I start?', KNOT]] },
      ],
      mud: [
        { line: 'You came. In your good clothes. Either that is respect, or nobody told you about mud.', says: [['Respect. I own worse clothes.'], ['Nobody told me.']] },
        { line: 'Lift from the knees. The people who built this wall are forgotten, and it has outlasted four chiefs. What do you want it to do for you?', says: [
          ['Share the water fairly.', 'Hm. You were listening. Untie the knot. That morning is paid.'],
          ['Hold back the flood, so people can sleep.', 'Most chiefs say enemies. Untie the knot. You have earned it.'],
          ['Carry my name.', 'Then carve it on the side that faces the mud. The knot stays, by the way.']] },
      ],
      quarrel: [
        { line: 'Two brothers came to me about a channel, and I sent them to you. I wanted to see whether you would ask about the water first, or about the brothers.', says: [['The brothers. The water is only where it shows.'], ['The water. It has to feed them both.']] },
        { line: 'I have judged water for eleven years. There is one turn I gave wrongly, and I still lie awake over it. Does that happen to you?', says: [
          ['Yes. More than once.', 'Then you will do. The ones who sleep well are the ones I worry about.'],
          ['A king cannot look back.', 'He can. He only has to turn around. People will wait.'],
          ['What did you do about it?', 'I went to her house and told her so. She gave me rice cakes and has never forgiven me. Both were fair.']] },
      ],
      song: [
        { line: 'You heard that. Nobody was supposed to hear that.', says: [['It was a good song. What is it?'], ['Hear what?']] },
        { line: 'My grandmother sang it along the walls to find leaks. The sound changes where the water slips away. Go on. Put your ear to the stone.', says: [
          ['I hear it. There, on the left.', 'There. Yes. You are smiling. I think I am too. Do not tell the elders.'],
          ['I only hear you.', 'That is not where the leak is. But I will not say you were wrong to listen.'],
          ['I will have the wall replaced.', 'A whole new wall, so that this one stops telling you where it hurts. No.']] },
      ],
      runner: [
        { line: 'A runner came down from the hills. My apprentice opened the wrong gate, and two villages are shouting. They want me home.', says: [['Go. What do you need for the road?'], ['I need you here.']] },
        { line: 'Dry sandals, and somebody to watch the east channel. You did not ask when I will be back.', says: [
          ['I want to know. I did not want to press you.', 'Eight days, I said, and I was back in seven. She had already mended it herself. I only stood there and was proud.'],
          ['You will come back if you want to.', 'I did want to. It was an odd thing to find out, alone on a mountain.']] },
        { line: 'You need your harvest to go well. That is the useful thing to say. Now say the true one.', says: [
          ['The truth is that I will miss you.', 'That one is worth more. I went, and I came back a day early. Make of that what you like.'],
          ['The useful one is also true.', 'It usually is. I went. The villages are quiet again. You may answer better next time.']] },
      ],
      gate: [
        { line: 'The planting is done, and your channels run straight. This is the part where I go home. I have stood at the gate since sunrise, and I have not gone.',
          withAnother: 'The planting is done, and this is the part where I go home. But I talked with Hiyas first. I would not open a channel through another woman’s field without asking her. She says there is room, and she means it. So now I am asking you.', says: [
          ['Stay with me, as my consort.', 'Yes. Here is the cord. There is a new knot in it, and this one is not a debt. I will go up to the hills for every planting, and I will come back every time.'],
          ['Stay as my friend, and keep the water.', 'Friend, and water-keeper. Chiefs have called me many things. Those are the two I would have picked.'],
          ['Your home is in the hills. Go, if you wish.', 'I know where my home is. I am trying to find out whether there can be two. Ask me again when I have walked a little.']] },
      ],
    },
    notYet: 'Not yet. Nobody can hurry a field, and I will not be hurried either. Ask me again when we have walked further.',
    meals: [
      'She brings hill rice, red and nutty, and watches your face until you have finished the bowl.',
      'She explains how water is shared between nine villages, using every dish on the mat. You end up with no soup, and you agree that it is fair.',
      'You both fall quiet to listen to the rain. She says it is falling in the right place tonight.',
      'She falls asleep in the middle of her own story. In the morning she finishes it, as if you had only just asked.',
    ],
  },
};
