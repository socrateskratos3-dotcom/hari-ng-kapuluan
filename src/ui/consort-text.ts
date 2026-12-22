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
};
