import type { ConsortId, DateId, GiftId, Taste } from '../application';

export const PLACE: Readonly<Record<DateId, readonly [name: string, about: string]>> = {
  river: ['Moonlit boat ride', 'Fireflies, still water and nobody else'],
  market: ['Night market', 'Lamps, music and far too much food'],
  dance: ['Festival dance', 'Gongs, a bonfire and the whole village watching'],
};
export const GIFT: Readonly<Record<GiftId, readonly [name: string, about: string]>> = {
  garland: ['Jasmine garland', 'Picked at dawn, for one day only'],
  sweets: ['Rice cakes in banana leaf', 'Still warm'],
  cloth: ['Fine cloth', 'From a market three islands away'],
  carving: ['Wooden carving', 'You made it yourself. It shows'],
  pearl: ['Sea pearl', 'Round, bright and expensive'],
  song: ['A song', 'The court musicians learned it for her'],
};
export const TASTE: Readonly<Record<Taste, string>> = { love: 'Her favorite', like: 'She likes this', plain: 'She was polite about it' };

/** An evening: what she says, then for each answer the king's words and hers. In the order of FAMILY_RULES.answers. */
export interface Evening { readonly line: string; readonly says: readonly (readonly [king: string, her: string])[] }
export interface FamilyText {
  readonly dates: Readonly<Record<DateId, readonly Evening[]>>;
  readonly gifts: Readonly<Record<Taste, string>>;
  readonly talks: readonly (readonly [title: string, words: string])[];
}

