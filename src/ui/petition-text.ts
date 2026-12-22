import type { PetitionId } from '../application';

export interface PetitionText {
  readonly who: string;
  readonly plea: string;
  /** One per option, in the order of the rules: what the king says, then what follows. */
  readonly options: readonly (readonly [choice: string, result: string])[];
}
export const PETITION: Record<PetitionId, PetitionText> = {
  famine: { who: 'A village elder', plea: 'The rains came late and our fields are cracked. We ask you to wait for our Palay tribute until the next harvest.', options: [
    ['Wait for the next harvest', 'The elder weeps, then laughs at the weeping. By evening the village has a song about you.'],
    ['The tribute is due now', 'The sacks arrive on time. No one who carries them looks up.'],
    ['Pay what you can', 'They bring a little and keep a little. It is nobody’s victory, and everyone eats.']] },
  boat: { who: 'A fisher', plea: 'My neighbor’s grown son took my boat out at night and broke it on the rocks. I cannot fish. He says the current did it.', options: [
    ['Give the fisher new timber', 'A new hull is in the water within days. The young man is first to help push it out.'],
    ['Fine the family', 'The fine is paid in full. The two houses will not share a cooking fire this year.'],
    ['He will mend it himself', 'He is a poor carpenter on the first day and a fair one by the last. The fisher keeps him on as crew.']] },
  field: { who: 'Two families', plea: 'The river moved in the flood, and now one good field lies on the wrong bank. Both our grandfathers planted it.', options: [
    ['Buy it for the whole village', 'The field becomes common land. Both families complain equally, which the elders call a good sign.'],
    ['The older claim wins', 'The boundary stones are set again. One family thanks you. The other remembers.'],
    ['Plant half each', 'They split it down the middle. By planting time they are lending each other tools.']] },
  granary: { who: 'A granary guard', plea: 'I caught a man carrying out rice at dawn. He says it was for his sick mother. It was only one sack.', options: [
    ['Send him home with more', 'The guard carries the second sack himself. The mother recovers and sends you terrible soup.'],
    ['He must repay it double', 'He pays by the next moon. The granary is not touched again.'],
    ['Let him help guard it', 'He knows every weak board in the wall. Within a week, none are left.']] },
  weights: { who: 'Market sellers', plea: 'A trader has been weighing with hollow stones. We have all been cheated, some of us for years.', options: [
    ['Repay everyone, and stay', 'He pays back what he can, in front of everyone. His new stones are the most inspected in the kingdom.'],
    ['Fine him for the king’s store', 'Your store is richer. The sellers note that theirs are not.'],
    ['Never trade here again', 'His boat is gone by noon. Every weight in the market is suddenly accurate.']] },
  toll: { who: 'River boatmen', plea: 'It is the storm season. Half our trips turn back empty, and still we pay the river toll each time.', options: [
    ['No toll until the storms end', 'More boats risk the river, and the market stays full through the worst of the rain.'],
    ['The toll stands', 'They pay. A few begin to unload before the toll post and walk the rest.'],
    ['Pay only for full boats', 'The boatmen argue happily about what counts as full.']] },
  watch: { who: 'A captain of the night watch', plea: 'My people are falling asleep at their posts. They farm by day and stand guard by night. What should I do with them?', options: [
    ['Feed them, and add more hands', 'The watch changes twice a night now, and there is hot rice at each change.'],
    ['Sleeping guards lose their post', 'No one sleeps. No one jokes much, either.'],
    ['You know them. You decide', 'The captain looks surprised, then pleased, then worried. The posts are kept.']] },
  grove: { who: 'A healer and a woodcutter', plea: 'He wants the old grove for timber. I gather my medicines there. There is no other like it on this side of the river.', options: [
    ['The grove stays', 'The healer leaves a bundle of leaves at your door each month. Nobody is certain what they are for.'],
    ['The kingdom needs timber', 'It is fine, straight wood. The healer now walks a full day for her medicines.'],
    ['Take only fallen trees', 'It is slow work, but the healer points out the good trunks herself.']] },
  smith: { who: 'A smith', plea: 'The farmers need blades before planting, and I have run out of Bakal. I can pay you back in thanks, mostly.', options: [
    ['Take what you need', 'The blades are ready in time. One of them has your name on it, spelled two ways.'],
    ['Buy it at a fair price', 'The smith counts out the Ginto slowly, hoping you will stop the count. You do not.'],
    ['Wait for the next load', 'The planting starts late, with old blades and some muttering.']] },
  raider: { who: 'A raider without a crew', plea: 'They left me when I would not burn a house. I have nowhere to go. I came to you before your guards could bring me.', options: [
    ['A family will take you in', 'The family is wary for a week. After that, they complain only about how much this guest eats.'],
    ['Leave, but the boat stays', 'The raider walks inland without turning around. The boat makes good planks.'],
    ['Swear an oath to the people', 'Because you are known for mercy, the elders agree to hear it. The oath is short, and it is kept.']] },
  feast: { who: 'The village cooks', plea: 'It has been a hard season and we are all still here. We would like a feast. We would also like you to pay for it.', options: [
    ['A feast for everyone', 'It lasts two days. Someone teaches you a dance, and everyone agrees not to mention it again.'],
    ['Not this year', 'The cooks bow and go. The evening is very quiet.'],
    ['I will bring half', 'Every house brings a dish to match yours. There are eleven kinds of rice cake.']] },
  chief: { who: 'A messenger from an upriver chief', plea: 'My chief says the tribute is late because he forgot who it was for. Those were his words. I am very sorry.', options: [
    ['Send gifts and a kind reply', 'The chief is so embarrassed by the gifts that he brings the next tribute in person.'],
    ['Send guards to collect it', 'The tribute comes back with the guards. So does a carefully worded silence.'],
    ['Tell him I am coming myself', 'Your name is enough. The tribute reaches you before you reach the river.']] },
};
