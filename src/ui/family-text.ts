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
  himig: {
    dates: {
      river: [
        { line: 'Shh. Listen. Frogs on the left, frogs on the right, and they are not singing the same song.', says: [
          ['Which side is better?', 'The left. The right ones are only loud. You have a good ear, for a man who sings like you.'],
          ['They are waiting for you to begin.', 'You think so? ...They stopped! They all stopped. Oh, now I am nervous. I have never sung for frogs.'],
          ['We should go somewhere quieter.', 'Quieter than this? You did not listen at all. Sit down. Begin with one frog.']] },
        { line: 'I am trying to remember what the moon looked like the last time I was happy. For the song. I need a good word.', says: [
          ['Round.', 'Round. Thank you. The poets will be ruined.'],
          ['Ask me tomorrow. I will remember this one.', 'You will remember the... oh. This one. That is a terribly good answer. I am going to steal it.'],
          ['When was that?', 'About as long ago as it takes to row out here. You did not think it was years, did you? Put the oar in the water, my king.']] },
      ],
      market: [
        { line: 'That man over there sells pearls. I always walk past slowly. I do not buy. I only like how they look like the inside of a quiet day.', says: [
          ['Then let us walk past very slowly.', 'Three times! He is beginning to think that we are thieves. This is the nicest thing anybody has ever not bought me.'],
          ['You do not need jewels.', 'Nobody needs jewels. Nobody needs songs either. Think about that until the next corner.'],
          ['Why do you never buy one?', 'I had one, and I gave it away for a song about eels. I would do it again. But I do look.']] },
        { line: 'A blind man is playing the flute beside the rice cakes, and everybody is walking past him. I know that tune. It has a second part.', says: [
          ['I will give him a coin.', 'He will thank you for it. But look at his foot. He is waiting for the second part.'],
          ['Go. I will hold the rice cakes.', 'Did you see his face? He has played it alone for eleven years! And you ate all of the rice cakes. I forgive you.'],
          ['We are in a hurry.', 'We are never in that much of a hurry.']] },
      ],
      dance: [
        { line: 'I am always up there with the players. I have never once been down here, where the people are. What do you all do with your arms?', says: [
          ['Go up and play, if you miss it.', 'I do not miss it. I was asking you to dance. Slowly, so that you can follow: I was asking you to dance.'],
          ['Hold on to me. That is most of it.', 'That is most of it? All these years I thought it was the drums. Do not let go, I am going to try a turn.'],
          ['You watch the feet, not the arms.', 'I am watching yours. One of them has been in a fish basket.']] },
        { line: 'They are playing mine! That is my song. They have the ending wrong. Oh, they have it wrong so beautifully.', says: [
          ['Leave it wrong tonight.', 'Yes. Let it be theirs. That is how you know a song is alive, it stops listening to you. Dance with me until it is over.'],
          ['Will you tell them?', 'Tomorrow. Or never. It is a better ending than I made, do not repeat that.'],
          ['I can order them to begin again.', 'You can, and they would play it perfectly, and nobody would dance.']] },
      ],
    },
    gifts: {
      love: 'She holds it up to the lamp and says nothing at all. For her, that is a very long speech. The next morning there is a song about it, and the song is not about it.',
      like: 'She sings her thanks, then her thanks for being allowed to thank you, and then a verse for whoever made it.',
      plain: '“This is very... it is certainly one of those,” she says, and gives it a kind little pat.',
    },
    talks: [
      ['The book', 'I cannot read. I know four hundred songs, and I sign my name with a bird. People hand me letters, and I say that I have left my eyes at home. Would you read me something, some evening? Not a song. Something that I do not already know.'],
      ['My mother’s verse', 'There is one that I never sing. My mother made it for me, and I am the only one who knows it. I used to think that I was keeping it safe. If I am the only one, then it is not safe at all, is it? Come here. I will teach it to you. Lower.'],
      ['The door', 'You remember the song about the one who walks to the door every evening? I finished it. The last verse is only somebody saying “you are late, there is rice”. It is not grand. I have sung it to nobody. I cry at the rice.'],
    ],
  },
  sidlak: {
    dates: {
      river: [
        { line: 'I have been sitting still for as long as it takes to boil rice. I would like you to know that. What do people do in boats?', says: [
          ['This. This is all of it.', 'Nothing? On purpose? ...My shoulders have come down. I did not know that they were up.'],
          ['We could go back and train.', 'We could. You see, I was nearly doing it, and you have reminded me that there is a yard.'],
          ['Row, if you want to.', 'Give it to me. Oh, that is better. You may do the nothing for both of us.']] },
        { line: 'If somebody came at us from that bank, I would go over the left side, and you would be in the way. I am sorry. I always do that. I count the doors.', says: [
          ['Which way should I fall?', 'Backward, and flat. That is the right question. But I would also like to stop counting.'],
          ['Tell me all of it. Then we will leave it here.', 'Two banks, one bridge, three boats, and a man asleep with his net. There. It is in the river now. The moon is very big. Was it there before?'],
          ['There is nothing to fear here.', 'You have never once been right about that. But it is nice of you.']] },
      ],
      market: [
        { line: 'That knife is a bad knife. I could tell him. It would take me an hour, and he would not enjoy it.', says: [
          ['Leave the poor man alone.', 'The poor man is going to sell it to somebody who trusts him.'],
          ['Tell him kindly.', 'Kindly. Is that the one where I smile first? I tried. He looked more frightened.'],
          ['I will buy it, and you can show him.', 'He has thrown away the whole tray, and he wants to learn. You bought a bad knife so that I could be useful. I noticed.']] },
        { line: 'This red is very soft. I was only touching it. We can go. I have two tunics.', says: [
          ['We can stay as long as you like.', 'It is like putting your hand in warm water. I own nothing that is like this. I never thought to... no, do not buy it now. Let me only stand here.'],
          ['It would tear in one lesson.', 'It would. That is why I have two tunics, and why I have never touched this before today.'],
          ['Red is a brave color.', 'My aunt’s color. She said that it saves on washing. I will leave that thought with you.']] },
      ],
      dance: [
        { line: 'It is only footwork. I have been watching them for a while. Four beats, a turn, and nobody guards the left side at all.', says: [
          ['Then you should lead.', 'Good. Watch my hip, not my feet. ...No, you may look up. This is not a lesson. I keep forgetting.'],
          ['I will guard the left side.', 'You will... Yes. All right. You do that. I have got the other one. I do not think I have ever danced with nothing in my hands.'],
          ['It is not a fight, Sidlak.', 'I know what a fight is. I was telling you that I had been looking at it for an hour, wanting to try.']] },
        { line: 'My pupils are here. All of them. They are hiding behind the rice, and they are giggling. I have a reputation.', says: [
          ['Then let us give them something to see.', 'You bowed to me! In front of the grandmother! Very well. If my name is ruined, we are going to ruin it with good feet.'],
          ['We can leave by the back.', 'I have never in my life left by the back. I thought about it, though, for you.'],
          ['Do you want me to send them home?', 'No. I want them to see that it is allowed.']] },
      ],
    },
    gifts: {
      love: 'She puts it against her cheek before she remembers that you are there. “It is a practical color,” she says. That night there is a light in her room, and she is wearing it, all by herself.',
      like: 'She stands very straight and thanks you, as if you had handed her a rank. Then she looks at it again, twice.',
      plain: 'She turns it over, looking for the edge. “Thank you,” she says. “What is it for?”',
    },
    talks: [
      ['The two men', 'I told you that your guards lost two men last year, because nobody had taught them to fall. I was already living here then. I had seen them train. I thought, it is not my place to speak. I think of that every morning. It is why I get up so early.'],
      ['Afraid', 'I am afraid before every fight. Every one, even with the sticks, even with children watching. My pupils believe that I am not, and I let them. Next week I am going to tell them. I wanted to say it to somebody first, and see whether the roof stayed up.'],
      ['Third time', 'The flower has come up again. It has two buds. I have done nothing differently, except that I talk to it now, in the evening, about the day. I believe I learned that from somebody. Do not look so pleased. Come and see it.'],
    ],
  },
  marilag: {
    dates: {
      river: [
        { line: 'There is gold in this river, you know. Not much. You would have to wash sand for a year to make one earring.', says: [
          ['Then nobody should bother.', 'My mother bothered. Eleven years. I am wearing it.'],
          ['One earring? Who gets the other?', 'That is exactly what my mother asked, after the first year. So she washed sand for a second one. You would have liked her.'],
          ['Shall we try?', 'In those clothes? ...Take off your sandals. Hold the pan flat. Flatter.']] },
        { line: 'You keep looking at my hands. They are burned, I know. It comes with the work.', says: [
          ['I was wondering what each one was.', 'This was a wedding cup. This was a buckle. This one was a kettle, because I was hungry. Nobody has ever asked me that.'],
          ['They are good hands.', 'They are. Thank you. I keep them that way on purpose.'],
          ['You could have servants for that.', 'And they would have the burns, and I would have clean hands and nothing to do with them.']] },
      ],
      market: [
        { line: 'Do not turn around. The man on the left is selling brass as gold. The woman on the right is selling gold as brass, and does not know it.', says: [
          ['I will call the guards.', 'For the man, yes. In a moment. But what about her?'],
          ['Buy everything she has.', 'I could. And then I would lie awake for a month. Try again.'],
          ['Go and tell her.', 'I hoped you would say that. Wait here. ...She cried, and she gave me a mango. It is the best thing I have earned all week.']] },
        { line: 'He has asked twelve for that chain. It is worth nine. You say it. I want to see what you do.', says: [
          ['“How long did it take you?”', 'Four days, he said, and then he came down to nine by himself. Where did you learn that? It took me ten years to learn that.'],
          ['“I am the king. Nine.”', 'It worked. It always works, once.'],
          ['“Twelve is fine.”', 'It is not fine! It is three more than fine! Give me the purse.']] },
      ],
      dance: [
        { line: 'I wore all of it tonight. The whole table. I sound like a small market when I move.', says: [
          ['Then everyone will know where to find me.', 'Beside the noise. Good. Stay there.'],
          ['You could take some of it off.', 'I could, and you could have said something nicer.'],
          ['You look like the sun came in.', 'Too much. But say it again a little more quietly, and I will accept it.']] },
        { line: 'See that couple? He dances badly, and she is leading him so that nobody notices. That is good work. There is no seam anywhere.', says: [
          ['Is that what you do with me?', 'You noticed. That is a pity. I thought it was one of my best.'],
          ['Teach me, so you do not have to.', 'All right. Count to four, and do not look at your feet. They know that you are the king. They will behave.'],
          ['I dance very well.', 'Yes. And brass is gold.']] },
      ],
    },
    gifts: {
      love: 'She turns it over at once to see how the back was made. She runs her thumb along it for a long time. “Whoever made this did not hurry,” she says. From her there is no higher praise.',
      like: '“Good,” she says, and means it. The next day it has a small gold pin in it, and it is better.',
      plain: 'She thanks you, and she does not weigh it. You see her look at the scales, though.',
    },
    talks: [
      ['The mat', 'Every evening I shake out the mat that I work on, and I save the dust. After a year there is enough for one small bead. My mother did it, and I have hers. It is the only thing that I would run back into a fire for.'],
      ['The false cup', 'I made one once. When I was nineteen, and hungry. It looked like gold for about a year. I have paid that man back three times over, and he still tells everybody how honest I am. Now you know, and he does not.'],
      ['What it weighs', 'I can tell the weight of anything by holding it. Coins, fish, children. I cannot do it with this. I have tried. Every time I think that I have the number, it is more.'],
    ],
  },
  luningning: {
    dates: {
      river: [
        { line: 'It is very odd to be on the water and always see both sides of it. How do you know when you have arrived?', says: [
          ['When the boat stops.', 'On my island we would say that you have hit something.'],
          ['There are signs.', 'Signs. With words? On the shore? That is cheating, my king.'],
          ['When it is where I wanted to be.', 'Hm. By that rule we arrived some time ago. Put the oars in and let us drift.']] },
        { line: 'Lie down. All the way, in the bottom of the boat. Now you cannot see the river, or your palace. What do you see?', says: [
          ['Everything moves except one.', 'Yes! That one. That is the one that brings us home. Some people look for half their life before they see that.'],
          ['Stars.', 'You are not wrong. Look longer.'],
          ['My back is wet.', 'So is mine. We are going to stay here anyway.']] },
      ],
      market: [
        { line: 'I have never seen the market with the lamps lit and me awake at the same time. Is it always so loud? What is that? Is it fried?', says: [
          ['One of each. We will find out.', 'One of ... each? There are nineteen of them. Oh, I should have come down from the roof years ago.'],
          ['It is fried banana.', 'It is much more than that. You have only got used to it.'],
          ['We should not fill up before supper.', 'I do not know that rule. I get up when supper is over.']] },
        { line: 'That boy sells star charts. He has put the great turtle upside down, and half of the sky is missing.', says: [
          ['I will have them taken away.', 'He made them himself! With a feather! You will do nothing of the kind.'],
          ['Would you show him the other half?', 'I would have to come every night for a month. He says that he can only pay in fried banana. I have accepted.'],
          ['Does it matter?', 'If you follow that chart, you will meet a reef. A real one. But yes, let us be kind about it.']] },
      ],
      dance: [
        { line: 'At home we dance on the sand and nobody wears shoes. This floor is so flat. I keep waiting for it to move.', says: [
          ['It will hold you.', 'I know. That is what I do not trust about it.'],
          ['Then we go down to the beach.', 'Now? With the drums? ...They are coming with us. All of them! Look what you did!'],
          ['You will get used to it.', 'People keep saying that to me about floors.']] },
        { line: 'There are too many lamps. I cannot see one single star. I feel as if somebody shut a door over my head.', says: [
          ['Come. I know a dark corner.', 'You found the one place where you can see the sky between two roofs. You looked for it before I came, did you not? Do not answer. I know.'],
          ['The lamps are pretty too.', 'They are. They are only so sure of themselves.'],
          ['Close your eyes. Tell me which are up now.', 'The hook, the two brothers, the ... You are holding my hand so that I do not walk into the drums. That is very sensible. Go on doing it.']] },
      ],
    },
    gifts: {
      love: 'She eats the first one slowly with her eyes shut, and the other eleven very fast. Then she looks up, and there is sugar on her nose. “I was going to share those,” she says.',
      like: 'She holds it up to the lamp and then to the window, to see what it does with each kind of light. It goes on the wall between two islands.',
      plain: 'She thanks you warmly. In the morning you find it on the roof, holding down a chart in the wind.',
    },
    talks: [
      ['The teacher', 'My grandfather taught me. He went blind when I was twelve, and he still sat outside every night. He asked me what I saw, and he told me where we were. I was never sure which of us was reading the sky.'],
      ['The one time', 'I was wrong once. It was only a small mistake, and we came to the wrong island. It had people on it who had been waiting two years for a boat. I have never told anybody that it was a mistake. They call me very wise there.'],
      ['The fixed star', 'I tell every student: do not steer by what is bright, steer by what stays. I said it for ten years before I understood it. I looked down from the roof one night, and your lamp was on. That is all. That is the whole story.'],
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

export interface PlaceAtCourt { readonly room: readonly [name: string, about: string]; readonly title: readonly [name: string, english: string, words: string]; readonly skill: readonly [name: string, how: string] }
/** Her room, her title and what she teaches a hero. Titles are made for this game from plain Filipino words. PROVISIONAL - NOT CANON. */
export const AT_COURT: Readonly<Record<ConsortId, PlaceAtCourt>> = {
  hiyas: { room: ['The harbor room', 'A window over the boats, and a table for difficult letters.'], title: ['Tagapag-ingat ng Daungan', 'Keeper of the Harbor', '“I kept it before you had a word for it,” says Hiyas. Then she reads the title again, and she stands a little taller.'], skill: ['Harbor Counsel', 'She teaches how to win over a room before the first blow.'] },
  ligaya: { room: ['The hill room', 'It looks out on the terraces. She has brought her own seedlings.'], title: ['Tagapangalaga ng Tubig', 'Guardian of the Water', '“Now I have to be right about the rain,” says Ligaya. In the evening she writes to the hills to tell them.'], skill: ['Steady Ground', 'She teaches how to stand like a terrace wall.'] },
  mayumi: { room: ['The boat room', 'It has a dock where other rooms have a door. There are shavings in everything.'], title: ['Punong Manggagawa ng Bangka', 'Master Boatbuilder', 'Mayumi carves it over her workbench in letters as long as your arm. One of them is upside down. She likes it that way.'], skill: ['Fast Water', 'She teaches how to move before the wave does.'] },
  sinag: { room: ['The loom room', 'Every thread has its place, and you are not to touch the blue ones.'], title: ['Punong Manghahabi', 'Master Weaver', '“And what does it cost?” asks Sinag. “Nothing,” you say. She has to sit down for a moment.'], skill: ['Long Pattern', 'She teaches how to see the whole cloth, and to pull the right thread.'] },
  himig: { room: ['The song room', 'A ring of cushions, and always one more person than there are cushions.'], title: ['Tinig ng Bayan', 'Voice of the People', 'Himig opens her mouth, and for once nothing comes out. The whole hall waits. Then she laughs, and sings your left foot into the thanks.'], skill: ['Marching Song', 'She gives the hero a song, and the soldiers follow it.'] },
  sidlak: { room: ['The quiet room', 'A bare floor, sticks on the wall, and one red flower in the window.'], title: ['Guro ng Sandata', 'Teacher of Arms', 'Sidlak bows, exactly as deep as she should. Her pupils cheer from the yard. They have to run around it twice for that.'], skill: ['Good Feet', 'She teaches the hero to strike from the ground up.'] },
  marilag: { room: ['The gold room', 'Small tools, small scales, and a mat that is shaken out over a bowl every evening.'], title: ['Punong Panday-Ginto', 'Master Goldsmith', 'Marilag weighs the medal that comes with it. “Honest,” she says, and sounds a little surprised. Then she puts it on, and does not take it off.'], skill: ['Fine Measure', 'She teaches how to find the one weak link.'] },
  luningning: { room: ['The star room', 'Half of it has no roof. She says that this is the good half.'], title: ['Tagabasa ng Bituin', 'Reader of Stars', 'She thanks you at midnight, because that is when she is awake. The whole harbor lights its lamps for her, all at once.'], skill: ['Sure Course', 'She teaches how to know the way before the first step.'] },
};
