import type { HeroId } from '../application';

/** PROVISIONAL - NOT CANON: every weapon and its name are made up for this game, also those of the heroes of history and legend. */
export const WEAPON: Record<HeroId, readonly [name: string, gloss: string, about: string]> = {
  bagwis: ['Unang Bugso', 'First Gust', 'A long spear, light enough to be the first through any gate. The feathers tell Bagwis where the wind is.'],
  lapuLapu: ['Bantay ng Mactan', 'Guardian of Mactan', 'A kampilan made for standing in shallow water and not moving back.'],
  marikit: ['Talim ng Ulat', 'Edge of the Record', 'A small knife for cutting letters into bamboo. What it writes down, nobody can deny.'],
  habagat: ['Salapang ng Unos', 'Storm Harpoon', 'Three points and forty arms of rope. It has never been thrown at a calm sea.'],
  alon: ['Sagwan ng Awit', 'Song Paddle', 'Every wave on the blade is a verse. The whole crew knows them, and nobody sings them right.'],
  lagud: ['Pamukpok ng Bato', 'Stone Beater', 'It has set more walls than it has broken. It is very good at both.'],
  salihah: ['Talas ng Lawa', 'Edge of the Lake', 'A straight blade, kept as clean as a good argument.'],
  agum: ['Kawit ng Pangako', 'Hook of the Promise', 'It has held thirty years of cargo, and has not dropped any of it.'],
  sulayman: ['Tanggol ng Maynila', 'Shield of Maynila', 'A broad sundang for the gate of a river town.'],
  lakandula: ['Tungkod ng Tondo', 'Staff of Tondo', 'When it touches the floor, the hall becomes quiet.'],
  gabriela: ['Alab ng Ilocos', 'Flame of Ilocos', 'A bolo with striped cloth from home tied to the hilt.'],
  kudarat: ['Kris ng Pulangi', 'Kris of the Pulangi', 'Its blade bends like the great river, and like the river it does not stop.'],
  humabon: ['Ginto ng Sugbu', 'Gold of Sugbu', 'A gold hilt that every trader in port has seen. Few have seen the blade.'],
  diego: ['Bukang-Liwayway', 'Daybreak', 'A long bolo, raised when the sun comes up over the road north.'],
  lamang: ['Sibat ng Muling Buhay', 'Spear of the Second Life', 'White feathers on the shaft, from a rooster who insisted.'],
  humadapnon: ['Gintong Sagwan', 'Golden Paddle', 'One stroke by moonlight, and the shore is already far behind.'],
  labaw: ['Kidlat ng Halawod', 'Lightning of Halawod', 'A talibong that hums before a storm.'],
  bernardo: ['Tanikalang Putol', 'Broken Chain', 'It once held him. Now he holds it.'],
  dagohoy: ['Huyuhoy', 'Soft Breeze', 'The red cloth moves a moment before the wind does. So do his people.'],
  urduja: ['Hating-Dagat', 'Half the Sea', 'A longbow with gold bands. Ships that see it change their course.'],
  aliguyon: ['Tatlong Taon', 'Three Years', 'Thrown and caught, thrown and caught, until both sides forgot to be angry.'],
  nurjana: ['Unang Apoy', 'First Fire', 'Every gong and vessel she ever made began with this hammer.'],
  taray: ['Pamalo ng Habi', 'Loom Beater', 'It makes loose threads sit down. It works on people too.'],
  anwar: ['Tikin ng Ilog', 'River Pole', 'The forked tip has found every sandbank in the valley, usually twice.'],
};