export const FAMILY: Readonly<Record<ConsortId, FamilyText>> = {
  hiyas: {
    dates: {
      river: [
        { line: 'No envoys, no letters. Do you know how long it has been since I was in a boat that was not going to a meeting?', says: [
          ['Then we will go nowhere at all.', 'Nowhere. I have never been. It is lovely here.'],
          ['You could rest. I will row.', 'You row like a man thinking about something else. But I will rest.'],
          ['There is one letter I wanted to ask about.', 'Of course there is. Give it here. The moon is bright enough to read by, sadly.']] },
        { line: 'My mother used to sing on the water, so the other boats would know us in the dark. I have not sung since I began to sit with harbor chiefs. They would think me soft.', says: [
          ['I do not think that you are soft.', 'No. You are kind to say it. It is not quite what I meant.'],
          ['Chiefs do not need songs.', 'That may be what is wrong with them.'],
          ['There is nobody out here but me.', 'No. There is not. Then listen, and do not look at me while I do it.']] },
      ],
      market: [
        { line: 'That pearl seller has told us three lies already, and we have only said good evening.', says: [
          ['I will have him sent away.', 'For three lies? You would have to close the market. And the court.'],
          ['Which one was the best?', 'The one about the whale. I would have paid for that one. Come, let us go back and hear a fourth.'],
          ['You could correct him.', 'I could. But look how happy he is.']] },
        { line: 'You have been holding that basket of mangoes since the first stall. Are they a gift, or are you hiding behind them?', says: [
          ['Hiding. Everyone is looking at us.', 'Let them look. Give me one side of the basket. There. Now we are both hiding.'],
          ['They are for the palace.', 'The palace has mangoes. You are blushing at fruit.'],
          ['A gift. I forgot to give it.', 'Then I accept, and I will tell it in front of envoys for years.']] },
      ],
      dance: [
        { line: 'I have signed eleven treaties, and my knees did not shake at one of them. Do not let go when the gongs begin.', says: [
          ['You will be wonderful.', 'That is what one tells a treaty. But thank you.'],
          ['I will not let go.', 'Good. No. Do not say another word. Just that one was enough.'],
          ['We could just watch.', 'We could. We always could. That is what I was afraid you would say.']] },
        { line: 'You stepped on my foot. In front of the ambassador of three islands.', says: [
          ['It was a diplomatic incident. What are your terms?', 'One more dance. And another after that, until relations improve.'],
          ['I am so sorry.', 'Do not be. He has just stepped on his wife’s. We are setting a fashion.'],
          ['He did not notice.', 'He is a diplomat. Of course he noticed. He is saving it for later.']] },
      ],
    },
    gifts: {
      love: 'She does not speak until the last note has gone. Then she asks them to play it again, and she sings the second half under her breath.',
      like: 'She turns it to the light, smiles, and tells you exactly which harbor it passed through. She wears it to the next council.',
      plain: '“How thoughtful,” she says. It is the voice she uses for ambassadors.',
    },
    talks: [
      ['The first treaty', 'I will tell you something. My first treaty was a mistake. I read one word wrong, and it gave a village its harbor back. I have let people call me clever for it for twelve years. You are the only one who knows.'],
      ['What the pearl was', 'The pearl I asked you to keep was never worth much. It was the first one that I ever dived for. I wanted to see whether you would have it valued. You never did. I have been watching that shelf for a long time.'],
      ['An ordinary day', 'People ask me about the great days. I would give all of them for this one: you with ink on your sleeve, the rain, and nothing signed. If anyone writes our story, ask them to put this in.'],
    ],
  },
  ligaya: {
    dates: {
      river: [
        { line: 'It is odd to sit on water and not be in charge of it.', says: [
          ['Shall I put you in charge?', 'Ha. Then it is running a finger too high, and the left bank wants mending. No, no. Row on.'],
          ['Let it do as it likes tonight.', 'As it likes. Yes. My shoulders have just come down. I did not know they were up.'],
          ['Rivers look after themselves.', 'They do not. Nine villages could tell you. But I will let you be wrong, since it is pretty out here.']] },
        { line: 'There are no fireflies up on the terraces. The first night I saw them here, I thought that your river was on fire, and I ran for a bucket.', says: [
          ['I wish I had seen that.', 'I had one sandal on. Your guards were very polite. I am glad you were asleep, and I am a little sorry.'],
          ['They are only insects.', 'You are only a king. Look at them properly.'],
          ['You would have saved us all.', 'With one bucket. Yes, I believe I would have tried.']] },
      ],
      market: [
        { line: 'I can smell rice cakes. Do not say anything. I am trying to find out where they are.', says: [
          ['Left, behind the potters. I asked this afternoon.', 'You went and asked. Before we came. I am going to buy two, and I am going to think about that while I eat both.'],
          ['Follow your nose.', 'I am. It says left. It has never once been wrong about cakes.'],
          ['We have a cook at home.', 'We do, and she is excellent, and that is not the point of anything.']] },
        { line: 'That boy is selling water. Water! In a cup, for a coin. And people are paying him.', says: [
          ['I will put a stop to it.', 'He is nine years old and has carried it up the hill. Leave him alone. I like him.'],
          ['Perhaps you are in the wrong trade.', 'Eleven years I gave it away. Do not tell my elders. They would weep.'],
          ['Let us buy two, and ask where he draws it.', 'From the good spring. And he walked past the bad one. I have told him to come to me when he is taller.']] },
      ],
      dance: [
        { line: 'At home we dance barefoot, so the ground knows who it is. May I?', says: [
          ['The court will talk.', 'It always does. The ground is better company.'],
          ['Wait. Let me take mine off too.', 'Your feet are terribly pale. Come on, king. Let the ground have a look at you.'],
          ['Of course.', 'Oh, that is better. I have been standing on somebody else’s idea of a shoe all day.']] },
        { line: 'I know only one dance. It is for the harvest, and it is mostly bending down.', says: [
          ['Teach me, and we will start slowly.', 'Down, and across, and up. Down, and across... you are a full beat behind, and you look very serious about it.'],
          ['Good. Then the whole square will learn it.', 'You called them all in! Look at them. Two hundred people planting rice that is not there. My grandmother would have cried.'],
          ['Perhaps we should sit this one out.', 'Perhaps you should. I am going to bend down, with joy, alone.']] },
      ],
    },
    gifts: {
      love: 'She has the leaf open before you have finished speaking. She gives you half, looks at your half, and changes her mind about the sizes.',
      like: 'She turns it over in her rough hands for a long while. “Nobody has ever thought I needed one of these,” she says. It goes on the shelf by her bed.',
      plain: 'She thanks you, and she means it. A week later you find it wrapped up carefully, so that it will not get muddy.',
    },
    talks: [
      ['The ninth village', 'There were ten villages on my stream, once. I say nine because one of them moved away, and they left because of a turn I gave. I count them in my head anyway. I wanted you to know the real number.'],
      ['What joy is for', 'I told you that I am joyful when channels run straight. It is not all of the truth. I was joyful when you fell in the mud on the second day. I did not think it was polite to mention.'],
      ['The new knot', 'The cord has one more knot in it. I tied it last night. No, it is not a debt. It is only to mark the place, so that when I am old I can run my fingers down it and stop here.'],
    ],
  },
  mayumi: {
    dates: {
      river: [
        { line: 'I have not checked the ropes. I want you to know how hard that is for me. I have looked at them twice, but I have not checked them.', says: [
          ['Check them. I will hold the lamp.', 'You understand me. That is a dangerous thing to do to a person. This one is a disgrace. Hold it higher.'],
          ['They are perfectly fine.', 'You do not KNOW that. Nobody has ever drowned of being checked.'],
          ['Look at the moon, not the ropes.', 'Big. Round. Very nice. The knot on the left is slipping.']] },
        { line: 'I could sleep out here. I was born in a boat, you know. My mother did not even stop fishing.', says: [
          ['You must be cold. We should go in.', 'I am never cold. You are cold. Look at you.'],
          ['Then sleep. I will steer until morning.', 'Do not run us into... all right. All right. Nobody has steered for me since I was nine. Wake me if you see a reef.'],
          ['What was the catch?', 'One tuna and me. She says that she was pleased with both. She always mentions the tuna first.']] },
      ],
      market: [
        { line: 'Look, a toy boat! Look at the hull on it. No, you do not see it. It would roll over in a bathtub.', says: [
          ['It is only a toy.', 'It is some child’s first boat! It ought to be the best one there is.'],
          ['Perhaps we should move on.', 'In a moment. When I have finished being upset.'],
          ['Ask him for his knife, and mend it.', 'You asked him for me. He is going to make them all like this now. A whole harbor of small boats that will not sink!']] },
        { line: 'I bet you that I can eat three skewers before you finish one.', says: [
          ['And when I win?', 'You will not. ...You did not. But you have sauce on your nose, and you tried, and that is how a king should lose.'],
          ['You always win these.', 'I do. It is still fun every time.'],
          ['People can see us.', 'Good, then they will know who won.']] },
      ],
      dance: [
        { line: 'I do not know the steps. I know them for about eight beats, and then I start to make things up.', says: [
          ['Then I will follow you.', 'Nobody follows me! It is terrible! You are doing it! Turn, turn, mind the drummer!'],
          ['Eight beats is plenty.', 'That is what I tell people. Then comes the ninth.'],
          ['I can teach you the proper ones.', 'I have seen the proper ones. They are very proper.']] },
        { line: 'Lift me up so that I can see how they tied those streamers. I think it is a sailor’s hitch.', says: [
          ['I could ask someone to fetch a ladder.', 'A ladder! He said a ladder. Well, it was a sailor’s hitch. I saw it from the ladder.'],
          ['Everybody is watching the dance.', 'I know. So nobody is watching the hitch. You have no sense of what is important.'],
          ['Up you go.', 'It IS! It is my father’s own hitch, somebody from home is here. Do not put me down yet. I can see everything.']] },
      ],
    },
    gifts: {
      love: 'She looks at it from the front, the side and below. “What is it? No, do not tell me. It is awful. It is mine.” The next day it is nailed above her workbench.',
      like: 'She shouts, picks you up a little way off the ground, and shows it to everyone in the yard, twice.',
      plain: '“Oh! It is so... clean,” she says, and she holds it very far away from the tar.',
    },
    talks: [
      ['Number nineteen', 'You noticed that I go quiet at nineteen. She was not lost. I sold her to a man who did not deserve her, because I needed the money. I tell people all of my boats still float. I do not really know about that one. Now you know it too.'],
      ['The loud one', 'I am loud because our house was full, and quiet people got no fish. Sometimes I do not feel loud at all. You always seem to know which day is which, and you just hand me a plank. Thank you for the plank.'],
      ['Forty-three', 'I have drawn the next one. She is small, with room for two and a very stupid amount of sail. She is not for the fleet. When you are tired of being a king, or for an afternoon, whichever comes first, she will be ready.'],
    ],
  },
  sinag: {
    dates: {
      river: [
        { line: 'I am trying to work out what a night like this ought to cost.', says: [
          ['Sixty Ginto. I have the receipt.', 'Sixty! For the MOON? You were robbed. You should have brought me along to rent it.'],
          ['More than either of us has.', 'That is a very good answer. I would have said the same, but later, and with more fuss.'],
          ['Stop counting for a moment.', 'One... no. Hm. It is quiet when I stop. Is it always so quiet in there for other people?']] },
        { line: 'On my coast you cannot sit in a boat like this. The wind would have your hat, then your lamp, and then you.', says: [
          ['Do you miss it?', 'The wind? Every day. Nobody has ever asked. They ask if I am glad to be out of it.'],
          ['It is calmer here with me.', 'You did say that with a straight face. It is, though.'],
          ['Then you are better off here.', 'I am somewhere else here. That is not the same thing as better.']] },
      ],
      market: [
        { line: 'Do not look at the red cloth. If you look at it, the price goes up. You looked at it.', says: [
          ['I will look at the ugly one instead.', 'Longer. Sigh a little. Oh, you are quite good. He has dropped by ten.'],
          ['What red cloth?', 'I did not know you had it in you. Say it again, exactly like that, to the man with the beads.'],
          ['I will simply buy it for you.', 'You will not. It is worth half, and I would hear him laughing every time I wore it.']] },
        { line: 'That girl has woven this herself. Look at the edge. She is ten, perhaps eleven, and she is asking far too little.', says: [
          ['Tell her what it is worth.', 'I did. She has put the price up. Now I have to pay it. It is the best trade I have made all year.'],
          ['Then it is a bargain.', 'I do not take bargains from children.'],
          ['We could buy all of them.', 'And what would she learn from that? But your heart is in the right purse.']] },
      ],
      dance: [
        { line: 'I will dance once. I am good at it, and I do not want it getting about.', says: [
          ['Your secret is safe. Shall we?', 'Closer. You lead for the first half. Then I will take it from you, and nobody is going to notice.'],
          ['I want the whole village to see you.', 'I am sure that you do. I am not a banner.'],
          ['Only once?', 'We will see how you do with the once.']] },
        { line: 'They have hung real jasmine up there. Yards and yards of it, for a single night. I cannot decide if it is a waste.', says: [
          ['It is a little wasteful.', 'That is what I said when I walked in. I have been looking up for an hour, though.'],
          ['It is here because it will not last.', 'Nothing I make is like that. I make things so they stay. ...Stand here with me until it starts to fall.'],
          ['I could have it left up for you.', 'Then it would be brown by Thursday. You are sweet, and you are wrong.']] },
      ],
    },
    gifts: {
      love: 'For once she has no answer. She does not ask what it cost. She wears it until the last petal has gone brown, and then she presses that one inside her account book.',
      like: 'She tells you what you paid, to the coin, and what you should have paid. She does not give it back.',
      plain: '“You were overcharged,” she says gently, and pats your hand.',
    },
    talks: [
      ['Sand', 'I did sell the sand. It is a true story. He was a proud man with a beautiful new harbor that was slowly sinking, and he would not take advice for free. So I charged him for it. He thinks that he bought sand.'],
      ['The account book', 'You asked me once what I write at night. It is accounts. What I owe, what I am owed. There is a page for you. I have stopped trying to make it balance. I just write down what happened that day.'],
      ['No terms', 'I have found out what I would have paid to stay. I worked it out at last. I am not going to tell you, because you would be impossible for a month. But I will say this: I got it for nothing, and I still look over my shoulder.'],
    ],
  },
};

