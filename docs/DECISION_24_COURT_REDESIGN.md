# Decision 24 — Court Redesign

**Status: DIRECTION APPROVED, DETAILS PROPOSED.** The user asked for the redesign, approved the character look ("Use this look"), and with it the planned next step: the throne room, hero and consort screens. Rows marked *Proposed* need approval before implementation. The Game Bible and Systems Specification are not edited yet. Royal judging was then approved ("Save, then build judging"). Court posts followed ("Build court posts"). Courtship followed ("Start courtship"). Heirs followed (the user answered "yes" to building them).

## 1. Direction
The player is a king who rules from a court: judging petitions, appointing heroes, courting consorts and raising heirs. The genre reference is *Be the King: Judge Destiny*. All art, names, text, screens and numbers must be original.

## 2. What this replaces
| Existing rule | Change | Status |
|---|---|---|
| Game Bible §12: no real persons as playable heroes in the MVP | Historical heroes become playable | Requested by user |
| Flat vector characters | Realistic 3D-anime character art | Requested by user |
| SYS §23: one optional consort, from a Dynastic Pact | Several consorts, each with her own story | Requested by user; rules proposed below |
| Kingdom map as the home screen | Throne room as home; the map becomes one of its destinations | Built for review |
| Bagwis as the fixed commander | Bagwis stays as the starting hero; others join later | Proposed |

Unchanged: economy, buildings, training, battle rules (Decision 23), saves, offline play, no slavery mechanics, no real-money purchases.

## 3. Heroes (Proposed roster)
| Group | Heroes |
|---|---|
| Historical | Lapu-Lapu, Rajah Humabon, Rajah Sulayman, Lakandula, Sultan Kudarat, Diego Silang, Gabriela Silang |
| Epic and legendary | Lam-ang, Humadapnon, Labaw Donggon, Bernardo Carpio |
| Later chapter, "Heroes of the Nation" | Rizal, Bonifacio, Luna |

The heroes lived in different centuries. The game presents them as gathered in the fictional Liwayway Archipelago, never as real shared history.

Kept from Game Bible §12 for every historical hero: a "Based on…" panel separating record from invention, the person's own title only, a consultant review, and a community sensitivity check before public release. Portraits without a documented likeness are labeled as an artist's interpretation.

## 4. Consorts (Proposed)
- Original adult characters, with stated ages of 21 or older. Some may take inspiration from legends such as Princess Urduja, Maria Makiling, Mayari and Tala.
- No living people, celebrities or real historical women as romances.
- Each chooses to join, can decline, and holds a court role with her own goals. Consorts are never bought, captured, traded or given as rewards.
- Romance is told through story and conversation. No sexual content; dress is elegant and dignified.
- Goddesses and spirits still honored today need cultural review before use.

## 5. Court loop (Proposed)
1. **Judge:** petitions with two or three options, reusing Hatol (SYS §20) and its compassion–strictness axis.
2. **Appoint:** heroes take posts in the court and lead armies.
3. **Court:** conversations and shared events raise a consort's trust and open her story.
4. **Raise heirs:** reuse SYS §23 stages, education and adult roles.
5. **Build and campaign:** the existing Release 1 systems pay for and respond to the court.

New numbers (trust, post bonuses, heir limits with several consorts) are **not set** here.

