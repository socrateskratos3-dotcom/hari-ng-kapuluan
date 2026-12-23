import type { ConsortId } from '../application';

/** One choice: what the king says, and her last words if the meeting ends there. */
type Say = readonly [king: string, closing?: string];
export interface Exchange {
  readonly line: string;
  /** Said instead when the king already has another consort, whose name replaces {other}. */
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
  /** What happens when the king meets her in town, and after each thing he does. */
  readonly street?: readonly { readonly line: string; readonly says: readonly (readonly [king: string, after: string])[] }[];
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
          withAnother: 'The planting is done, and this is the part where I go home. But I talked with {other} first. I would not open a channel through another woman’s field without asking her. She says there is room, and she means it. So now I am asking you.', says: [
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
  mayumi: {
    name: 'Mayumi', role: 'Shipwright of the islands',
    about: 'She has built forty-one boats in the Dagat-Pulo islands, and she can tell you where each one is today. She heard that your river has good timber and bad boats, and she took both as a personal matter.',
    alt: 'Mayumi, a woman with short wavy hair and a red headband, in a coral blouse and indigo skirt, resting a wooden adze on her shoulder',
    work: (n) => `With her in charge of the timber yards, your woodcutters bring in ${n}% more Kahoy.`,
    scenes: {
      plank: [
        { line: 'Careful. That boat you are leaning on is held together by paint and hope. Are you the king, or somebody braver?', says: [['The king. Is it really that bad?'], ['Who are you to judge my boats?']] },
        { line: 'I put my thumb through it. Look. That is a thumb hole. I am Mayumi, and I came to see who was doing this to good wood.', says: [['Can it be saved?'], ['You came all this way to insult a boat?']] },
        { line: 'Mayumi. Forty-one boats, all still floating. My name means gentle. My mother has apologized to everyone.', says: [['Forty-one? Then I should listen.'], ['Gentle suits you. In places.']] },
        { line: 'Saved, no. Learned from, yes. Somebody cut this tree in the wet season and was too proud to wait. I would like to build you one that is not a lie.', says: [['Build it. Take what you need.', 'I need a good tree, dry rope, and a king who can hold the other end of a plank. Come tomorrow. Wear something you hate.']] },
        { line: 'Not insult. Mourn. This was a tree once. It deserved to go somewhere.', says: [['Then let us send the next one somewhere.', 'Ha. All right. Come to the yard tomorrow, and bring hands. Yours, not your servants’.']] },
        { line: 'You are quick. Good. Slow people lose fingers in my yard. Your river has the timber. It only needs somebody who asks the wood first.', says: [['And what does the wood say?', 'It says you should come tomorrow and carry it. Funny, how it always says that.']] },
      ],
      keel: [
        { line: 'You came, and you hold an adze like a soup spoon. No, do not hide it. My father’s first pupil held his like a fish.', says: [['Show me the right way.'], ['I am a king. We hold spoons.']] },
        { line: 'My father carved a small bird on the prow of every boat we built, so that it would know the way home. When he died, the birds stopped. I am good at boats. I am no good at birds.', says: [
          ['Leave a space on the prow. For when you are ready.', 'A space. Huh. Nobody ever told me I could just leave a space.'],
          ['A carving does not have to be good to be loved.', 'If you ever carve me something ugly, I will prove you right. I would keep it for ever.'],
          ['The boat will float without one.', 'It will. That is what people say when they have never been lost.']] },
      ],
      race: [
        { line: 'I raced your harbor master to the sandbar this morning. I may have promised him your second-best sail if he won.', says: [['And did he?'], ['My sail?']] },
        { line: 'He did not. He is still out there, going in circles. I should not laugh. I am laughing. Would you have been angry if I had lost?', says: [
          ['I would have raced him for it back.', 'Would you? In what? You do not own a boat that could... oh. You will. I will build it narrow and unreasonable.'],
          ['Yes. It is not yours to bet.', 'No, it was not. You are right, and I hate it. I will ask next time. Loudly.'],
          ['Only that I was not there to watch.', 'Then be there next time. I sail better when somebody is watching, and I will deny saying so.']] },
      ],
      father: [
        { line: 'I found something in the bottom of my tool chest. His knife. I have carried it for six years, and I told everybody it was lost.', says: [['Why did you say it was lost?'], ['It is a good knife.']] },
        { line: 'Because then they would ask me to use it, and I would have to find out whether I can carve. I am not afraid of storms. I am afraid of a small wooden bird. Go on, laugh.', says: [
          ['I am afraid of the quiet after I give a judgment.', 'Are you? That is a real one. Then we are two frightened people with good hands. Well. One of us has good hands.'],
          ['Carve it badly. I will carve one too.', 'Yours looks like a potato. Mine looks like a potato that has seen a bird. Oh, I have not laughed like this in six years.'],
          ['It is only a piece of wood.', 'Nothing is only a piece of wood. I thought that you had learned that.']] },
      ],
      wind: [
        { line: 'A crew from home came in. My brother’s new ship cracked her keel on the reef. No one was hurt. But he is sitting on a beach with a broken boat, and he is too proud to send for me.', says: [['Then go before he has to ask.'], ['We need you in the yard.']] },
        { line: 'That is exactly the way to do it. Go before he has to ask. You have brothers, or you have been too proud on a beach yourself.', says: [
          ['The second one.', 'Then somebody should have come for you. I was twelve days away. I told him about a king who carves potatoes.'],
          ['Take my best timber with you.', 'He cried, the great ox. He said it was the salt. He sends you a paddle, and he never gives away paddles.']] },
        { line: 'The yard will be there. It is a yard. Say what you mean, please. I never learned to hear the quiet things.', says: [
          ['I mean that I got used to your noise.', 'My NOISE. That is the nicest thing anyone has said to me. I went, I mended him, and I sailed back at night because I could not wait.'],
          ['I mean the boats are behind.', 'Then they are behind. I went, and I am back, and they are still behind. So are you, a little.']] },
      ],
      launch: [
        { line: 'She is finished. Forty-two. Look at the prow. It is a terrible bird, and it is mine. I always leave when the boat is launched. That is how I do it. I have been checking the ropes since noon, so that I do not have to launch her.',
          withAnother: 'She is finished. Forty-two, and there is a bird on the prow. I always leave when the boat is launched. But I went to {other} last night and asked her straight out whether I would be in the way. She laughed at me, and then she gave me dinner. So. I am still here, and I am checking ropes that are fine.', says: [
          ['Stay with me, as my consort.', 'Yes! Yes. I had a whole speech ready about the wind, and now I do not need it. Do not think I will be quiet. Help me push her in, and then kiss my hand like a proper king.'],
          ['Stay as my friend, and build my fleet.', 'Your friend, and a fleet. I came here for one bad boat. All right. Friends help push. Push.'],
          ['You are free. Go wherever the wind is good.', 'That is what I always say to the boats. It is stranger to hear it. Let me sail her round the bay once, and think. Ask me again.']] },
      ],
    },
    notYet: 'Not yet. You do not launch a boat because the day is pretty. You launch her when she is ready. Work beside me a little longer.',
    meals: [
      'She grills a fish on the beach, burns one side, and calls that side yours.',
      'She draws a boat on the mat in spilled broth, and you both forget to eat until it is cold.',
      'She tells you the names of all her boats, in order. At number nineteen she goes quiet. Then she goes on.',
      'She beats you at a paddling song, a counting game and an argument about rope, and she says it was the best dinner in months.',
    ],
  },
  sinag: {
    name: 'Sinag', role: 'Weaver and trader of the windy coast',
    about: 'On the Amihan Coast they say that she once sold sand to a harbor chief, and that he thanked her for it. She weaves her own cloth, keeps her own accounts, and has never broken her word, not even the times it was expensive.',
    alt: 'Sinag, a woman with long straight black hair in a plum blouse and a patterned shawl, holding a weaving shuttle with golden thread',
    work: (n) => `With her cloths on every envoy’s shoulders, your kingdom earns ${n}% more Dangal.`,
    scenes: {
      price: [
        { line: 'Your steward offered me forty Ginto for this cloth. I said nothing at all, and he offered sixty. I wish to thank you. He is the most generous man I have ever met.', says: [['What is it really worth?'], ['Teach him, please. Before we are poor.']] },
        { line: 'Thirty-five. I tell the truth when I am asked. Hardly anybody asks. I am Sinag, and I weave, I trade, and I notice things.', says: [['What have you noticed about me?'], ['Then I will pay you thirty-five.']] },
        { line: 'He is already taking notes. I am Sinag. On our coast the wind takes whatever you do not tie down, so we learn early to count.', says: [['What brings you out of the wind?'], ['And what do you count here?']] },
        { line: 'That you looked at the cloth before you looked at the price. Most kings do it the other way round.', says: [['It looks like the sea.', 'It is the sea. My sea, on the day I left it. Keep it. That is not a gift. It is a loan, and I will come by to see how it is treated.']] },
        { line: 'And I will take thirty-five. There. Now we are two honest people, and nobody will believe either of us.', says: [['Stay, and we will confuse them together.', 'A strange offer, and a very small one. I will stay for a month. I give fair months.']] },
        { line: 'Your looms are idle, your envoys dress like fishermen, and your people sing while they work. The third one is why I have not left yet.', says: [['Help me with the first two.', 'For a fair wage and a room with a door that shuts. And your steward must stop bowing to me. It makes me want to rob him.']] },
      ],
      loom: [
        { line: 'You may watch, if you sit still. A loom is not a performance. Well. Mine is, a little.', says: [['I will sit still.'], ['How do you remember all of it?']] },
        { line: 'My hands remember. My grandmother wove flowers, because nothing blooms on our shore. The wind eats every petal. I was twenty before I held a real one. I thought that somebody had made it.', says: [
          ['Somebody should have brought you one sooner.', 'Hm. I had a clever answer ready, and it has gone. Look what you did. I dropped a thread.'],
          ['I can have flowers sent every day.', 'Every day? Then they would be a delivery. You are thinking like a king.'],
          ['Is that one a flower, there at the edge?', 'You saw it. It is the only one in the cloth. I hide one in each, and no buyer has ever asked.']] },
      ],
      debt: [
        { line: 'I have watched you judge. A woman owed twelve sacks of rice, and you asked her why before you asked her when. On my coast that question would cost you money.', says: [['It cost me some here, too.'], ['Was I wrong?']] },
        { line: 'My father gave his word for a friend, once. The friend sailed away. We paid for nine years. I ate thin soup, and I was proud of him and so angry with him, both at once. Which of them would you have been?', says: [
          ['Proud.', 'Everybody says proud. You said it slowly, though. I will allow it.'],
          ['Both. For all nine years.', 'Both. Yes. You are the first person who has not tried to tidy it up for me.'],
          ['He should not have promised.', 'Then half of my coast would have starved, waiting for somebody careful. Do not say that to me again.']] },
      ],
      knot: [
        { line: 'I have made a mistake in the great cloth. Four days back. You cannot see it. Nobody can see it. I have not slept.', says: [['Will you unpick four days?'], ['Show me where.']] },
        { line: 'There. One thread went over where it should go under. I could sell it. I could say nothing. I am very good at saying nothing.', says: [
          ['Leave it. It shows that a person made it.', 'A person. Yes. I suppose that one did. I will leave it, and I will think of you every time it annoys me.'],
          ['Sell it, then. Nobody will know.', 'You would know. I just told you. Did you hear yourself say it?'],
          ['I will help you unpick it.', 'You? It took you until dark, and your knots were a disgrace. I never enjoyed losing four days so much.']] },
      ],
      offer: [
        { line: 'A trading house on my coast has written to me. A ship, a storehouse, and my own name over the door. It is everything I wanted when I was twenty.', says: [['Then you should see it for yourself. I will lend you a boat.'], ['Tell me their price. I will double it.']] },
        { line: 'You did not make me an offer. You always make an offer. I waited for it, and I had an answer ready.', says: [
          ['You are not something I can bid for.', 'No. I am not. I went and I looked at the door with my name on it. It was a good door. I kept turning round to show it to you.'],
          ['I did not want to stand in your way.', 'I noticed. I went, and I looked, and I told them I would send cloth instead. It is a very good arrangement. It has you in it.']] },
        { line: 'Double. Oh, my king. I have been bought by better bidders than you, and none of them got the cloth. Try again, without the purse.', says: [
          ['Then plainly: I would miss you.', 'That is a bad price, badly put, with nothing at all behind it. I accept. I went for ten days only.'],
          ['A purse is what I have.', 'It is the least of what you have. I went and I came back, and I am a little bit cross with you.']] },
      ],
      pattern: [
        { line: 'The great cloth is done. Here is your river, here is my sea. I did not plan for them to meet, and then they did, just here, with a flower. I know what everything costs, and I cannot work out what I would pay to stay. So I thought that I would let you speak first. That is a terrible way to trade.',
          withAnother: 'The great cloth is done. Here is your river, here is my sea, and they meet. I went to {other} before I came to you. I do not enter a house by the window. We talked until the lamp went out, and she told me to stop counting and say it. I am letting you speak first instead. It is a terrible way to trade.', says: [
          ['Stay with me, as my consort.', 'Yes. No terms. Write that down somewhere, because it has never happened before and nobody on my coast will believe it.'],
          ['Stay as my friend, and dress my envoys.', 'A friend who tells me the truth, and all those poor envoys. That is a better bargain than most marriages. Done.'],
          ['The door with your name is still there. Go, if you want it.', 'You would really let me. That is what makes it so hard to add up. Give me some days, and ask again.']] },
      ],
    },
    notYet: 'Not yet. I do not sign a thing the same day I read it. It is not a no. I am very clear when it is a no.',
    meals: [
      'She eats slowly and asks you what each dish cost. You do not know. She tells you, and then who overpaid.',
      'She folds a leaf into a tiny boat while she listens. When you look down, there is a fleet beside your cup.',
      'She tells a joke with no expression at all. You understand it an hour later, and you hear her laughing in the next room.',
      'She gives you the last piece of fish, and then she watches to see whether you noticed what that means on her coast.',
    ],
  },
  himig: {
    name: 'Himig', role: 'Singer and storyteller',
    about: 'She goes from house to house and asks the oldest person there for a song. She wants to learn every one of them before it is forgotten. The song about the king is her own, and it is not entirely polite.',
    alt: 'Himig, a woman in a marigold blouse with blue embroidery, holding a long two-stringed boat lute',
    work: (n) => `With her songs in the fields and the forest, your people bring in ${n}% more Palay and Kahoy.`,
    street: [
      { line: 'A crowd is laughing by the steps. A woman with a lute is singing about a king who got lost on the way to his own kitchen. She sees you, and does not stop.', says: [
        ['Sing the last line with her', '“He knows it!” she shouts. “He has heard it through the window!” The crowd is delighted. So is she, although she tries to hide it.'],
        ['Wait, and ask for another', 'She thinks about it. “I have only one about you so far,” she says. “Do something, and there will be more.”']] },
      { line: 'Himig is sitting on the ground beside a very old woman, singing the same six notes over and over. “No,” says the old woman each time. “Lower.”', says: [
        ['Ask what they are doing', '“There is nobody else left who knows it,” Himig says quietly. “So I must have it right by tonight.” She gets it right long after dark.'],
        ['Sit down and listen', 'You stay until the old woman nods. Nobody has said one word to you. When you get up, Himig moves her lute so that you do not have to step over it.']] },
      { line: '“I counted,” says Himig. “Four hundred houses, and I have songs from sixty. Yours has the most people in it, and I have never dared to knock.”', says: [
        ['Then knock. The door is open', '“Just like that? I practiced a whole speech.” She gives it anyway. It is a good speech. She is at your court that same evening.'],
        ['Would you trade a song for a meal?', '“I would trade a song for a rice cake,” she says. “Do not tell your cook.” She is at your court that same evening.']] },
    ],
    scenes: {
      verse: [
        { line: 'I should tell you before somebody else does. There is a new verse. You are in it, and so is your left foot.', says: [['Sing it to me.'], ['What did my foot do?']] },
        { line: 'You are supposed to be angry! I had an answer ready for that. Now I have to stand here and sing it to your face.', says: [['I will close my eyes.'], ['And I will sing it back.']] },
        { line: 'It went into the fish basket at the harbor. Eleven people saw it, and I have talked to all eleven. They all like you better since.', says: [['Better?'], ['Then leave it in.']] },
        { line: 'That was worse, you looked so peaceful. Very well. It is a fond verse. I do not make songs about people I do not like, they last too long.', says: [['Then I am honored.', 'Do not be honored. Be careful at the harbor. I will be there with my lute.']] },
        { line: 'You have a terrible voice, and you used all of it. Do you know how rare that is? People save half, in case somebody hears.', says: [['Teach me the other verses.', 'All forty? You will miss supper. Good. Sit. We begin with the fish.']] },
        { line: 'My teacher used to say so. They will bow to a king without a mistake. They will come to the door of a king who fell in the fish.', says: [['What else did your teacher say?', 'That I talk too much between the songs. As you can hear, I was not a perfect student either.']] },
      ],
      names: [
        { line: 'I was in the back when you gave judgment today. You asked the widow her name. Then you used it. Do you always do that?', says: [['I forget them. So I repeat them.'], ['It is her name. What else would I use?']] },
        { line: 'I sing the names of people who are gone, so I notice. Most of the powerful ones say “that woman”. If I made a song about today, whom should I put in it?', says: [
          ['The widow. It was her day.', 'Yes. Yes, that is it exactly. I had written three lines about you already. I am going to throw them away with great pleasure.'],
          ['The king who listened.', 'I could. I would sing it once, and politely, and everybody would clap and forget it.'],
          ['Everyone who waited in that line.', 'All nineteen? With names? That is a very long song. ...I would have to begin tonight.']] },
      ],
      mistake: [
        { line: 'I sang the old flood song in the square, and I left out a verse. A man came to me afterward. It was his grandfather’s verse. He was not angry. I wish he had been.', says: [['Was there time to learn it?'], ['It is only one verse.']] },
        { line: 'He sang it to me, and then he went home. Now everyone who heard me has it wrong, and it was I who taught them. What does a king do when he has said a wrong thing to three hundred people?', says: [
          ['Says it right, to more of them.', 'In the square again, and louder. Will you stand there? Not in front. Only so that people stop and look.'],
          ['Hopes that nobody noticed.', 'I am going to pretend that you did not say that. So nobody noticed. You see? It does not work.'],
          ['Goes to the man first.', 'To his house. With the lute, and something sweet. And he can sing it himself, if he wants. That is so much better than what I had.']] },
      ],
      quiet: [
        { line: 'Do not ask me to sing tonight. Everybody always asks. I came because I thought that perhaps you would not.', says: [['Then we will be quiet.'], ['Are you ill?']] },
        { line: 'I lost my voice once, for a whole winter of rain. People were very kind for a week. Then they stopped coming. I have never told anybody that I counted the days.', says: [
          ['They missed the songs.', 'They did. I know. That is what I am telling you, that it was the songs.'],
          ['I would have come.', 'You did not know me then. You would have come and talked about grain for an hour, and it would have been lovely.'],
          ['How did it come back?', 'I was angry at a chicken. Truly. I shouted, and there it was. Do not laugh. All right, laugh.']] },
      ],
      invitation: [
        { line: 'A chief on the coast wants a singer for his hall. A house, two servants, and I would never have to walk in the rain again. I only have to sing what he likes.', says: [['And what do you like?'], ['You must stay. Your place is here.']] },
        { line: 'Nobody has asked me that since the letter came. I like the rain. I like old people who say “no, lower”. I like a hall where I can sing about the foot in the fish.', says: [
          ['Then you know your answer.', 'I knew it when I opened the letter. I only wanted to say it out loud to somebody, and see what your face did. It was a good face.'],
          ['Your verse about me is safe here.', 'It has had two more lines since Tuesday. I am sending him a flute player. He is very good, and he agrees with everybody.']] },
        { line: 'My place is where I put my feet. I have worn out nine pairs of sandals on it. Ask me again, and ask it as a question.', says: [
          ['Would you like to stay?', 'I would. There, was that so hard? He can have a flute player. I know one who agrees with everybody.'],
          ['I only want what is good for you.', 'I know you do. That is how all the songs about sad queens begin. I am staying. But I decided it, not you.']] },
      ],
      song: [
        { line: 'I have sixty more songs than I had when I came. And there is one that I cannot finish. It is about somebody who walks to a door every evening and has a different excuse each time. I think you ought to help me with the end.',
          withAnother: 'I have a song that I cannot finish. It is about somebody who walks to a door every evening and has a different excuse each time. I sang it to {other} first. She listened to all of it, and then she said, “Himig, go and knock.” She means it, I asked her twice. So here I am. I think you ought to help me with the end.', says: [
          ['Stay with me, as my consort.', 'Yes. Oh, that is too short for a last line. Yes, and yes, and I am keeping my sandals, and I am going to be out singing in the rain. Yes.'],
          ['Stay as my friend, and sing the truth to me.', 'A friend whom the king is not allowed to be angry with. There are kingdoms that would be much better for one of those. I accept.'],
          ['Leave it open. Go and find more songs.', 'You would let the song walk away with the ending in its pocket? That is a good line. I hate that it is a good line. Ask me again.']] },
      ],
    },
    notYet: 'Not yet. It is a lovely line, but we have not sung the middle part. Nobody believes an ending that comes too early.',
    meals: [
      'She drums on the table while she waits for the rice. By the end of the meal the whole kitchen is drumming too.',
      'She tells you that she gave her last pearl to an old man for a song about eels. “It was the only pretty thing I had,” she says. “It was a very good song.”',
      'She does all the voices in a story: the crocodile, the turtle, and a king who sounds a lot like you.',
      'For once she says very little. She hums, and you eat, and neither of you is in a hurry.',
    ],
  },
  sidlak: {
    name: 'Sidlak', role: 'Teacher of blade and stick',
    about: 'She teaches anyone who comes to her yard to defend themselves, and she takes no payment from those who cannot pay. Soldiers cross the road to avoid her questions about their footwork.',
    alt: 'Sidlak, a woman with a long black braid and a dark red tunic, with two rattan training sticks on her shoulder',
    work: (n) => `With her in charge of the armory, not one piece of metal is wasted. You have ${n}% more Bakal.`,
    street: [
      { line: 'Two of your own guards are sitting on the ground, looking surprised. Over them stands a woman with two rattan sticks. “They asked,” she says.', says: [
        ['Ask if they are hurt', '“Only where they needed it.” She helps both of them up, and shows the younger one where to put his foot.'],
        ['Ask her to show you too', 'It takes her one breath. You are looking at the sky. “You said yes without asking the price,” she says. “I like that. The price was that.”']] },
      { line: 'In a yard behind the smithy, Sidlak is teaching nine children and a grandmother. The grandmother is the best of them.', says: [
        ['Pick up a stick and join the line', 'You are the worst of them. A boy of six corrects your grip. She does not smile, but she does not look away either.'],
        ['Offer to pay for the lessons', '“They pay already. They come every day.” She gives the coin back, and then she nods at the broken fence. “That, however.”']] },
      { line: 'It is almost dark. Sidlak is sweeping her yard. “Your guards tell me that they lost two men last year,” she says. “Nobody taught them to fall.”', says: [
        ['I did not know that', '“No,” she says. “But you said so.” She leans the broom on the wall. She is at your court before you are.'],
        ['Would you teach them?', '“I thought you would never ask. I have been knocking them down in front of you for a month.” She is at your court before you are.']] },
    ],
    scenes: {
      stance: [
        { line: 'You are late. The sun is over the wall. Stand there. No, the way you always stand.', says: [['Is something wrong with it?'], ['Like this?']] },
        { line: 'You stand like somebody who expects to be painted. All the weight is in your chin. A child could push you over.', says: [['Then push.'], ['Who taught you to see that?']] },
        { line: 'Better. You did not argue. The last chief I worked for argued with the ground. The ground won.', says: [['Why did you leave him?'], ['Who taught you?']] },
        { line: 'There. You see? And you got up without looking around for who was watching. That is the part I cannot teach.', says: [['Again.', 'Again, he says. Good. Tomorrow, then, and before the sun this time.']] },
        { line: 'My aunt. She only came up to my shoulder, and nobody ever saw her hurry. She said that a strong arm is a gift, and good feet are a decision.', says: [['I would like to have met her.', 'She would have put you on your back. Then she would have fed you. It was how you knew that she liked you.']] },
        { line: 'He wanted his guards to look frightening. I wanted them to come home. We talked about it for a while, and then I took my sticks.', says: [['I want them to come home too.', 'Yes. I asked your guards about you before I asked you. That is the only reason I am here.']] },
      ],
      pupil: [
        { line: 'A boy came to the yard today with a bruise that he did not get from me. He wants to learn how to hit back. I said that I would think about it.', says: [['Who gave it to him?'], ['What is there to think about?']] },
        { line: 'Older boys, by the well. I can teach him to win. It takes a month. Then he is the older boy by the well. You decide things for people all day. What would you do?', says: [
          ['Punish the older boys.', 'That would last until you looked away. You have a kingdom to look at.'],
          ['Teach all of them, together.', 'In the same line. Holding the same end of the same stick. Hm. They will hate it for a week. I am annoyed that I did not say it first.'],
          ['Teach him how not to be there.', 'My aunt’s first lesson. Feet before hands. You do listen, when I think that you are only out of breath.']] },
      ],
      scar: [
        { line: 'Everyone wants to ask about the eyebrow. You have looked at it eleven times, and you have not asked.', says: [['It is yours to tell.'], ['I was afraid you would show me how it happened.']] },
        { line: 'I like to let people think it was raiders. It was my first real fight. I was nineteen, I was very angry, and I was wrong. She was better, she stopped her blade in time. Mostly in time.', says: [
          ['And what happened to her?', 'We write to each other. She has four children, and a yard of her own. She taught me the most, and it took one breath.'],
          ['Being wrong and alive is a good lesson.', 'It is the only one that stays. I look at it every morning when I wash. That is what mirrors are for.'],
          ['You must have been beaten badly.', 'I have just told you something true, and you have looked for the winner. Go and run around the yard.']] },
      ],
      flower: [
        { line: 'You were in my room. You brought back the sticks, that was kind. You saw the pot on the window. Say whatever you are going to say.', says: [['I did not know you liked flowers.'], ['It needs more water.']] },
        { line: 'It was my aunt’s. It has died twice. I am not good at it. I can keep forty people alive in a fight, and I cannot keep one red flower happy in a pot.', says: [
          ['Show me what you do. We will find it.', 'You are kneeling on the floor, looking at a root. You know that you are the king? All right. Move over, you are in the light.'],
          ['It is only a flower.', 'Then it is only a stick, and only a yard. Good night.'],
          ['It has come back twice, too.', 'I had not... no. I had only counted the other thing. That is a kinder way to count.']] },
      ],
      challenge: [
        { line: 'There is a man at the gate from my old chief. He says that I ran away, and that I should come back and answer for it, blade to blade. It is mostly for show. They like a show.', says: [['What do you want to do?'], ['My guards will deal with him.']] },
        { line: 'I want to not go. I have never said that before. I kept thinking what my aunt would say, and I believe she would say that it is nearly time for the children’s lesson.', says: [
          ['Then do not keep them waiting.', 'He stood at the fence and watched for an hour. Then he asked if he might borrow a stick. His feet are terrible. He is coming again tomorrow.'],
          ['I will tell him that you are busy.', 'You did, too, in that voice. I heard it from the yard. Nobody has ever stood in a gate for me. I did not know what to do with my hands.']] },
        { line: 'I trained your guards. He would be lying down before you finished the sentence. That is not the trouble. The trouble is that you answered for me.', says: [
          ['I did. I am sorry. What do you want?', 'To give my lesson, and let him watch. So that is what I did. He has asked to join. Thank you for asking me the second time.'],
          ['I wanted to protect you.', 'Everybody has one thing they are bad at. That is yours. I sent him home myself, and gently.']] },
      ],
      guard: [
        { line: 'I teach people to keep a guard up. All day. I am good at it. Then I come here in the evening, and I notice that I have left it at the door. I did not decide to do that. I would like to decide it. So ask me properly.',
          withAnother: 'I teach people to keep a guard up. Then I come here in the evening, and I notice that I have left it at the door. I spoke to {other}. It seemed right to go to her and not around her. She made me tea, and she said that the house could use somebody who gets up early. I believe that was a yes. So ask me properly.', says: [
          ['Stay with me, as my consort.', 'Yes. I had a longer answer. I practiced it on the training post. It is gone. Yes. And I am still going to wake you before the sun.'],
          ['Stay as my friend, and as my teacher.', 'I would have been sorry to lose either. Friend is a good stance. It has feet. Tomorrow, before the sun.'],
          ['You owe me nothing. Go where you like.', 'You left the gate open and stood well back from it. That is very good form. I need to walk around the yard a few times. Ask again.']] },
      ],
    },
    notYet: 'Not yet. You are reaching. Bring your feet with you, and ask me again when we both have our balance.',
    meals: [
      'She eats fast, like a soldier, and then she sits with you for a long time, like somebody who is not one.',
      'You reach for the last fish. Her chopping knife is very near, and very still. Then she laughs and pushes the plate over to you.',
      'She rubs the sleeve of your shirt between two fingers when she thinks you are not looking. “People give me knives,” she says. “Nobody ever thinks of cloth.”',
      'She falls asleep sitting up, with a straight back. You let the lamp burn down, and you do not move.',
    ],
  },
};