/** {her}, {other} and {heir} are replaced with names. One line for each option, and what came of it. */
export const MOMENT: Readonly<Record<string, { readonly title: string; readonly line: string; readonly options: readonly (readonly [choice: string, after: string])[] }>> = {
  roof: { title: 'A leak in the roof', line: 'It is raining, and it is raining indoors. {her} has put a bowl under the leak, and then a second one, and now she is listening to the two notes they make.', options: [
    ['Sit down and listen with her', 'You add a third bowl. By midnight you have a song. It is not a good song.'],
    ['Climb up and mend it properly', 'You mend it in the rain while {her} calls out helpful things. The whole court watches, and thinks better of you for it.'],
    ['Move the bed to the dry side', 'The dry side is very small. Neither of you complains about that.']] },
  kite: { title: 'The kite', line: '{heir} has built a kite from palm leaf and will not let anyone help. It has crashed four times. {her} is watching you to see what you do.', options: [
    ['“Again. Higher. Run faster.”', 'On the ninth try it flies. {heir} yells loud enough to be heard across the river.'],
    ['“What did the last crash tell you?”', '{heir} thinks about it, then moves the string by a finger’s width. The next one stays up until sunset.']] },
  recipe: { title: 'Two cooks', line: '{her} and {other} are both making the same stew, in two pots, and neither is looking at the other. They have both handed you a spoon.', options: [
    ['Pour both pots into one', 'There is a dreadful silence. Then {other} tastes it. Then they both want to know how you did it.'],
    ['Finish both bowls and say nothing', 'They watch you sweat. {her} laughs first. It was never about the stew.'],
    ['Call the guards in to vote', 'It is a draw. The guards ask if they may vote again tomorrow.']] },
  letter: { title: 'A letter from home', line: 'A letter has come for {her}. She has read it three times. “It is nothing,” she says. “My mother says that the house is quiet.”', options: [
    ['Send a boat to bring her mother here', 'Her mother stays for nine days, moves all of the furniture, and calls you thin. {her} has not stopped smiling.'],
    ['Write an answer together', 'It takes all evening. You draw a picture of the palace at the bottom. {her} adds you to it, much too tall.']] },
  market: { title: 'Lost and found', line: '{heir} vanished at the market this morning. {her} found the child an hour later, sitting on a crate, selling your second-best sandals.', options: [
    ['Ask what price they fetched', 'It was a very good price. {heir} gives you a share, less expenses.'],
    ['Buy them back, and one honey cake each', '{her} takes the bigger cake. {heir} notices, and says nothing, and learns something about family.']] },
  fever: { title: 'A long night', line: '{her} has a cold, and she says that she does not. She has now said it four times, each time a little more hoarsely.', options: [
    ['Cancel the morning and stay with her', 'You bring soup. You read petitions aloud in silly voices. She is well again in two days and asks for one more.'],
    ['Send for the best healer in the city', 'The healer says: rest, ginger, and less arguing. {her} agrees to two of the three.']] },
  portrait: { title: 'Sit still', line: 'A painter has come to paint the family. {other} cannot sit still, {her} keeps correcting the painter, and you have an itch.', options: [
    ['Pay for the grand painting, itch and all', 'It hangs in the great hall. All of you are laughing in it. Visitors stop in front of it and stay a while.'],
    ['Let {her} and {other} paint you instead', 'You have three eyes, and one is quite good. It hangs in your own room, where you can see it.']] },
  stars: { title: 'On the roof', line: '{heir} cannot sleep, so {her} has taken the child up on the roof to look at the stars. There is room for one more.', options: [
    ['Show how sailors find their way by them', '{heir} points out the way to every harbor by name, and gets two of them right.'],
    ['Tell of the people who live beneath them', '{heir} asks who looks after all of them. You say: we all do. The child is quiet for a long time.']] },
};