## 6. Art direction
Semi-realistic 3D-anime render, warm natural light, waist-up portrait, 2:3. Clothing, weapons and buildings draw on Philippine sources; no Chinese, Japanese, Korean or European costume or architecture. Samples: `art-samples/lapu-lapu-v1.jpg`, `art-samples/consort-v2.jpg` (v2 replaces v1's high collar and glass lamps). Both are AI-generated and have had no historical or cultural review.

## 7. Built so far
Throne room home, Heroes and Consorts screens, painted Bagwis, Lapu-Lapu and Hiyas (first consort; name and story provisional). At first only Bagwis could lead an army.

Royal judging follows SYS §20: from Kingdom 2, one petition every 8 h, three waiting at most, and a Habag/Higpit axis that never changes stats. Twelve petitions. **PROVISIONAL — NOT CANON:** every amount except the famine example, the ±20 thresholds, the fixed order, and the first petition arriving at once. Ugnayan effects wait for Diplomacy. Save format is now v3; older saves are upgraded.

Court posts follow SYS §13: seats at Kingdom 2, 5 and 8, its bonus formula and affinities, one free appointment per 24 h and otherwise 20 Dangal; a posted hero cannot go to battle. **PROVISIONAL — NOT CANON:** Lapu-Lapu joins on the first Stage 1 win (where SYS §8 gives H02), counted as a Bihira Mandirigma at level 1; calling a hero back is always free; the 24 h is one timer for the whole court. Left out: Pandayan (no crafting yet), Kamalig (storage), and Tahanan's effect on population growth. Save format v4.

Courtship: Hiyas has six saved scenes. Some wait for a Stage 2 win, three judgments, or trust. She may answer a proposal with "not yet", friendship is a full outcome, and she can be asked again. From SYS §23: consort is optional and consensual, and gives +5% to a specialty resource. **PROVISIONAL — NOT CANON:** Ginto as her specialty (harbor and people's tax), all trust values, acceptance at 50 of 100, one meeting per 12 h, a shared meal (40 Palay, +4 trust), no Dynastic Pact needed, and her story. Save format v5.

Heirs (SYS §23): births at Kingdom 4, 7 and 9, aptitudes, growth stages, tutors, regent and marshal follow the spec. Envoy is not built because Diplomacy does not exist yet, and no Pantas or Mandaragat hero exists, so only Digma could be taught at first. The Consorts tab is now Family. **PROVISIONAL — NOT CANON:** without a consort the heir is a child of the court taken into the family; Hiyas's aptitudes (55/40/70); the six names; one heir per role, changeable at any time; no penalty below 50; lessons start at the Child stage and may continue in adulthood; a tutor cannot also hold a post or lead the army. Save format v6.

Two more heroes, both painted: Marikit (Bible H02, Pantas; joins free after Stage 1, SYS §8) and Habagat (H06, Mandaragat). Heirs can now learn all three aptitudes. Both can hold posts and teach. **PROVISIONAL — NOT CANON:** Habagat joins after Stage 3, because summons and Guest Heroes are not built; their ages, looks and descriptions. No save change.

Choosing a leader (the user answered "yes"): any hero who has joined and has no court duty can lead the army. **This replaces Decision 18C item 2 (Bagwis as the sole commander).** Attributes follow SYS §9 and active skills SYS §11 at level 1: Sugod (Bagwis, Lapu-Lapu), Tuso (Marikit), Daluyong (Habagat). Still without lieutenants, passives, command skills, leveling or stars. **PROVISIONAL — NOT CANON:** Lapu-Lapu's strength, which comes from his provisional rarity. Save format v7.

The four troop types are painted in the same style, replacing the flat drawings. Battles now show both armies as squads of small full-body fighters on a painted battlefield (your side in blue, bandits in red). They only play back the finished battle: 12 fighters stand for a whole squad and fall in proportion to its losses. No battle rule changed. **PROVISIONAL — NOT CANON:** all of these looks. The kingdom screen is now a painted river valley with ten separate painted buildings; each opens its own building sheet, an unbuilt one shows as an empty plot, and a Campaign sign leads to the campaign. The campaign map is a painted river with four places to tap: a landing, a watchtower ford, a raiders' camp and their stronghold. These places are illustration only; no stage names or rules were added. The twelve petitioners now have portraits, and each heir has one that changes with age. **PROVISIONAL — NOT CANON:** their looks. For the cultural review: the heirs' high collars may read as Chinese dress.

Hero leveling (the user answered "yes"), after SYS §10: XP curve 40 x L^1.5, level limit min(50, 5 x KL), 100 XP per Small Aral, and 50 + 20 x stage XP to the leader on a first win. Levels raise attributes, army size and court posts by the existing SYS §9, §13 and §15 formulas. **PROVISIONAL — NOT CANON:** XP above the limit is kept and counts after the next Bahay-Hari upgrade; the army limit is rounded down to whole troops; older saves give the present leader the XP of stages already won. Not built: stars, command skills (L20), and skill upgrades. First wins and their Aral come to 1,400 XP, enough for level 6; repeat wins (below) give more. Save format v8.

Daily repeat rewards and Sweep (the user answered "yes"), after SYS §17 and §27 (Decision 2): 10 rewarded repeat wins a day, up to 20 saved, reset at 04:00 in the time zone fixed for the game; 40% resources and 25% hero XP; Sweep for three-star stages. Repeat XP keeps its exact value, which can end in a half. There is no trusted time, so time away credits one reset at most. **PROVISIONAL — NOT CANON:** waking the game after more than 10 minutes counts as a launch for that limit; older saves fix the time zone when they are upgraded, and start with 10. Not built: Ruler XP, repeat item drops (undecided), sweeping several times at once, the online clock check. Save format v9.

Passive skills (the user answered "yes"), as in SYS §11: from hero level 10 the leader's class skill works in every round, at skill level 1. Tapang (Bagwis, Lapu-Lapu), Mapanuri (Marikit), Bihasa (Habagat). No new values and no save change.

Lieutenants (the user answered "yes"), after SYS §10, §11, §15 and §16: up to two heroes beside the leader, adding half of their attributes and half of their passive skill, and earning the same battle XP. Only the leader's Pamumuno raises the army limit. **PROVISIONAL — NOT CANON:** both places are open from the start; a lieutenant with a court duty stays chosen but does not fight; a lieutenant who takes command changes places with the leader. Save format v10.

Second consort (the user answered "yes"): Ligaya, 28, water-keeper from the Hagdanan Highlands, whose specialty is Palay (Bible §6), so +5% Palay (SYS §23). She has her own six scenes. The player may have more than one consort; each woman's last scene says that the two have talked and agree. **PROVISIONAL — NOT CANON:** her name, age, look and story; arrival after Stage 2; her aptitudes (70/45/50); with several consorts, each new heir is the child of the one with the fewest children. The Hagdanan culture is inspired by the Cordillera, so she needs cultural review. Save format v11.

Stage 5 and the first boss (the user answered "yes" to more campaign stages; extends Decision 18C, which stopped at Stage 4). Built from SYS §17-18 and Bible §19: 220 troops, strength 1.20, attributes x1.3, HP x1.25, one Active skill, 10 Panawagan Tokens on the first win. **PROVISIONAL — NOT CANON:** the skill (Daluyong, level 1, scale 1), the chief's name Baha, his look and his words. The Dakila equipment drop waits for equipment. On the map the boss has the fort, and Stage 4 moved to the landing below it. Save format v12.

Chapter 2, Limang Tubig, Stages 6-10 (the user answered "yes"). Built from SYS §17-18 and Bible §19: Kingdom Level 3 gate, troops, strength, mix 15/35/30/20, boss multipliers, 10 tokens. Each stage tells of meeting one of the five regions. **PROVISIONAL — NOT CANON:** the captain's name Silim, her look and words; her skill (Tuso, level 1, scale 1); the five short scenes, which need cultural review. Not built: choosing the first alliance (needs Diplomacy). Measured: the boss needs about Kingdom Level 5 with level 9-12 heroes, as in Decision 3. Save format v13.

### Summoned heroes and Panawagan (PROVISIONAL — NOT CANON where marked)

- Six heroes join only by summoning (six more since, see the last note of this section): Alon and Lagud (Bible §14), Rajah Sulayman, Lakandula, Gabriela Silang and Sultan Kudarat (§2).
- From SYS §8: one token per summon, 60/28/10/2%, Dakila or better within 20, Alamat within 80, one free choice after 120, 10 Alaala Fragments for a copy. No paid summons.
- PROVISIONAL: the classes and rarities of the four historical heroes; story heroes (Bagwis, Lapu-Lapu, Marikit, Habagat) are not in the summoning pool; up to 10 summons at once; the 5 Ruler XP per summon waits for Ruler Level.
- Summons use their own saved seed, so reloading cannot change the result. Save version 14.
- Historical heroes show their record apart from what is imagined, use only their own title, never speak invented words, and are never consorts. The history texts and portraits need consultant review before public release, above all Sultan Kudarat.

### Hero stars and daily missions (PROVISIONAL — NOT CANON where marked)

- Stars follow SYS §9–10: 10/20/40/80 Fragments, +10% to every attribute per star, at most 5.
- PROVISIONAL deviation: SYS §4 and §22 suggest Fragments belong to one hero each. The game keeps one shared count, so any hero can use any Fragments; otherwise the story heroes, who are never summoned, could not gain stars.
- Daily missions follow SYS §24 and Decision 15: from Kingdom 2, five missions a day, 20 points each, chests at 20/40/60/80/100, 04:00 reset on the repeat-reward day index, owed rewards given once at the reset.
- Only the seven missions whose systems exist are in the pool (harvest, upgrade, train, win, petition, Aral, summon). The other five waited; equipment and expeditions have joined the pool since. Trade, envoys and gifts have now joined too, so all twelve can be drawn.
- Medium and Large Aral work. Perlas are counted but have no use yet. The 30 Ruler XP per mission waits for Ruler Level. Weekly missions and the login calendar came later (below).
- Save version 15.

### Skill levels and command skills (PROVISIONAL — NOT CANON where marked)

- From SYS §11: levels 1–5 for 5/10/20/40 Husay Tokens, +15% of the base per level; the command skill opens at hero level 20 and works only for the leader.
- Built: Pangunguna (army attack +5%), Hangin (first-round damage ×1.15), Estratehiya (formation bonuses ×1.5, penalties unchanged). All scale with rarity and skill level.
- Armas works since equipment was built (below). Pagpapala and Gamot wait for a Babaylan hero and for Gamot's restore rules.
- PROVISIONAL: a skill must be open before it can be raised.
- Husay Tokens come only from mission chests (2 a day), which Phase 1A already measured as far below demand.
- Save version 16.

### Equipment (PROVISIONAL — NOT CANON where marked)

- From SYS §12: four places, three rarities, craft levels and costs, +12% per level to level 10, improvement costs, first-win drops of 30% Karaniwan and 8% Bihira. From SYS §13: a hero at the Pandayan lowers craft (not improvement) costs. From SYS §24: the "craft or enhance" mission.
- Equipment is added after stars. Armas multiplies it by 1.10 (scaled by rarity and skill level) for the leader only.
- PROVISIONAL: the minor attribute is drawn from the four that are not the main one; one drop roll per first win, with the place drawn evenly; improving needs a Pandayan; the store holds 100 items; discarding gives nothing back.
- Not built: Dakila items from bosses, because SYS §12 names no chance; drops on repeat wins, which SYS §17 leaves open.
- The twelve pictures are ordinary craft objects with no sacred meaning intended; include them in the cultural review.
- Save version 17.

### Ships and voyages (PROVISIONAL — NOT CANON where marked)

- From SYS §22: both ships, the three destinations, rewards, success formula, seasons, wear, 30% salvage, repair price and voyage places. From SYS §24: the expedition mission, counted when a ship leaves.
- Chance and result are fixed at departure, so reloading cannot change them. A captain can hold no other duty until the ship is welcomed home.
- PROVISIONAL: the season clock counts from 1970-01-01 UTC and begins with Amihan; one ship is built at a time, beside the kingdom's builder; the harbor holds 4 ships; a ship needs 30 condition to sail; repairs are complete and instant; salvage rounds down, so a single Aral is lost; the Open Sea's "40%" covers the token and the Fragments together; Fragments join the shared count.
- Not built: Ruler XP for expeditions (waits for Ruler Level), and Husay from expeditions, which SYS §4 lists as a source but SYS §22 gives no amount for.
- The ship paintings need the cultural review: the karakoa above all, because its look is known mostly from colonial-era descriptions.
- Save version 18.

### Neighbors and trade (PROVISIONAL — NOT CANON where marked)

- From SYS §19: Ugnayan, status ranges, gifts, envoys, festivals, the +15 daily limit and the slow cooling above +40. From SYS §21: traders, rates, limits and the 1.10 maximum. From SYS §23: an adult heir can serve as Envoy. From SYS §24: the last three daily missions.
- PROVISIONAL: days follow the daily reset; an envoy's Ugnayan counts on the day they are welcomed home; a gift that could add nothing is refused; half points round down; gifts are Ginto only, so only Ilaya gets the ×1.5; trade counts as contact; a trade that would overflow storage is refused; the best rested trader is used by itself.
- Heroes from history belong to no invented people, so only the original heroes get the +2 for an envoy at home.
- Founding Traditions came later; see below. Not built: Ugnayan from judgments (petitions name no people). Alliances came later; see below.
- SYS §21 still asks for an economy simulation of trade. It has not been done.
- The five paintings and the texts about each people need the cultural review.
- Save version 19.

### Alliances (PROVISIONAL — NOT CANON where marked)

- From SYS §19 and §8: requests (+10 for help, −8 for a refusal), a pact at 50 Ugnayan for 150 Dangal after a trial, a Guest Hero for 150 Dangal, and 100 troops in each battle. The Kasultanan has a trial for each of its three houses and needs two of them.
- PROVISIONAL: every request and trial, its cost and its words; one request a day from a friendly people, which passes without loss if it is not answered; one ally in each battle, on top of the army limit; losses of each troop type are shared by numbers, and the ally's part costs nothing; each people's troop type (from the Bible's troop flavor); a pact rests while Ugnayan is below 50.
- Salihah (Bible H14, Pantas) and Agum (H17, Mandaragat) join the game as Karaniwan heroes, because two peoples had no hero to send. They can also be summoned, so each of the four Karaniwan heroes now comes half as often. PROVISIONAL: their ages, looks and words.
- Ilaya has no Guest Hero: Bagwis and Marikit, its only Karaniwan and Bihira heroes, join for free.
- SYS §19's "+5% faction-specialty trade" for allies is left out because it could never be felt: at 50 Ugnayan the rate is already at the 1.10 maximum of SYS §21.
- Not built: marriage pacts (SYS §23).
- Salihah's portrait, the three houses and all request texts need the cultural review.
- Save version 20.

### Chapter 3, Ang Dilim (PROVISIONAL — NOT CANON where marked)

- From SYS §17–18 and Bible §19: Stages 11–15, the Kingdom Level 5 gate, troops, strength, mix 25/25/25/25, boss multipliers, 10 tokens; famine, fear of an omen, two choices on rationing and aid, sabotage traced to the coalition, and an admiral as the boss.
- PROVISIONAL: the five scenes; the admiral's name Laho, his look and words; his skill (Hasik, level 1, scale 1); both choices, their options and every amount. A choice comes after Stage 11 and after Stage 14, is made once, and never blocks the next stage. Its Ugnayan does not count toward the daily limit.
- The eclipse scene treats the elders' customs with respect: the danger is the people paid to spread fear, not the belief. It needs the cultural review.
- Measured with rank 1 troops, no gear and first-level skills: Stages 11–14 need about Kingdom Level 5–7; Laho needs about Kingdom Level 8 with level 40 heroes, or Level 10 with level 30 heroes. With one ally, two-star heroes and level 4 skills he falls at Kingdom Level 6–7. The automatic test player, who uses none of these, wins Stage 14 on day 14 and Stage 15 on day 97. His choice of skill hardly matters. Troop ranks came later; see below.
- Save version 21.

### Troop ranks (PROVISIONAL — NOT CANON where marked)

- From SYS §14 (tiers) and Decision 4: rank 2 at Sanayan 4 (stats ×1.6, cost ×2, time ×1.5), rank 3 at Sanayan 7 (×2.5, ×3.5, ×2). Upkeep is the same for every rank. The game calls a tier a "rank".
- PROVISIONAL: troops can be trained again into a higher rank for the difference in cost and time (SYS has no such path; Decision 9 lists it as undefined). They leave the army until they are done. Costs are whole numbers, rounded up.
- PROVISIONAL: the player chooses numbers by troop type and the highest ranks march first; a group of mixed ranks fights at its average strength; losses and wounded fall on every rank by its numbers. Troops from an ally are rank 1 (SYS §19), and the enemy has no ranks: its strength comes from SYS §18.
- Measured: the automatic test player now wins Stage 15 on day 16 instead of day 97.
- Save version 22.

### Chapter 4 and the endings (PROVISIONAL — NOT CANON where marked)

- From SYS §17–19 and Bible §19: Stages 16–20, the Kingdom Level 7 gate, troops, strength, mix 20/30/20/30, boss multipliers, 10 tokens; the Council at Limang Ilog, its defense, Tuklaw the former harbor-master; three endings by the number of allies (3 or more, 1–2, none).
- The two documents differ about *Hari by Arms*: the Bible names a Dangal penalty, SYS §19 says the endings are only narrative. The game follows SYS: no ending changes any number. **To confirm.**
- PROVISIONAL: the scenes, Tuklaw's look and words, and his skill (Sugod, level 1, scale 1). After Stage 20 the player calls the Council when ready, once, and is told what the number of allies would mean, so there is time to win more. The ending can be read again, and the title shows in the throne room.
- Measured: the automatic test player, with no allies, equipment or skill upgrades, wins Stage 16 on day 18 and Stage 20 on day 50.
- Save version 23.

### Accounts and online saves

**Changed by the project owner:** the game is an online game. This replaces "offline-first" and "no backend in the MVP" (Decision 16F) for accounts and saves. Supabase was approved as the server. No library was added.

- Players sign in with an email and password. One kingdom for each account, stored by the server and opened on any device. `supabase/setup.sql` holds the table and its rules: players reach only their own kingdom, through three functions.
- Until the project address is set in `src/platform/web/online-config.ts`, the game runs without accounts, as before.
- PROVISIONAL — NOT CANON: a kingdom is sent at most every 20 seconds and when the game is hidden; a lost connection does not stop play, and the progress is sent later; opening the kingdom on a second device stops the first; the server's time corrects a device clock that is more than 30 seconds wrong; passwords have at least 8 characters.
- The kingdom played on a device before accounts moves into the first account used there. If that account already has one, the player chooses. The old copy is left on the device.
- Password reset: a link is sent by email and opens a page for choosing a new password; other devices are then signed out. It needs an email service connected to Supabase.
- Not done: other ways to sign in. The privacy text needs a contact address and a legal check before public release.

### Player ranking

Approved by the project owner. `supabase/ranking.sql` holds the server's part; a test keeps its numbers equal to the game's rules.

- PROVISIONAL — NOT CANON: joining is optional. Rulers are ordered by Kingdom Level, then stages won, then stars, then who got there first. The list shows the best 50. Names have 3 to 16 letters, are unique, and a short list of words is refused. The project owner can hide a name.
- The server scores the saved kingdom itself. A kingdom gets no place if its levels or stages break the rules, or if its building work needs more time than the account has existed plus one day. Its save is still kept.
- This stops impossible kingdoms, not careful cheating: resources, heroes and battle results are not checked. Rewards for ranking, or battles between players, need the server to run the game's rules itself.

### The Arena: battles between players

Approved by the project owner. This opens part of the multiplayer that SYS §29 kept for later. `supabase/arena.sql` holds the limits and points, and the server function `arena` runs the battles with the game's own rules (`npm run build:arena` makes the file to paste into Supabase). It must be built and pasted again whenever the battle rules or the kind of save change.

- The server takes both armies from what it has stored, and players send only their choice of troops and formation. The defender wins a tie (Decision 23).
- PROVISIONAL — NOT CANON: nobody loses troops or resources; only ranked kingdoms take part; a defending army keeps the strength it had when it was chosen; three rulers are offered, at most 3 Kingdom Levels away; 5 battles a day, one against each ruler; a day begins at 04:00 Philippine time; everyone starts each month at 1,000 points; a win gives 5 to 40 points and a defeat costs up to 20, by the difference in points, and the defender gains or loses up to 20; the titles Champion, Master and Veteran of the Arena.
- A careful forgery within the limits of its Kingdom Level is not caught, so the Arena gives no resources or heroes.

### Weekly missions and the login calendar

Approved by the project owner. Save schema v24. Built from SYS §24: win 15 battles, complete 10 expeditions, raise any Ugnayan by 20, each for 1 Panawagan Token and 100 Dangal; a seven-day calendar that pauses on a missed day, with 1 Panawagan on Day 7. The pages are Daily, Weekly and Login (UI §19).

- PROVISIONAL — NOT CANON, as SYS §24 leaves these open: a week begins on Monday at 04:00 on the daily-mission day index; finished weekly missions are paid when the new week begins if the player forgot to claim; battles open at Kingdom 2, expeditions with Pantalan, Ugnayan at Kingdom 3.
- PROVISIONAL — NOT CANON: repeat wins count and Arena battles do not; an expedition counts when the ship is welcomed home, even after a failed voyage; Ugnayan is what was gained this week with the best single people, so later losses do not lower it.
- PROVISIONAL — NOT CANON: the gifts of Days 1 to 6 (200 Ginto, 300 Palay, 1 Medium Aral, 200 Kahoy, 2 Husay, 1 Large Aral), and the calendar begins again after Day 7. They are small because Decision 12 allows no login requirement. Nothing can be had only from the calendar.

### Living scenes and game look (PROVISIONAL — NOT CANON)
Presentation only; no rule, price, reward or save changed. `src/ui/live/` draws the paintings with depth, breathing, firelight and particles in its own small WebGL code (no new dependency). Without WebGL the still paintings show; with reduced motion nothing moves.
- Chosen here, to be confirmed: the opening scene (a ruler, a fleet and a moon serpent; the serpent is not named), the painted icons and gold frames, the title typeface Cinzel (SIL Open Font License, a Roman-style face), the army leader and one consort standing before the throne, hero light colours by rarity, and all effects in battle and when calling heroes.
- Sound is synthesised in the browser: bronze gongs, drums, a fire and random five-note phrases. It copies no real ensemble or piece and needs a cultural review. The on/off setting is kept in the browser, not in the save.

### Bigger battles (PROVISIONAL — NOT CANON)
Presentation only; the battle is decided before it is shown. Squads are drawn as 8 larger fighters. Chapter bosses and Arena rivals get an entrance of 3.2 s that can be skipped. The four active skills each have one effect, shared by every hero of the class: Sugod fire, Daluyong a wave, Tuso smoke and false lights, Hasik a shield of light with sprouting rice. A skill is shown for 2 s instead of 1 s.

### Family: four consorts, bonds, evenings out, gifts and home (PROVISIONAL — NOT CANON)
Approved by the user: Mayumi (29, Dagat-Pulo, shipwright) and Sinag (31, Amihan Coast, weaver and trader), dates, gifts, bond levels and family moments. Save v25. Chosen here, not canon:
- Mayumi comes after Stage 6 and Sinag after Stage 9. Each has six scenes; as consort +5% Kahoy or Dangal (SYS §23, Bible §6 specialty). Heir aptitudes 45/65/55 and 60/35/70.
- Ten bond levels (0, 60, 140, 240, 360, 500, 660, 840, 1040, 1260 points). Each level above the first adds 0.5 points to her +5%, up to +9.5%. A scene gives 20, a meal 8, an evening 12/20/30, a gift 7/14/24. Old saves count the scenes and meals already shared.
- Evenings out every 20 h after two scenes: boat ride (60 Ginto), night market (level 2, 120 Ginto), festival dance (level 4, 200 Palay, 100 Ginto). Two different evenings in each place for each woman.
- Six gifts, one every 20 h. Each woman has one favorite and two she likes; stories and evenings hint at them.
- Private talks at levels 3, 6 and 9 (+20 Dangal). Festival clothes at level 5: only a look, and free.
- Eight moments at home, one every 44 h, once there is a consort. Some raise an heir's aptitude by 1 (at most 100).
- "Mayumi" is no longer offered as an heir's name. Heirs who already have it keep it.
- Festival clothes, coastal weaving patterns, jasmine and the festival dance need cultural review before public release.

### Hard mode, the Endless Watchtower, rematches and Pista ng Ani (save v26)

PROVISIONAL — NOT CANON: every number, name and text here. Values are in `src/content/game/challenges.ts` and `festival.ts`.

- **Hard mode:** the 20 stages with 1.15× troops and 1.25× strength, one rule for each stage (fewer troops, leader alone, enemy in Pader, enemy in Sibat, or win within 5 rounds). A chapter opens when its story is won. Losses are real. First win: twice the story's resources and XP, Husay, Aral and a token; later wins use the shared repeat allowance.
- **Endless Watchtower:** opens after Stage 5. Uses the campaign's own growth, 0.6 of a stage for each floor, up to floor 200. Every fifth floor has the "shadow" of a story boss. No losses. Five defeats a day are allowed, shared with rematches; wins cost nothing.
- **Rematches:** each beaten boss returns once a week, 8% stronger after every defeat (at most 25 times). Told as a friendly fight, because the story ends with the bosses giving up; so nobody is hurt.
- **Watchtower ranking:** `supabase/ranking.sql` reads the floor from the save and refuses floors above 20 + 10 × Kingdom Level. It cannot tell a careful forgery from an honest climb.
- **Pista ng Ani (SYS §25):** one week in four, Monday to Sunday, first on 21 December 2026. Marks: 1 for 100 Palay (at most 40 a day), 10 for each Hatol, 10 for each family gift and for one gift a day to each people. The decree (+25% Palay) opens at 50 marks earned. Market: Aral, Husay, five tokens in all, and a banner for the throne room. Marks left at the end become Ginto 1:1. No heroes are sold.
- The banner's rice pattern and the tower's design need the cultural review before a public release.

Six more heroes (the user asked for all missing heroes of §2, each with their own skills): Rajah Humabon, Diego Silang, Lam-ang, Humadapnon, Labaw Donggon and Bernardo Carpio. Save v27.
- They join only by summoning, at the unchanged SYS §8 rates. More heroes now share each rarity's chance, so any single one is rarer: for example, Sultan Kudarat is now half of the 2% Alamat chance.
- PROVISIONAL - NOT CANON: their classes and rarities (Humabon Pantas/Bihira, Diego Silang Mandirigma/Dakila, Lam-ang Mandirigma/Bihira, Humadapnon Mandaragat/Dakila, Labaw Donggon Mandirigma/Alamat, Bernardo Carpio Panday/Dakila).
- PROVISIONAL - NOT CANON: signatures. Each of the 14 heroes who can be called has one trait of their own beside the class skills. Leading: larger army (Salihah 3%, Sulayman 5%, Diego Silang 8%), more fallen troops only wounded (Lam-ang 20 points, Kudarat 25), better fighting (Gabriela 4%, Labaw Donggon 6%). As captain: shorter voyages (Alon 5%, Humadapnon 15%). As long as they are in the court, added together: trade (Agum 2%, Humabon 3%, Lakandula 4%, never above the best rate) and building time (Lagud 2%, Bernardo Carpio 6%). Names, kinds and values are choices of this phase, not of any epic or record.
- Hero pages keep history, the tale people tell, and what the game made up in separate panels. The epic heroes, and the use of the Hinilawod of the Panay Bukidnon, need cultural review before a public release. All portraits are interpretations.
- PROVISIONAL - NOT CANON: heirs and their future (save version 28). Journeys: from youth to the rice fields, the watch house and the market (4 hours); adults also to the high terraces, the coast and the islands (8 hours). Each costs supplies, ends in one of two short stories with a choice, and gives one point in one aptitude, respect and sometimes supplies. No journey can go badly wrong. A tutor's lessons stop while an heir travels.
- Respect earns titles at 6, 20, 45 and 80. Border battles: only adults lead, with up to 60 troops + Digma + 20 for each title, once in 20 hours for each heir; raiders start at 70 and grow 4.5% each time, up to battle 100. Heroes stay at home. Fallen troops are lost or wounded as in the campaign; heirs are never hurt.
- Succession: the player may name one adult heir with a title, and may change it at any time. The successor stands in the throne room and adds 1% for each title to everything the kingdom produces. Sons and daughters are equal in all of this.
- PROVISIONAL - NOT CANON: five heroes in a battle (save version 29). Asked for by the user ("have heroes per troops as the leader with special skills, maybe 5 heroes per campaign"); it takes the place of the two lieutenants of SYS §15. One hero commands the army as before. One hero can stand in front of each kind of troops: two places from the start, the third at Kingdom 3 and the fourth at Kingdom 5.
- A troop hero gives their full attributes to their own troops only (lieutenants gave half to everyone). Their passive skill works fully for the troops it suits, and half when they lead others. Each has a named special skill of one of four kinds: Charge (their troops attack 40% harder), Guard (they take 35% less damage), Break (enemy defense 12% lower) or Daze (enemy attacks 10% weaker), before rarity and skill level. It comes in round 1 for Mamamana, 2 for Bantay, 3 for Talim and 4 for Sagwan, and again every fourth round. It rises with the active skill.
- Balance, measured over all chapters: two troop heroes need about as many troops as two lieutenants did, and four need about 8% fewer. The enemy table of SYS §18 is unchanged. Older saves keep their two heroes, each in front of the troops that suit them. Armies stored in the Arena before this still fight as they were.
- Hero pages have four parts (Grow, Skills, Gear, Story) and arrows to the next hero.
- PROVISIONAL - NOT CANON: the capital. The Kingdom screen is one wide painted city, swiped left and right (or with the arrows at its edges). Looks only; no rule or number changed. Buildings have three looks: levels 1 to 3, 4 to 6, and 7 up. The Family house, Heroes' hall, Market (neighbors), Arena (online) and Watchtower (once open) stand in the city as doors to those screens. More townspeople walk the roads as the Kingdom Level rises. Dawn, dusk and night follow the player's own clock.
- PROVISIONAL - NOT CANON: the steward, Masinop, an original character. She lists what waits for the ruler and good uses of what the kingdom has; every line opens the right screen. She does nothing by herself and gives no reward. The bag shows everything owned. No rule, number or save changed.
- PROVISIONAL - NOT CANON: walks through town (save version 30), asked for by the user: "walk the streets and tap houses to meet someone new each time, with small stories and gifts, using energy that refills". From Kingdom 2 the king has up to 5 walks; one comes back every 2 hours. Three of ten original townspeople are in the streets at a time, always those he knows least. Each tells three short stories with two choices, one of them always free. Resource gifts and costs grow with the Kingdom Level; Dangal (2 to 5) and Small Aral (1) do not. After the third story a person becomes a friend and gives one larger gift, once: Aral, 3 Husay Tokens or 1 Panawagan Token. Then the stories begin again. All ten friends together give 3 Panawagan Tokens, 9 Husay Tokens and 5 Aral. No walks are sold.
- PROVISIONAL - NOT CANON: letters (save version 31), asked for by the user as "messages with gifts". 23 letters come by themselves when something has happened: a Kingdom Level, a campaign stage, a hero who joined, a first talk with a consort, or a wedding. Each keeps one gift until it is opened, and gifts are items only, so a full storehouse loses nothing. From the first friend made in town on, one friend a day sends a short note with 1 Small Aral. All letters together give 5 Panawagan Tokens, 13 Husay Tokens and 17 Aral. Only original characters write; historical and epic heroes never do. The list also shows attacks on the player's Arena army, read from the server and never stored. No letter sells anything.
- PROVISIONAL - NOT CANON: weapons of the heroes (save version 32), asked for by the user: one special weapon per hero to forge. 18 weapons, all with names made up for this game, also those of the heroes of history and legend. A weapon has 10 levels and cannot be of a higher level than the Pandayan. Each level adds 2 to both main attributes of the hero's class and 3% to the strength of the hero's own special skill. Forging costs 5 Bakal-Bituin (star iron) and the next levels 2, 3, 4, 6, 8, 10, 12, 15 and 20 (85 in all), with 40 Bakal and 40 Ginto times the level. Star iron comes only from playing: 5 in a letter at Kingdom 4, 2 a day (missions, 80 points), 3 for each weekly mission, 2 for each hard stage (5 for a boss), 1 at every fifth watchtower floor (3 at every tenth), and 4 for each weekly boss rematch. Rewards already claimed before this version are not paid again. Weapons cannot be lost, sold or moved to another hero.

### Hero outfits (first six)
`PROVISIONAL — NOT CANON`. Six heroes have a second painted outfit: Bagwis (level 20), Lapu-Lapu (weapon level 3), Marikit (3 friends in town), Habagat (campaign Stage 10), Gabriela Silang (3 hard stages), Labaw Donggon (watchtower floor 20). Names, conditions and paintings are invented for this game. Outfits are earned by playing only, are never sold, and give no strength. Save schema 33 keeps only the choice of clothes. The portraits of historical people and epic heroes are an artist's idea and need cultural review before public release.

### Six more heroes (save version 34)
`PROVISIONAL — NOT CANON` (classes, rarities, traits, ages, looks, words and weapon names). Francisco Dagohoy (Mandirigma, Dakila), Princess Urduja (Mandaragat, Dakila) and Aliguyon (Mandirigma, Bihira) join beside three heroes of Bible §14: Nurjana (H16, Panday, Alamat), Taray (H18, Panday, Bihira) and Anwar (H15, Mandaragat, Karaniwan). All six can be called at the unchanged SYS §8 rates, so each single hero of a rarity comes less often. Taray and Anwar can also come as Guest Heroes, after Agum and Salihah. The Babaylan heroes still wait for the Gamot skill, and Sinag (H03) is a consort in this game. The page of Urduja says that many historians doubt she lived. Aliguyon belongs to the living Hudhud tradition of the Ifugao: he and Dagohoy need cultural review before public release. Anwar's painting shows water hyacinth, a plant that came to the Philippines much later; repaint it at art lock.

### Family update, step 1 (save v35) — PROVISIONAL — NOT CANON

The user asked for "more women to meet", "her skills and hero", and "rooms and titles", in ancient Filipino style. Chosen by Claude, to be confirmed:

- **Himig (28, singer) and Sidlak (32, teacher of blade and stick)** are original adults who live in the capital. Himig is in the streets once the king has 1 friend in town, Sidlak once he has 3 (and Himig has come to court). Each of 3 talks takes one walk. After the last she comes to court by her own choice; her story, meals, evenings out, gifts and private talks then follow the same rules as for the other four. Bonuses: Himig Palay and Kahoy +3% each, Sidlak Bakal +5%.
- **Behind a hero:** a consort, or a friend who stays, stands behind one hero; a hero has at most one. Her first attribute +3%, +1% for each bond level above the first; her second attribute gets half. Not applied to equipment. Hiyas Pamumuno/Talino, Ligaya Tatag/Lakas, Mayumi Liksi/Tatag, Sinag Talino/Liksi, Himig Pamumuno/Liksi, Sidlak Lakas/Liksi.
- **Room:** bond level 2, 400 Kahoy and 200 Ginto; meals give 6 more bond. **Title:** bond level 4, 500 Ginto and 40 Dangal; her bonus +1%, her help to a hero +2%.
- **Titles** are plain descriptions of her work in Filipino (Tagapag-ingat ng Daungan, Tagapangalaga ng Tubig, Punong Manggagawa ng Bangka, Punong Manghahabi, Tinig ng Bayan, Guro ng Sandata). No historical or ethnic rank (such as Dayang, Bai or Hara) is used. Titles do not rank the women against each other. The wording needs the same cultural review as everything else.
- Step 2 (an heir marries another player's heir) is not built.

### Heir marriages between players (no new save version) — PROVISIONAL — NOT CANON
- Grown, named heirs (14 days) of two players may marry. Four yeses: both players choose it, and each heir says yes only to someone with 55 or more in the aptitude the heir is weakest in. The heirs stay at home; nothing is paid for a match, and it cannot be undone.
- Opt-in for each heir, and only for rulers in the ranking. Others see the heir's name, title, aptitudes and the ruler name; never an email or account id.
- One open question per heir, open for 3 days; after a "no" that family is not asked again for 7 days. One marriage per heir.
- Bonus by what the other heir is best at: Pamamahala +4% Palay and Kahoy, Digma +4% Bakal and Dangal, Kalakalan +4% Ginto and taxes. Presents once: 300 Ginto, 300 Palay, 50 Dangal.
- The server (`supabase/marriage.sql`) reads heirs from the stored kingdom and keeps the marriages. The kingdom stores an optional `spouse` on the heir, so older saves and the running Arena function stay valid. The server cannot prove how an heir's aptitudes were earned, which is why the bonus is small.
- Wedding words avoid any real people's rite; the pavilion art needs the same cultural review as the rest.

### Samahan: alliances of players (no new save version) — PROVISIONAL — NOT CANON
- Called "samahan" so that it is not confused with alliances with the game's own peoples. Up to 20 ranked rulers; founding needs Kingdom 2. The founder picks a name, one of 6 colors and 6 signs, and whether anyone may join or the chief decides. No chat and no free text besides the name.
- Help: up to 5 members each take 3% of a building's work (at most 15%). The ranking check now allows for builder heroes and helpers ("fastest": 0.65 of the normal time).
- Weekly giant, from Monday 04:00 Manila time, in turns: Batong Likod (crocodile), Inang Pugita (octopus), Haring Pangil (wild boar). Original storybook beasts, not spirits; they are driven home, never killed. Their names and tales need the same cultural review as the rest.
- Two battles a day for each ruler, fought by the server function `arena` with the stored army. Nobody is hurt. Health 60,000 at level 1, x1.35 for each level; +1 level after a win, -1 if less than half was done.
- A reward for each quarter of its health, for every member who fought that week; resources +10% for each level. The kingdom stores `giants` (weeks and rewards taken) and `builder.helped`, both optional, so older saves stay valid.
- Server: `supabase/samahan.sql`, a changed `check_kingdom` in `supabase/ranking.sql`, and the rebuilt `arena` function.

### Thirty heroes (save version 36)
`PROVISIONAL — NOT CANON` (classes, rarities, traits, ages, looks, words and weapon names). Agustin Sumuroy (Mandaragat, Dakila), Magat Salamat (Pantas, Bihira), Prince Bantugan (Mandirigma, Alamat) and Handyong (Panday, Dakila) join beside two heroes of Bible §14: Tambuli (H07, Mandirigma, Dakila) and Naimas (H19, Pantas, Bihira), who are both women here. The SYS §8 rates are unchanged, so each single hero of a rarity comes less often. Naimas can also come as a Guest Hero of Amihan. Bantugan and the Darangen need review by Maranao culture bearers, and Handyong by Bicol ones, before a public release. The Babaylan heroes still wait for the Gamot skill.

### Six more outfits (no new save version)
`PROVISIONAL — NOT CANON`. Alon (level 15), Aliguyon (5 friends in town), Tambuli (weapon level 4), Princess Urduja (campaign Stage 20), Sultan Kudarat (6 hard stages) and Prince Bantugan (3 stars) have a second painted outfit, under the same rules as the first six: earned by playing, never sold, no strength. The paintings of historical and epic figures need the same cultural review.

### Animal companions (no new save version)
`PROVISIONAL — NOT CANON` (names, tales and every number). Tiyaga the carabao (Kingdom Level 2, Tatag), Tilaok the wild rooster (Level 4, Lakas) and Mulat the tarsier (Level 6, Talino) come to the king on their own and live without cages or ropes. One meal (30 Palay x level) and one game a day; ten levels in at least 45 days; grown up from level 5. An animal walks beside one hero and adds 2 x its level to one attribute, and stands beside the leader before a boss battle. Animals never fight, are never hurt, sold or won in a draw; the rooster is never used for cockfights. The save keeps an optional `companions`, so older saves stay valid. Added later at the user's request: Pilyo the pilandok or mouse-deer (Level 7, Liksi), Payapa the pawikan or sea turtle (Level 8, Tatag) and Tanaw the Philippine eagle (Level 9, Pamumuno), under the same rules; all six have a young and a grown picture. A garden building is planned.

### Unknown islands (no new save version)
`PROVISIONAL — NOT CANON` (islands, people, tales and every number; all are made up). Three islands of 5 x 7 places under mist: Alitaptap (Kingdom Level 3), Kulog (5) and Gumagalaw (7). Each new place costs one baon (at most 8; one comes back every 45 minutes) and must touch a place that is done. A guide, any hero of the court, goes ahead. Places hold paths, finds, tales, battles and a chief. Each tale has a way that needs an attribute of the guide (28, 40 or 56) and a way for everyone. Nothing depends on luck, and hidden places say nothing about themselves. Battles use the enemies of campaign stages 6-20 with the island's own people; nobody is hurt, and a defeat costs one baon. A wholly explored island gives one more reward. Chiefs: Kintab, Dagundong and Sakim, people and not spirits. Gumagalaw is a living turtle, who is never harmed. The save keeps an optional `isles`, so older saves stay valid.

### Samahan wars (PROVISIONAL — NOT CANON)
Two samahan fight for 24 hours, up to twice a week (Monday 04:00, Philippine time). The chief looks for a rival; the server picks one of about the same average Kingdom Level (3 levels apart at most, one more for each hour of waiting), and one not met this week first. Both sides send as many rulers as the smaller side can, 2 to 10, highest levels first; each needs a defending army and a place in the ranking. Everyone attacks 2 different rulers. A win gives 1 star, 2 with half of the strength left, 3 with three quarters; the best attack on each ruler counts. Even stars are decided by the strength left in the best attacks. A war ends early when nobody can attack any more. Gifts go to everyone who attacked at least once, and are better for the winners. The table of the month gives 3 points for a war won and 1 for an even one. Armies are those stored on the server; nobody dies, is captured, or loses resources. Rules: `src/content/game/war.ts`, `src/core/game/war.ts`, `supabase/war.sql`.

### Chapter 5, Ang Unos (save schema 37)
`PROVISIONAL — NOT CANON` (story, people, weather and every number; all are made up). Stages 21–25 open at Kingdom Level 9 after Stage 20. The Council's ending stays at Stage 20 and closes the story of the black sails. Unos rules the Walang-Pampang, farmers whose nineteen islands sank into the sea; they are not meant as any real people, least of all the Sama-Bajau, and this needs cultural review, as do the names. From Stage 20 on, troops grow by 4% and strength by 0.02 for each stage, less than SYS §18: by that formula a ruler with no equipment could not win. **Weather** changes how hard some troops hit, equally on both sides, also in hard mode and rematches. Two choices: the raft town after Stage 23, and a place on the map after Stage 25, which is the end of the chapter. `ranking.sql` and the Arena function must be updated with this version. The pictures of the map, Unos, the battlefield, the rafts and the ending are stand-ins.

### Weekly contests (no new save version)
`PROVISIONAL — NOT CANON` (names, points, chests, prizes and the power formula). Every week, from Monday 04:00, has one of six contests, in turn: Paggawa (making), Puso (heart), Hukbo (army), Bayani (heroes), Lakas (power) and Digma (battle). They open at Kingdom Level 2. Points come only from things the game already has; five chests open at fixed points, and a forgotten chest is given at the end of the week. Power is one number for the whole kingdom and changes no other rule; in its week, every rise of its lasting part (all but the troops) brings as many points, each trained troop brings 1, and losses take none away. Online, ranked rulers also stand in a list of the week (`supabase/contest.sql`), which closes on Monday 04:00 Philippine time; each place has a prize that is taken once, in the week after. Samahan are listed by the points of their members, without a prize. Nothing is sold. The server leaves out impossible scores, but cannot tell a careful forgery from an honest one.

### Outfits for the last 18 heroes (no new save version)
`PROVISIONAL — NOT CANON`. All thirty heroes now have a second painted outfit, under the same rules as the first twelve: earned by playing, never sold, no strength. Names, conditions and paintings are invented for this game. Bernardo Carpio without his chains follows the legend that he will come free one day. The paintings of historical and epic figures need the same cultural review.

### Chapter 6, Bundok Alab (save schema 38)
`PROVISIONAL — NOT CANON` (story, people, names, weather, fire and every number; all are made up). Stages 26–30 open at Kingdom Level 10 after Stage 25. Alipato and the smiths of the mountain take the iron of every coast for one great gong, because they believe that its sound keeps their volcano asleep. The gong is a tool and not a sacred object, there is no spirit in the mountain, and the smiths are not meant as any real people; this needs cultural review. Troops and strength grow as in Chapter 5. New rule: from Stage 28 on, burning stones take a share of both armies at the end of given rounds (5%, 10%, 18%), and a side in Pader loses half of that. Stage 28: rounds 3, 6 and 9; Stage 29 the same; Stage 30: every second round. Stage 30 is built so that shields in a shield wall win where the same number of swords loses. Two choices: `forge` after Stage 28 and `gong` after Stage 30, each with a way that costs nothing.

### Thirty-six heroes (save version 39)
`PROVISIONAL — NOT CANON` (classes, rarities, traits, ages, looks, words and weapon names). Datu Sikatuna (Mandaragat, Bihira), Juan de la Cruz Palaris (Mandirigma, Dakila), Dayang Kalangitan (Pantas, Dakila), Tuwaang (Mandaragat, Alamat) and Agyu (Panday, Dakila) join beside Kuyag of Bible §14 (H11, Mandirigma, Karaniwan), who is a woman here. The SYS §8 rates are unchanged, so each single hero of a rarity comes less often. Kuyag can also come as a Guest Hero of Hagdanan. The page of Kalangitan says that no record from her own time is known. The Tuwaang and Agyu songs belong to living traditions of the Manuvu, Manobo, Bukidnon and other peoples: text and paintings need review by their culture bearers before a public release. Agyu is an ancestor to several of them, so his part in the game needs their consent. Their second outfits came one update later, under the same rules as all the others (earned by playing, never sold, no strength); names, conditions and paintings are invented, and need the same review.

### Ruler Level (save version 40)
The user asked for it ("Build Ruler Level"). Values follow SYS §1: levels 1 to 30, `80 × RL^1.5` XP rounded to the nearest whole number, +0.5% to all production for each level (level 1 included, as in the example of SYS §6), and a second builder at level 10. XP: finished building 10 × new level, first win 40 + 10 × stage, rewarded repeat win or Sweep 10 (none once the daily rewards are used, SYS §17), claimed daily mission 30, successful voyage 20 / 40 / 60, summon 5.
- PROVISIONAL: a gift for each new level (100 Ginto, 3 Small Aral) and a larger one at every fifth (500 Ginto, 3 Panawagan Tokens, 5 Husay). SYS §1 allows no other lasting perk, so gifts are given once. Seven titles and frames, which change nothing but the look.
- PROVISIONAL: older kingdoms get XP for what their save shows: building levels, stages won and summons. Missions, repeat wins and voyages were not recorded. Their gifts wait for them.
- PROVISIONAL: the two builders never work on the same building. A samahan helps the older of the two works.
- The ranking check on the server halves the least building time from level 10. It believes the XP in the save, as it does the rest of what it cannot know.
- Hard mode, the watchtower, the Arena, isles and border battles give no Ruler XP, because SYS §1 does not list them.

### Achievements (save version 41)
The user asked for them ("Build achievements"). SYS §26: 30 in six kinds (6, 6, 6, 4, 4, 4), each once, 100 Ruler XP and an item. Its seven examples are used as written.
- PROVISIONAL: the other 23 goals, every name and the split of the rewards. Together they give 300 Perlas (SYS §26) and 30 Panawagan Tokens (SYS §9), 15 Husay and 50 Dangal.
- PROVISIONAL: a win is any battle that counts for the weekly missions, so not the Arena. A voyage counts when the ship is welcomed home, also after a failure. "Ally" means that a pact was made; it stays reached if Ugnayan falls.
- PROVISIONAL: older kingdoms begin with one win for each stage and hard stage won. Earlier repeat wins and voyages were not recorded. All other goals follow from the save, so older kingdoms can claim them at once.
- Perlas had no use until the shop below.

### Perlas shop (no new save version)
The user asked for it ("Build Perlas shop"). SYS §4 gives Perlas to cosmetics, and SYS §28 allows frames and building looks. Twelve looks: four picture frames, four throne room banners and four town decorations, 2,150 Perlas in all. Bought once, kept for ever, shown or put away freely. They change no strength, time or resource.
- PROVISIONAL: the goods, names, pictures and prices (100 to 300). There is no chance and no time limit. (Packs for real money were added later; see below.)
- PROVISIONAL: the harvest banner and a shop banner hang in the same place, so one takes the place of the other. Both are kept.
- The save part is optional, so older kingdoms and the Arena server do not change.
- Ship flags came later; see below. Not built: convenience goods (SYS names a third builder) and the 50 Perlas that SYS gives a new kingdom.
- The pictures need the same cultural review as the rest.

### Chapter 7, Ang Ligaw na Gubat (save version 42)
The user chose it ("New campaign chapter"). `PROVISIONAL — NOT CANON` (story, people, names, weather, fog and every number; all are made up). Stages 31–35 open at Kingdom Level 10 after Stage 30. The peoples need wood for the boats of the families of the burned mountain, but an old forest leads every woodcutter back to where they started. Ulop, 64, an old pathfinder, turns the signposts to protect a hidden village and the oldest tree. She is a person: no spirit, no curse. The forest people are not meant as any real people; this needs cultural review. Troops and strength grow as in Chapters 5 and 6. New rule: in the first rounds the visiting army hits less hard because of the fog, and in Hanay (a line) it keeps four fifths of what the fog takes. Archers of both sides hit less hard, and Talim harder. Two choices, after Stages 33 and 35, each made once.

### Marilag and Luningning (save version 42)
The user chose it ("More women to meet"). `PROVISIONAL — NOT CANON`. Marilag, 31, a goldsmith, is out in town after five town friends, and Luningning, 29, who reads the stars for sailors, after seven. Both follow every rule of the earlier women: adults, invented, they may say no, and they are never a reward. Each has three talks in town, six scenes, evenings, gifts, a room, a title, a hero skill, letters and festival clothes. The star names and the weaving of Luningning need cultural review.

### Habagat Voyage and ship flags (no new save version)
The user chose it ("Ship flags and sea festival"). SYS §25: +10% success for five days, and rewards of fragments, Perlas and a ship flag.
- PROVISIONAL: it comes every fourth week, Monday to Friday, two weeks away from Pista ng Ani. A ship that leaves in those days brings 10, 35 or 60 points when it is home in the same week, and 40% of them after a failure. Chests at 20, 60, 120, 200 and 320 points: 15 Alaala Fragments, 60 Perlas and the Monsoon flag in all. A forgotten chest is given after the week.
- PROVISIONAL: when the flag is already owned, its chest holds 30 Perlas.
- PROVISIONAL: three more flags in the Perlas shop (100, 140 and 180). Flags change only how ships look.

### Founding traditions (no new save version)
The user chose it ("Founding traditions"). SYS §3: chosen once, a small lasting bonus, tied to one neighbor. PROVISIONAL: +8% to one kind of production (Ilaya Ginto, Dagat-Pulo Kahoy, Hagdanan Palay, Kasultanan Bakal, Amihan Dangal) and +10 Ugnayan with that people. The choice comes after the first battle is won and never blocks the player. Kingdoms that began earlier may also choose once.

### Packs for real money: the shop only, payments not connected (no new save version)
The user asked for it ("I want in app purchases", then "First lets create shop before that"). This changes "no real-money purchases" above; SYS §28 allows it after the MVP and its limits are kept: no strength, no chance, no countdown, no pop-ups in battle.
- PROVISIONAL: Perlas packs of 100 for ₱49, 330 for ₱149 and 720 for ₱299. The supporter set, once, for ₱199: 250 Perlas, the Araw frame and the Araw ship flag. These two looks come only with the set; they change no strength.
- PROVISIONAL: a spending limit of ₱300, ₱1,000 or ₱2,500 for 30 days (₱1,000 at first), a purchase history, and a question before each payment: 18 or older, or a parent or guardian agrees.
- The public game shows the packs as "coming later"; nothing can be bought or received there. Builds made with `VITE_STORE=test` use a test payment without money.
- Needed before real payments: a payment service, a server that confirms each payment and records the order (the save alone must not be trusted), refund rules and terms, a contact, hosting that allows sales, password reset, and the Arena function pasted again (it must know the two new looks).

## 8. Open questions
1. Are the hero list and the later-chapter split approved?
2. How many consorts at launch? Four are built (approved by the user).
3. May the player rule as a queen? Proposed: decide before writing any story.
4. AI-generated art in the final game, or as reference for an artist?
