// @ts-nocheck
// Made by `npm run build:arena` from entry.ts. Do not edit. Paste all of it into the Supabase function named "arena".
// src/content/game/feats.ts
var f = (group, kind, target, items, resources = {}) => ({
	group,
	kind,
	target,
	reward: {
		resources,
		items
	}
});
/**
* SYS §26: 30 in all, 100 Ruler XP each. kl5, kl10, wins50, heroes10, heroes20, voyages25 and ally3 are its examples.
* PROVISIONAL - NOT CANON: the other 23, with rewards that reach its totals of about 300 Perlas and SYS §9's 30 Panawagan.
*/
var FEAT_RULES = {
	xp: 100,
	all: {
		kl5: f("kaharian", "kingdom", 5, { perlas: 10 }),
		kl10: f("kaharian", "kingdom", 10, { perlas: 30 }),
		allBuilt: f("kaharian", "standing", 10, { perlas: 10 }),
		levels60: f("kaharian", "levels", 60, { panawagan: 3 }),
		judge25: f("kaharian", "judged", 25, { panawagan: 2 }),
		judge100: f("kaharian", "judged", 100, { perlas: 20 }),
		stages10: f("hukbo", "stages", 10, { panawagan: 3 }),
		stages30: f("hukbo", "stages", 30, { perlas: 40 }),
		wins50: f("hukbo", "wins", 50, { panawagan: 1 }),
		wins250: f("hukbo", "wins", 250, { panawagan: 3 }),
		stars75: f("hukbo", "stars", 75, { perlas: 30 }),
		floor25: f("hukbo", "floor", 25, { perlas: 20 }),
		heroes10: f("bayani", "heroes", 10, { perlas: 10 }),
		heroes20: f("bayani", "heroes", 20, { perlas: 40 }),
		hero30: f("bayani", "heroLevel", 30, { panawagan: 3 }),
		star4: f("bayani", "heroStar", 4, { panawagan: 3 }),
		weapon5: f("bayani", "weapon", 5, { perlas: 20 }),
		gear10: f("bayani", "gear", 10, { panawagan: 2 }),
		voyages5: f("dagat", "voyages", 5, { panawagan: 1 }),
		voyages25: f("dagat", "voyages", 25, { husay: 5 }),
		ships3: f("dagat", "ships", 3, { panawagan: 2 }),
		isles3: f("dagat", "isles", 3, { perlas: 20 }),
		ally1: f("ugnayan", "pacts", 1, { panawagan: 2 }),
		ally3: f("ugnayan", "pacts", 3, { panawagan: 1 }, { dangal: 50 }),
		friends5: f("ugnayan", "friends", 5, { perlas: 20 }),
		requests20: f("ugnayan", "requests", 20, { husay: 5 }),
		wed1: f("lahi", "consorts", 1, { husay: 5 }),
		heir1: f("lahi", "heirs", 1, { panawagan: 2 }),
		heirTitle1: f("lahi", "heirTitle", 1, { panawagan: 2 }),
		heirTitle3: f("lahi", "heirTitle", 3, { perlas: 30 })
	}
};
// src/content/game/shop.ts
/**
* SYS §4: Perlas are for cosmetics. PROVISIONAL - NOT CANON: the goods and the prices. All of them together cost 2,570 Perlas.
* Nothing here gives strength, time or resources. The two `araw` looks come only with the supporter set (store.ts).
*/
var SHOP_RULES = { all: {
	frameKabibe: {
		kind: "frame",
		price: 120
	},
	frameSampaguita: {
		kind: "frame",
		price: 150
	},
	frameAlon: {
		kind: "frame",
		price: 180
	},
	frameAlab: {
		kind: "frame",
		price: 250
	},
	frameAraw: {
		kind: "frame",
		price: null,
		from: "araw"
	},
	bannerDagat: {
		kind: "banner",
		price: 100
	},
	bannerBulaklak: {
		kind: "banner",
		price: 120
	},
	bannerBundok: {
		kind: "banner",
		price: 150
	},
	bannerAgila: {
		kind: "banner",
		price: 200
	},
	decorHardin: {
		kind: "decor",
		price: 150
	},
	decorSulo: {
		kind: "decor",
		price: 180
	},
	decorBangka: {
		kind: "decor",
		price: 250
	},
	decorArko: {
		kind: "decor",
		price: 300
	},
	flagTala: {
		kind: "flag",
		price: 100
	},
	flagPawikan: {
		kind: "flag",
		price: 140
	},
	flagLimbas: {
		kind: "flag",
		price: 180
	},
	flagHabagat: {
		kind: "flag",
		price: null,
		from: "habagat"
	},
	flagAraw: {
		kind: "flag",
		price: null,
		from: "araw"
	}
} };
// src/content/game/store.ts
/**
* SYS §28: cosmetics, Perlas and one supporter set. Never strength, chance, a countdown or energy.
* PROVISIONAL - NOT CANON: the packs, the prices and the limits.
*/
var STORE_RULES = {
	packs: {
		supot: {
			php: 49,
			perlas: 100,
			looks: [],
			once: false
		},
		kabibe: {
			php: 149,
			perlas: 330,
			looks: [],
			once: false
		},
		baul: {
			php: 299,
			perlas: 720,
			looks: [],
			once: false
		},
		araw: {
			php: 199,
			perlas: 250,
			looks: ["frameAraw", "flagAraw"],
			once: true
		}
	},
	limits: [
		300,
		1e3,
		2500
	],
	firstLimit: 1e3,
	limitDays: 30
};
// src/content/game/ruler.ts
/** SYS §1. PROVISIONAL - NOT CANON: the gifts and the titles. SYS §1 allows no other lasting perks, so the gifts are given once. */
var RULER_RULES = {
	curve: [80, 1.5],
	maxLevel: 30,
	perLevel: .005,
	secondBuilder: 10,
	xp: {
		build: 10,
		firstWin: [40, 10],
		repeatWin: 10,
		mission: 30,
		summon: 5,
		voyage: {
			coast: 20,
			strait: 40,
			openSea: 60
		}
	},
	gift: {
		resources: { ginto: 100 },
		items: { aralSmall: 3 }
	},
	greatGift: {
		resources: { ginto: 500 },
		items: {
			panawagan: 3,
			husay: 5
		}
	},
	greatEvery: 5,
	titles: [
		1,
		5,
		10,
		15,
		20,
		25,
		30
	]
};
// src/content/game/finale.ts
/** SYS §19: the number of allied peoples decides the ending: 3 or more, 1 or 2, none. Story only; it changes no numbers. */
var FINALE = {
	afterStage: 20,
	allies: {
		consensus: 3,
		arms: 1,
		council: 0
	}
};
// src/content/battle/rules.ts
var BATTLE_RULES = {
	woundedSharePercent: 75,
	minSkillLevel: 1,
	maxSkillLevel: 5,
	maxLieutenants: 2,
	maxRounds: 10,
	damageRollMin: .95,
	damageRollMax: 1.05,
	counterAdvantage: 1.25,
	counterDisadvantage: .8,
	counters: {
		bantay: "talim",
		talim: "mamamana",
		mamamana: "sagwan",
		sagwan: "bantay"
	},
	commanderCoefficient: .0015,
	lieutenantWeight: .5,
	starvationMorale: .9,
	troopStats: {
		bantay: {
			atk: 8,
			def: 14,
			hp: 120
		},
		talim: {
			atk: 14,
			def: 8,
			hp: 90
		},
		mamamana: {
			atk: 12,
			def: 5,
			hp: 70
		},
		sagwan: {
			atk: 11,
			def: 9,
			hp: 100
		}
	},
	formations: {
		hanay: {
			atk: 0,
			def: 0
		},
		pader: {
			atk: -.1,
			def: .15
		},
		sibat: {
			atk: .15,
			def: -.1
		}
	},
	activeRounds: [2, 6],
	skillLevelGrowth: .15,
	lieutenantPassiveWeight: .5,
	squads: {
		weight: 1,
		passive: .5,
		passiveOwn: 1,
		rounds: {
			mamamana: 1,
			bantay: 2,
			talim: 3,
			sagwan: 4
		},
		every: 4,
		strikes: {
			charge: .4,
			guard: .35,
			break: .12,
			daze: .1
		},
		strikeMax: .9
	},
	activeSkills: {
		sugod: {
			target: "self",
			stat: "atk",
			base: .3,
			durationRounds: 1
		},
		daluyong: {
			target: "enemy",
			stat: "def",
			base: .2,
			durationRounds: 1
		},
		hasik: {
			target: "self",
			stat: "def",
			base: .3,
			durationRounds: 2
		},
		tuso: {
			target: "enemy",
			stat: "atk",
			base: .2,
			durationRounds: 1
		}
	},
	passiveSkills: {
		tapang: {
			troop: "talim",
			stat: "atk",
			base: .1
		},
		bihasa: {
			troop: "sagwan",
			stat: "hp",
			base: .1
		},
		panalangin: {
			troop: "all",
			stat: "def",
			base: .06
		},
		matibay: {
			troop: "bantay",
			stat: "hp",
			base: .1
		},
		mapanuri: {
			troop: "mamamana",
			stat: "atk",
			base: .1
		}
	},
	commandSkills: {
		pangunguna: {
			kind: "atk",
			base: .05
		},
		hangin: {
			kind: "firstRound",
			base: .15
		},
		armas: {
			kind: "gear",
			base: .1
		},
		estratehiya: {
			kind: "formation",
			base: .5
		}
	},
	stars: {
		twoStarMinHp: .6,
		threeStarMinHp: .6,
		threeStarMaxRounds: 6
	},
	enemy: {
		baseTroops: 150,
		troopGrowth: 1.1,
		tutorialStage1Factor: .5,
		strengthStep: .05,
		attributeBase: 12,
		attributeStep: 2.5,
		bossAttributes: 1.3,
		bossHpBonus: .25
	},
	stages: [
		{
			stage: 1,
			chapter: 1,
			kingdomLevel: 1,
			enemyTroops: 75,
			strength: 1,
			mix: {
				bantay: 40,
				talim: 40,
				mamamana: 20,
				sagwan: 0
			}
		},
		{
			stage: 2,
			chapter: 1,
			kingdomLevel: 1,
			enemyTroops: 165,
			strength: 1.05,
			mix: {
				bantay: 40,
				talim: 40,
				mamamana: 20,
				sagwan: 0
			}
		},
		{
			stage: 3,
			chapter: 1,
			kingdomLevel: 1,
			enemyTroops: 182,
			strength: 1.1,
			mix: {
				bantay: 40,
				talim: 40,
				mamamana: 20,
				sagwan: 0
			}
		},
		{
			stage: 4,
			chapter: 1,
			kingdomLevel: 1,
			enemyTroops: 200,
			strength: 1.15,
			mix: {
				bantay: 40,
				talim: 40,
				mamamana: 20,
				sagwan: 0
			}
		},
		{
			stage: 5,
			chapter: 1,
			kingdomLevel: 1,
			enemyTroops: 220,
			strength: 1.2,
			mix: {
				bantay: 40,
				talim: 40,
				mamamana: 20,
				sagwan: 0
			},
			boss: {
				skill: "daluyong",
				level: 1,
				rarityScale: 1
			}
		},
		{
			stage: 6,
			chapter: 2,
			kingdomLevel: 3,
			enemyTroops: 242,
			strength: 1.25,
			mix: {
				bantay: 15,
				talim: 35,
				mamamana: 30,
				sagwan: 20
			}
		},
		{
			stage: 7,
			chapter: 2,
			kingdomLevel: 3,
			enemyTroops: 266,
			strength: 1.3,
			mix: {
				bantay: 15,
				talim: 35,
				mamamana: 30,
				sagwan: 20
			}
		},
		{
			stage: 8,
			chapter: 2,
			kingdomLevel: 3,
			enemyTroops: 292,
			strength: 1.35,
			mix: {
				bantay: 15,
				talim: 35,
				mamamana: 30,
				sagwan: 20
			}
		},
		{
			stage: 9,
			chapter: 2,
			kingdomLevel: 3,
			enemyTroops: 322,
			strength: 1.4,
			mix: {
				bantay: 15,
				talim: 35,
				mamamana: 30,
				sagwan: 20
			}
		},
		{
			stage: 10,
			chapter: 2,
			kingdomLevel: 3,
			enemyTroops: 354,
			strength: 1.45,
			mix: {
				bantay: 15,
				talim: 35,
				mamamana: 30,
				sagwan: 20
			},
			boss: {
				skill: "tuso",
				level: 1,
				rarityScale: 1
			}
		},
		{
			stage: 11,
			chapter: 3,
			kingdomLevel: 5,
			enemyTroops: 389,
			strength: 1.5,
			mix: {
				bantay: 25,
				talim: 25,
				mamamana: 25,
				sagwan: 25
			}
		},
		{
			stage: 12,
			chapter: 3,
			kingdomLevel: 5,
			enemyTroops: 428,
			strength: 1.55,
			mix: {
				bantay: 25,
				talim: 25,
				mamamana: 25,
				sagwan: 25
			}
		},
		{
			stage: 13,
			chapter: 3,
			kingdomLevel: 5,
			enemyTroops: 471,
			strength: 1.6,
			mix: {
				bantay: 25,
				talim: 25,
				mamamana: 25,
				sagwan: 25
			}
		},
		{
			stage: 14,
			chapter: 3,
			kingdomLevel: 5,
			enemyTroops: 518,
			strength: 1.65,
			mix: {
				bantay: 25,
				talim: 25,
				mamamana: 25,
				sagwan: 25
			}
		},
		{
			stage: 15,
			chapter: 3,
			kingdomLevel: 5,
			enemyTroops: 570,
			strength: 1.7,
			mix: {
				bantay: 25,
				talim: 25,
				mamamana: 25,
				sagwan: 25
			},
			boss: {
				skill: "hasik",
				level: 1,
				rarityScale: 1
			}
		},
		{
			stage: 16,
			chapter: 4,
			kingdomLevel: 7,
			enemyTroops: 627,
			strength: 1.75,
			mix: {
				bantay: 20,
				talim: 30,
				mamamana: 20,
				sagwan: 30
			}
		},
		{
			stage: 17,
			chapter: 4,
			kingdomLevel: 7,
			enemyTroops: 689,
			strength: 1.8,
			mix: {
				bantay: 20,
				talim: 30,
				mamamana: 20,
				sagwan: 30
			}
		},
		{
			stage: 18,
			chapter: 4,
			kingdomLevel: 7,
			enemyTroops: 758,
			strength: 1.85,
			mix: {
				bantay: 20,
				talim: 30,
				mamamana: 20,
				sagwan: 30
			}
		},
		{
			stage: 19,
			chapter: 4,
			kingdomLevel: 7,
			enemyTroops: 834,
			strength: 1.9,
			mix: {
				bantay: 20,
				talim: 30,
				mamamana: 20,
				sagwan: 30
			}
		},
		{
			stage: 20,
			chapter: 4,
			kingdomLevel: 7,
			enemyTroops: 917,
			strength: 1.95,
			mix: {
				bantay: 20,
				talim: 30,
				mamamana: 20,
				sagwan: 30
			},
			boss: {
				skill: "sugod",
				level: 1,
				rarityScale: 1
			}
		},
		{
			stage: 21,
			chapter: 5,
			kingdomLevel: 9,
			enemyTroops: 954,
			strength: 1.97,
			mix: {
				bantay: 15,
				talim: 25,
				mamamana: 25,
				sagwan: 35
			},
			weather: { mamamana: .7 }
		},
		{
			stage: 22,
			chapter: 5,
			kingdomLevel: 9,
			enemyTroops: 992,
			strength: 1.99,
			mix: {
				bantay: 15,
				talim: 25,
				mamamana: 25,
				sagwan: 35
			},
			weather: {
				sagwan: 1.25,
				bantay: .8
			}
		},
		{
			stage: 23,
			chapter: 5,
			kingdomLevel: 9,
			enemyTroops: 1032,
			strength: 2.01,
			mix: {
				bantay: 15,
				talim: 25,
				mamamana: 25,
				sagwan: 35
			},
			weather: { talim: .75 }
		},
		{
			stage: 24,
			chapter: 5,
			kingdomLevel: 9,
			enemyTroops: 1073,
			strength: 2.03,
			mix: {
				bantay: 15,
				talim: 25,
				mamamana: 25,
				sagwan: 35
			},
			weather: { mamamana: 1.25 }
		},
		{
			stage: 25,
			chapter: 5,
			kingdomLevel: 9,
			enemyTroops: 1116,
			strength: 2.05,
			mix: {
				bantay: 15,
				talim: 25,
				mamamana: 25,
				sagwan: 35
			},
			weather: {
				mamamana: .6,
				talim: .8
			},
			boss: {
				skill: "daluyong",
				level: 1,
				rarityScale: 1
			}
		},
		{
			stage: 26,
			chapter: 6,
			kingdomLevel: 10,
			enemyTroops: 1160,
			strength: 2.07,
			mix: {
				bantay: 35,
				talim: 35,
				mamamana: 15,
				sagwan: 15
			},
			weather: { mamamana: .7 }
		},
		{
			stage: 27,
			chapter: 6,
			kingdomLevel: 10,
			enemyTroops: 1207,
			strength: 2.09,
			mix: {
				bantay: 35,
				talim: 35,
				mamamana: 15,
				sagwan: 15
			},
			weather: {
				sagwan: .7,
				bantay: 1.2
			}
		},
		{
			stage: 28,
			chapter: 6,
			kingdomLevel: 10,
			enemyTroops: 1255,
			strength: 2.11,
			mix: {
				bantay: 35,
				talim: 35,
				mamamana: 15,
				sagwan: 15
			},
			weather: { talim: .85 },
			fire: {
				rounds: [
					3,
					6,
					9
				],
				loss: .05
			}
		},
		{
			stage: 29,
			chapter: 6,
			kingdomLevel: 10,
			enemyTroops: 1305,
			strength: 2.13,
			mix: {
				bantay: 25,
				talim: 45,
				mamamana: 15,
				sagwan: 15
			},
			weather: {
				mamamana: .6,
				bantay: 1.15
			},
			fire: {
				rounds: [
					3,
					6,
					9
				],
				loss: .1
			}
		},
		{
			stage: 30,
			chapter: 6,
			kingdomLevel: 10,
			enemyTroops: 1357,
			strength: 2.15,
			mix: {
				bantay: 20,
				talim: 50,
				mamamana: 15,
				sagwan: 15
			},
			weather: {
				mamamana: .7,
				bantay: 1.3
			},
			fire: {
				rounds: [
					2,
					4,
					6,
					8,
					10
				],
				loss: .18
			},
			boss: {
				skill: "hasik",
				level: 1,
				rarityScale: 1
			}
		},
		{
			stage: 31,
			chapter: 7,
			kingdomLevel: 10,
			enemyTroops: 1412,
			strength: 2.17,
			mix: {
				bantay: 20,
				talim: 20,
				mamamana: 55,
				sagwan: 5
			},
			weather: {
				mamamana: .6,
				talim: 1.1
			},
			fog: {
				rounds: [1, 2],
				hit: .6
			}
		},
		{
			stage: 32,
			chapter: 7,
			kingdomLevel: 10,
			enemyTroops: 1468,
			strength: 2.19,
			mix: {
				bantay: 20,
				talim: 20,
				mamamana: 55,
				sagwan: 5
			},
			weather: {
				mamamana: .55,
				talim: 1.1
			},
			fog: {
				rounds: [
					1,
					2,
					3
				],
				hit: .6
			}
		},
		{
			stage: 33,
			chapter: 7,
			kingdomLevel: 10,
			enemyTroops: 1527,
			strength: 2.21,
			mix: {
				bantay: 20,
				talim: 20,
				mamamana: 55,
				sagwan: 5
			},
			weather: {
				mamamana: .45,
				talim: 1.15
			},
			fog: {
				rounds: [
					1,
					2,
					3
				],
				hit: .5
			}
		},
		{
			stage: 34,
			chapter: 7,
			kingdomLevel: 10,
			enemyTroops: 1588,
			strength: 2.23,
			mix: {
				bantay: 15,
				talim: 20,
				mamamana: 60,
				sagwan: 5
			},
			weather: {
				mamamana: .4,
				talim: 1.2
			},
			fog: {
				rounds: [
					1,
					2,
					3,
					4
				],
				hit: .5
			}
		},
		{
			stage: 35,
			chapter: 7,
			kingdomLevel: 10,
			enemyTroops: 1651,
			strength: 2.25,
			mix: {
				bantay: 10,
				talim: 15,
				mamamana: 70,
				sagwan: 5
			},
			weather: {
				mamamana: .25,
				talim: 1.35
			},
			fog: {
				rounds: [
					1,
					2,
					3,
					4,
					5
				],
				hit: .4
			},
			boss: {
				skill: "tuso",
				level: 1,
				rarityScale: 1
			}
		}
	],
	fogSight: { hanay: .2 },
	fireShelter: { pader: .5 },
	provisional: { prng: "mulberry32" }
};
// src/content/court/consorts.ts
var c = (trust, next = null) => ({
	trust,
	next
});
/** PROVISIONAL - NOT CANON: every number here except the +5% specialty bonus (SYS §23). */
var CONSORT_RULES = {
	meetEveryMs: 432e5,
	maxTrust: 100,
	meal: {
		palay: 40,
		trust: 4
	},
	people: {
		hiyas: {
			age: 30,
			arrivesAfterStage: 0,
			acceptsAt: 50,
			bonus: {
				ginto: .05,
				tahananTax: .05
			},
			scenes: [
				{
					id: "arrival",
					exchanges: [
						[c(2, 1), c(4, 2)],
						[c(2, 3), c(3, 4)],
						[c(3, 5), c(3, 4)],
						[c(2)],
						[c(3)],
						[c(2)]
					]
				},
				{
					id: "river",
					needs: { stage: 2 },
					exchanges: [[c(4, 1), c(1, 1)], [
						c(4),
						c(1),
						c(3)
					]]
				},
				{
					id: "hall",
					needs: { judged: 3 },
					exchanges: [[c(2, 1), c(4, 1)], [
						c(3),
						c(4),
						c(-2)
					]]
				},
				{
					id: "pearl",
					needs: { trust: 12 },
					exchanges: [[c(4, 1), c(2, 1)], [
						c(3),
						c(3),
						c(-1)
					]]
				},
				{
					id: "brothers",
					needs: { trust: 20 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(4), c(2)],
						[c(4, 1), c(1)]
					]
				},
				{
					id: "tide",
					needs: { trust: 35 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		mayumi: {
			age: 29,
			arrivesAfterStage: 6,
			acceptsAt: 50,
			bonus: { kahoy: .05 },
			scenes: [
				{
					id: "plank",
					exchanges: [
						[c(4, 1), c(2, 2)],
						[c(2, 3), c(3, 4)],
						[c(2, 3), c(3, 5)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "keel",
					exchanges: [[c(4, 1), c(2, 1)], [
						c(3),
						c(4),
						c(1)
					]]
				},
				{
					id: "race",
					needs: { stage: 7 },
					exchanges: [[c(4, 1), c(3, 1)], [
						c(4),
						c(-1),
						c(3)
					]]
				},
				{
					id: "father",
					needs: { trust: 14 },
					exchanges: [[c(4, 1), c(1, 1)], [
						c(3),
						c(4),
						c(-1)
					]]
				},
				{
					id: "wind",
					needs: { trust: 22 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(3), c(4)],
						[c(4), c(1)]
					]
				},
				{
					id: "launch",
					needs: { trust: 36 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		sinag: {
			age: 31,
			arrivesAfterStage: 9,
			acceptsAt: 50,
			bonus: { dangal: .05 },
			scenes: [
				{
					id: "price",
					exchanges: [
						[c(2, 1), c(4, 2)],
						[c(3, 3), c(2, 4)],
						[c(2, 3), c(3, 5)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "loom",
					exchanges: [[c(3, 1), c(4, 1)], [
						c(4),
						c(1),
						c(3)
					]]
				},
				{
					id: "debt",
					needs: { judged: 7 },
					exchanges: [[c(4, 1), c(2, 1)], [
						c(3),
						c(4),
						c(-2)
					]]
				},
				{
					id: "knot",
					needs: { trust: 14 },
					exchanges: [[c(3, 1), c(4, 1)], [
						c(3),
						c(-1),
						c(4)
					]]
				},
				{
					id: "offer",
					needs: { trust: 22 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(4), c(3)],
						[c(4), c(1)]
					]
				},
				{
					id: "pattern",
					needs: { trust: 36 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		ligaya: {
			age: 28,
			arrivesAfterStage: 2,
			acceptsAt: 50,
			bonus: { palay: .05 },
			scenes: [
				{
					id: "shade",
					exchanges: [
						[c(4, 1), c(2, 2)],
						[c(2, 3), c(3, 4)],
						[c(2, 3), c(3, 5)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "mud",
					exchanges: [[c(2, 1), c(4, 1)], [
						c(4),
						c(3),
						c(1)
					]]
				},
				{
					id: "quarrel",
					needs: { judged: 5 },
					exchanges: [[c(4, 1), c(3, 1)], [
						c(4),
						c(-2),
						c(4)
					]]
				},
				{
					id: "song",
					needs: { trust: 14 },
					exchanges: [[c(4, 1), c(3, 1)], [
						c(3),
						c(3),
						c(-1)
					]]
				},
				{
					id: "runner",
					needs: { trust: 22 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(4), c(3)],
						[c(4), c(1)]
					]
				},
				{
					id: "gate",
					needs: { trust: 36 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		himig: {
			age: 28,
			arrivesAfterStage: 0,
			town: {
				friends: 1,
				talks: [
					[3, 2],
					[2, 4],
					[4, 3]
				]
			},
			acceptsAt: 50,
			bonus: {
				palay: .03,
				kahoy: .03
			},
			scenes: [
				{
					id: "verse",
					exchanges: [
						[c(4, 1), c(2, 2)],
						[c(3, 3), c(2, 4)],
						[c(2, 3), c(3, 5)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "names",
					needs: { judged: 6 },
					exchanges: [[c(3, 1), c(4, 1)], [
						c(4),
						c(1),
						c(3)
					]]
				},
				{
					id: "mistake",
					exchanges: [[c(4, 1), c(2, 1)], [
						c(3),
						c(-2),
						c(4)
					]]
				},
				{
					id: "quiet",
					needs: { trust: 18 },
					exchanges: [[c(4, 1), c(3, 1)], [
						c(-1),
						c(4),
						c(3)
					]]
				},
				{
					id: "invitation",
					needs: { trust: 26 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(3), c(4)],
						[c(4), c(1)]
					]
				},
				{
					id: "song",
					needs: { trust: 38 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		sidlak: {
			age: 32,
			arrivesAfterStage: 0,
			town: {
				friends: 3,
				talks: [
					[2, 4],
					[4, 1],
					[3, 4]
				]
			},
			acceptsAt: 50,
			bonus: { bakal: .05 },
			scenes: [
				{
					id: "stance",
					exchanges: [
						[c(2, 1), c(4, 2)],
						[c(3, 3), c(2, 4)],
						[c(3, 5), c(2, 4)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "pupil",
					exchanges: [[c(4, 1), c(2, 1)], [
						c(1),
						c(4),
						c(3)
					]]
				},
				{
					id: "scar",
					needs: { stage: 3 },
					exchanges: [[c(3, 1), c(4, 1)], [
						c(4),
						c(3),
						c(-2)
					]]
				},
				{
					id: "flower",
					needs: { trust: 18 },
					exchanges: [[c(1, 1), c(4, 1)], [
						c(4),
						c(-1),
						c(3)
					]]
				},
				{
					id: "challenge",
					needs: { trust: 26 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(4), c(3)],
						[c(4), c(1)]
					]
				},
				{
					id: "guard",
					needs: { trust: 38 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		marilag: {
			age: 31,
			arrivesAfterStage: 0,
			town: {
				friends: 5,
				talks: [
					[4, 2],
					[2, 4],
					[4, 3]
				]
			},
			acceptsAt: 50,
			bonus: { ginto: .05 },
			scenes: [
				{
					id: "scales",
					exchanges: [
						[c(4, 1), c(2, 2)],
						[c(2, 3), c(3, 4)],
						[c(3, 5), c(2, 4)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "thumb",
					exchanges: [[c(2, 1), c(4, 1)], [
						c(4),
						c(3),
						c(1)
					]]
				},
				{
					id: "false",
					needs: { stage: 4 },
					exchanges: [[c(4, 1), c(3, 1)], [
						c(3),
						c(-2),
						c(4)
					]]
				},
				{
					id: "mother",
					needs: { trust: 18 },
					exchanges: [[c(3, 1), c(4, 1)], [
						c(4),
						c(3),
						c(-1)
					]]
				},
				{
					id: "order",
					needs: { trust: 26 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(4), c(3)],
						[c(1), c(4)]
					]
				},
				{
					id: "ring",
					needs: { trust: 38 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		},
		luningning: {
			age: 29,
			arrivesAfterStage: 0,
			town: {
				friends: 7,
				talks: [
					[2, 4],
					[4, 2],
					[3, 4]
				]
			},
			acceptsAt: 50,
			bonus: {
				kahoy: .03,
				dangal: .03
			},
			scenes: [
				{
					id: "night",
					exchanges: [
						[c(2, 1), c(4, 2)],
						[c(3, 3), c(2, 4)],
						[c(3, 5), c(2, 4)],
						[c(3)],
						[c(2)],
						[c(3)]
					]
				},
				{
					id: "names",
					exchanges: [[c(4, 1), c(2, 1)], [
						c(3),
						c(4),
						c(1)
					]]
				},
				{
					id: "cloud",
					needs: { stage: 6 },
					exchanges: [[c(3, 1), c(4, 1)], [
						c(4),
						c(-1),
						c(3)
					]]
				},
				{
					id: "noon",
					needs: { trust: 18 },
					exchanges: [[c(4, 1), c(1, 1)], [
						c(3),
						c(4),
						c(-1)
					]]
				},
				{
					id: "voyage",
					needs: { trust: 26 },
					exchanges: [
						[c(5, 1), c(0, 2)],
						[c(3), c(4)],
						[c(4), c(1)]
					]
				},
				{
					id: "shore",
					needs: { trust: 38 },
					exchanges: [[
						{
							...c(0),
							ask: "consort"
						},
						{
							...c(2),
							ask: "friend"
						},
						{
							...c(3),
							ask: "leave"
						}
					]]
				}
			]
		}
	}
};
// src/content/court/mail.ts
var from = (who, when, gift = {}) => ({
	from: who,
	when,
	gift
});
/** PROVISIONAL - NOT CANON: who writes, when, and every gift. In the order in which they usually arrive. */
var MAIL_RULES = {
	daily: { aralSmall: 1 },
	letters: {
		welcome: from("masinop", { kl: 1 }, { aralSmall: 2 }),
		gate: from("bagwis", { stage: 1 }, { aralSmall: 2 }),
		hiyasFirst: from("hiyas", {
			her: "hiyas",
			scenes: 1
		}),
		ligayaFirst: from("ligaya", {
			her: "ligaya",
			scenes: 1
		}),
		granary: from("masinop", { kl: 3 }, { husay: 2 }),
		ledger: from("marikit", { stage: 3 }, { aralMedium: 1 }),
		channel: from("habagat", { stage: 4 }, { aralSmall: 3 }),
		river: from("bagwis", { stage: 5 }, { panawagan: 1 }),
		alonJoins: from("alon", { hero: "alon" }, { aralSmall: 2 }),
		lagudJoins: from("lagud", { hero: "lagud" }, { aralSmall: 2 }),
		salihahJoins: from("salihah", { hero: "salihah" }, { aralSmall: 2 }),
		agumJoins: from("agum", { hero: "agum" }, { aralSmall: 2 }),
		anwarJoins: from("anwar", { hero: "anwar" }, { aralSmall: 2 }),
		tarayJoins: from("taray", { hero: "taray" }, { aralSmall: 2 }),
		nurjanaJoins: from("nurjana", { hero: "nurjana" }, { bituin: 3 }),
		tambuliJoins: from("tambuli", { hero: "tambuli" }, { bituin: 2 }),
		naimasJoins: from("naimas", { hero: "naimas" }, { aralSmall: 2 }),
		kuyagJoins: from("kuyag", { hero: "kuyag" }, { aralSmall: 2 }),
		mayumiFirst: from("mayumi", {
			her: "mayumi",
			scenes: 1
		}),
		sinagFirst: from("sinag", {
			her: "sinag",
			scenes: 1
		}),
		himigFirst: from("himig", {
			her: "himig",
			scenes: 1
		}),
		sidlakFirst: from("sidlak", {
			her: "sidlak",
			scenes: 1
		}),
		marilagFirst: from("marilag", {
			her: "marilag",
			scenes: 1
		}),
		luningningFirst: from("luningning", {
			her: "luningning",
			scenes: 1
		}),
		star: from("masinop", { kl: 4 }, { bituin: 5 }),
		towers: from("masinop", { kl: 5 }, { husay: 3 }),
		strait: from("habagat", { stage: 10 }, { panawagan: 1 }),
		hiyasHome: from("hiyas", { wed: "hiyas" }, { husay: 2 }),
		ligayaHome: from("ligaya", { wed: "ligaya" }, { husay: 2 }),
		mayumiHome: from("mayumi", { wed: "mayumi" }, { husay: 2 }),
		sinagHome: from("sinag", { wed: "sinag" }, { husay: 2 }),
		himigHome: from("himig", { wed: "himig" }, { husay: 2 }),
		sidlakHome: from("sidlak", { wed: "sidlak" }, { husay: 2 }),
		marilagHome: from("marilag", { wed: "marilag" }, { husay: 2 }),
		luningningHome: from("luningning", { wed: "luningning" }, { husay: 2 }),
		dark: from("marikit", { stage: 15 }, { panawagan: 1 }),
		elders: from("masinop", { kl: 8 }, { aralLarge: 1 }),
		islands: from("masinop", { stage: 20 }, { panawagan: 2 })
	}
};
// src/content/game/isles.ts
var r = (resources, items = {}) => ({
	resources,
	items
});
var tale = (attribute, value, bold, calm) => [{
	need: {
		attribute,
		value
	},
	reward: bold
}, { reward: calm }];
/** PROVISIONAL - NOT CANON: everything here. */
var ISLE_RULES = {
	columns: 5,
	baon: {
		max: 8,
		everyMs: 27e5
	},
	all: {
		alitaptap: {
			unlockKL: 3,
			rows: [
				"~fb.~",
				".t~f.",
				"f..x.",
				"~.~.f",
				"ft.t~",
				"..x.f",
				"~tS.~"
			],
			finds: [
				r({ ginto: 300 }, { panawagan: 1 }),
				r({ palay: 200 }),
				r({ kahoy: 200 }),
				r({}, { husay: 2 }),
				r({ ginto: 150 }),
				r({}, { aralMedium: 1 })
			],
			tales: [
				"shell",
				"lamp",
				"bridge",
				"net"
			],
			battles: [
				{
					stage: 7,
					reward: r({ ginto: 200 }),
					heroXp: 80
				},
				{
					stage: 6,
					reward: r({
						palay: 200,
						kahoy: 200
					}),
					heroXp: 80
				},
				{
					stage: 10,
					reward: r({
						ginto: 400,
						dangal: 30
					}, {
						bituin: 3,
						panawagan: 1
					}),
					heroXp: 200
				}
			],
			whole: r({ dangal: 50 }, {
				panawagan: 2,
				bituin: 3,
				perlas: 20
			})
		},
		kulog: {
			unlockKL: 5,
			rows: [
				"~.f.~",
				"t.~bf",
				"fx..~",
				"~.~tf",
				"f.t..",
				".x~.f",
				"~tS.~"
			],
			finds: [
				r({ kahoy: 400 }),
				r({ ginto: 600 }, {
					panawagan: 1,
					bituin: 2
				}),
				r({}, { aralLarge: 1 }),
				r({ bakal: 200 }),
				r({}, { husay: 4 }),
				r({ ginto: 300 })
			],
			tales: [
				"marks",
				"drums",
				"goat",
				"steam"
			],
			battles: [
				{
					stage: 13,
					reward: r({ ginto: 350 }),
					heroXp: 160
				},
				{
					stage: 12,
					reward: r({
						bakal: 200,
						kahoy: 300
					}),
					heroXp: 160
				},
				{
					stage: 15,
					reward: r({
						ginto: 700,
						dangal: 50
					}, {
						bituin: 5,
						panawagan: 1
					}),
					heroXp: 400
				}
			],
			whole: r({ dangal: 80 }, {
				panawagan: 2,
				bituin: 5,
				perlas: 30
			})
		},
		gumagalaw: {
			unlockKL: 7,
			rows: [
				"~fbf~",
				"t..~.",
				".x~t.",
				"f..x.",
				"~t~.f",
				"f..t.",
				"~.St~"
			],
			finds: [
				r({ ginto: 500 }),
				r({ ginto: 900 }, {
					panawagan: 1,
					bituin: 3
				}),
				r({}, { aralLarge: 2 }),
				r({
					palay: 600,
					kahoy: 600
				}),
				r({}, { husay: 6 })
			],
			tales: [
				"pool",
				"hunter",
				"chain",
				"ride",
				"shore"
			],
			battles: [
				{
					stage: 18,
					reward: r({ ginto: 600 }),
					heroXp: 300
				},
				{
					stage: 17,
					reward: r({
						palay: 500,
						bakal: 300
					}),
					heroXp: 300
				},
				{
					stage: 20,
					reward: r({
						ginto: 1200,
						dangal: 80
					}, {
						bituin: 8,
						panawagan: 2
					}),
					heroXp: 800
				}
			],
			whole: r({ dangal: 120 }, {
				panawagan: 3,
				bituin: 8,
				perlas: 50
			})
		}
	},
	tales: {
		net: tale("lakas", 28, r({ palay: 250 }, { aralMedium: 1 }), r({ palay: 120 })),
		bridge: tale("liksi", 28, r({ ginto: 250 }, { husay: 2 }), r({ kahoy: 100 })),
		shell: tale("talino", 28, r({}, {
			bituin: 2,
			aralMedium: 1
		}), r({ ginto: 100 })),
		lamp: tale("pamumuno", 28, r({ dangal: 30 }, { panawagan: 1 }), r({ dangal: 15 })),
		steam: tale("tatag", 40, r({ bakal: 250 }, { bituin: 2 }), r({ kahoy: 150 })),
		goat: tale("liksi", 40, r({ ginto: 400 }, { husay: 3 }), r({ palay: 200 })),
		marks: tale("talino", 40, r({}, {
			aralLarge: 1,
			bituin: 2
		}), r({ ginto: 200 })),
		drums: tale("pamumuno", 40, r({ dangal: 45 }, { panawagan: 1 }), r({ dangal: 20 })),
		shore: tale("talino", 56, r({}, {
			aralLarge: 1,
			husay: 4
		}), r({ ginto: 300 })),
		chain: tale("lakas", 56, r({ bakal: 400 }, { bituin: 3 }), r({ kahoy: 300 })),
		pool: tale("tatag", 56, r({ dangal: 60 }, { perlas: 20 }), r({ ginto: 300 })),
		hunter: tale("pamumuno", 56, r({ dangal: 60 }, { panawagan: 1 }), r({ dangal: 25 })),
		ride: tale("liksi", 56, r({ ginto: 700 }, { bituin: 3 }), r({ palay: 400 }))
	}
};
// src/content/game/companions.ts
/** PROVISIONAL - NOT CANON: every number. */
var COMPANION_RULES = {
	all: {
		tiyaga: {
			joinsKL: 2,
			attribute: "tatag"
		},
		tilaok: {
			joinsKL: 4,
			attribute: "lakas"
		},
		mulat: {
			joinsKL: 6,
			attribute: "talino"
		},
		pilyo: {
			joinsKL: 7,
			attribute: "liksi"
		},
		payapa: {
			joinsKL: 8,
			attribute: "tatag"
		},
		tanaw: {
			joinsKL: 9,
			attribute: "pamumuno"
		}
	},
	meal: { palay: 30 },
	growth: {
		meal: 2,
		play: 1
	},
	step: 3,
	max: 10,
	grown: 5,
	bonus: 2
};
// src/content/heroes/outfits.ts
/** PROVISIONAL - NOT CANON: who has a second outfit, and how it is earned. It changes the picture only, never strength. */
var OUTFIT_RULES = {
	bagwis: {
		kind: "level",
		value: 20
	},
	lapuLapu: {
		kind: "weapon",
		value: 3
	},
	marikit: {
		kind: "friends",
		value: 3
	},
	habagat: {
		kind: "stage",
		value: 10
	},
	gabriela: {
		kind: "hard",
		value: 3
	},
	labaw: {
		kind: "floor",
		value: 20
	},
	alon: {
		kind: "level",
		value: 15
	},
	aliguyon: {
		kind: "friends",
		value: 5
	},
	tambuli: {
		kind: "weapon",
		value: 4
	},
	urduja: {
		kind: "stage",
		value: 20
	},
	kudarat: {
		kind: "hard",
		value: 6
	},
	bantugan: {
		kind: "stars",
		value: 3
	},
	lagud: {
		kind: "level",
		value: 12
	},
	agum: {
		kind: "stage",
		value: 8
	},
	salihah: {
		kind: "friends",
		value: 4
	},
	anwar: {
		kind: "level",
		value: 18
	},
	taray: {
		kind: "weapon",
		value: 3
	},
	naimas: {
		kind: "friends",
		value: 7
	},
	sulayman: {
		kind: "stage",
		value: 15
	},
	lamang: {
		kind: "level",
		value: 25
	},
	humabon: {
		kind: "floor",
		value: 10
	},
	salamat: {
		kind: "floor",
		value: 15
	},
	lakandula: {
		kind: "friends",
		value: 6
	},
	sumuroy: {
		kind: "stage",
		value: 22
	},
	diego: {
		kind: "hard",
		value: 8
	},
	dagohoy: {
		kind: "hard",
		value: 10
	},
	bernardo: {
		kind: "weapon",
		value: 5
	},
	handyong: {
		kind: "stage",
		value: 25
	},
	humadapnon: {
		kind: "floor",
		value: 30
	},
	nurjana: {
		kind: "stars",
		value: 4
	},
	sikatuna: {
		kind: "friends",
		value: 5
	},
	kalangitan: {
		kind: "floor",
		value: 25
	},
	palaris: {
		kind: "hard",
		value: 12
	},
	tuwaang: {
		kind: "stars",
		value: 3
	},
	agyu: {
		kind: "stage",
		value: 28
	},
	kuyag: {
		kind: "level",
		value: 16
	}
};
// src/content/heroes/weapons.ts
/** PROVISIONAL - NOT CANON: every number. A weapon cannot be of a higher level than the Pandayan. */
var WEAPON_RULES = {
	metal: [
		5,
		2,
		3,
		4,
		6,
		8,
		10,
		12,
		15,
		20
	],
	each: {
		bakal: 40,
		ginto: 40
	},
	attribute: 2,
	strike: .03
};
// src/content/court/visits.ts
var get = (gain, items) => items ? {
	gain,
	items
} : { gain };
var pay = (cost, gain, items) => ({
	cost,
	...get(gain, items)
});
var friend = (items, resources = {}) => ({
	resources,
	items
});
var LESSON = { aralSmall: 1 };
/** PROVISIONAL - NOT CANON: the people, the stories and every number. Each story has a free choice. */
var VISIT_RULES = {
	unlockKL: 2,
	max: 5,
	everyMs: 72e5,
	atOnce: 3,
	people: {
		uhay: {
			stories: [
				[get({ palay: 40 }), get({ dangal: 2 })],
				[pay({ ginto: 20 }, { palay: 80 }), get({ palay: 40 })],
				[get({ palay: 50 }), get({}, LESSON)]
			],
			friend: friend({ aralMedium: 1 }, { palay: 100 })
		},
		agos: {
			stories: [
				[get({ dangal: 2 }), get({ ginto: 20 })],
				[pay({ kahoy: 30 }, { dangal: 4 }), get({ palay: 30 })],
				[get({}, LESSON), get({ dangal: 2 })]
			],
			friend: friend({ husay: 3 })
		},
		laot: {
			stories: [
				[get({ palay: 40 }), get({ ginto: 25 })],
				[pay({ kahoy: 30 }, { ginto: 60 }), get({ palay: 35 })],
				[get({ ginto: 30 }), get({}, LESSON)]
			],
			friend: friend({ panawagan: 1 })
		},
		sigla: {
			stories: [
				[get({}, LESSON), get({ dangal: 2 })],
				[pay({ palay: 30 }, { dangal: 2 }, LESSON), get({ dangal: 2 })],
				[get({}, LESSON), get({ dangal: 3 })]
			],
			friend: friend({ aralLarge: 1 })
		},
		habi: {
			stories: [
				[get({ ginto: 25 }), get({ dangal: 2 })],
				[pay({ ginto: 25 }, { dangal: 5 }), get({ ginto: 20 })],
				[get({ ginto: 35 }), get({}, LESSON)]
			],
			friend: friend({ husay: 3 })
		},
		magat: {
			stories: [
				[get({ bakal: 20 }), get({}, LESSON)],
				[pay({ palay: 40 }, { bakal: 40 }), get({ bakal: 20 })],
				[get({}, LESSON), get({ dangal: 3 })]
			],
			friend: friend({ aralMedium: 2 })
		},
		kidlat: {
			stories: [
				[get({ dangal: 2 }), get({ kahoy: 30 })],
				[pay({ kahoy: 15 }, { dangal: 4 }), get({}, LESSON)],
				[get({ dangal: 2 }), get({ palay: 40 })]
			],
			friend: friend({ panawagan: 1 })
		},
		dayo: {
			stories: [
				[get({ ginto: 30 }), get({ bakal: 15 })],
				[pay({ palay: 40 }, { ginto: 60 }), get({ ginto: 25 })],
				[pay({ ginto: 20 }, { bakal: 50 }), get({}, LESSON)]
			],
			friend: friend({ panawagan: 1 })
		},
		pili: {
			stories: [
				[get({ palay: 40 }), get({ dangal: 2 })],
				[pay({ ginto: 20 }, {
					palay: 40,
					dangal: 3
				}), get({ palay: 35 })],
				[get({ ginto: 30 }), get({ palay: 50 })]
			],
			friend: friend({ aralMedium: 1 }, { ginto: 60 })
		},
		tukod: {
			stories: [
				[get({ kahoy: 40 }), get({}, LESSON)],
				[pay({ palay: 30 }, { kahoy: 80 }), get({ kahoy: 40 })],
				[get({ kahoy: 50 }), get({ dangal: 3 })]
			],
			friend: friend({ husay: 3 })
		}
	}
};
// src/content/court/family.ts
var H$1 = 36e5;
/** PROVISIONAL - NOT CANON: everything here. */
var FAMILY_RULES = {
	levels: [
		0,
		60,
		140,
		240,
		360,
		500,
		660,
		840,
		1040,
		1260
	],
	bonusPerLevel: .005,
	points: {
		scene: 20,
		meal: 8,
		date: [
			12,
			20,
			30
		],
		gift: {
			love: 24,
			like: 14,
			plain: 7
		}
	},
	trust: {
		date: 4,
		gift: 2
	},
	datesAfterScenes: 2,
	dateEveryMs: 20 * H$1,
	giftEveryMs: 20 * H$1,
	dates: {
		river: {
			level: 1,
			cost: { ginto: 60 }
		},
		market: {
			level: 2,
			cost: { ginto: 120 }
		},
		dance: {
			level: 4,
			cost: {
				palay: 200,
				ginto: 100
			}
		}
	},
	gifts: {
		garland: { ginto: 40 },
		sweets: { palay: 120 },
		cloth: { ginto: 90 },
		carving: { kahoy: 120 },
		pearl: { ginto: 200 },
		song: { dangal: 10 }
	},
	tastes: {
		hiyas: {
			love: "song",
			like: ["garland", "cloth"]
		},
		ligaya: {
			love: "sweets",
			like: ["song", "carving"]
		},
		mayumi: {
			love: "carving",
			like: ["sweets", "song"]
		},
		sinag: {
			love: "garland",
			like: ["pearl", "carving"]
		},
		himig: {
			love: "pearl",
			like: ["song", "sweets"]
		},
		sidlak: {
			love: "cloth",
			like: ["garland", "sweets"]
		},
		marilag: {
			love: "carving",
			like: ["cloth", "song"]
		},
		luningning: {
			love: "sweets",
			like: ["pearl", "garland"]
		}
	},
	answers: {
		hiyas: {
			river: [[
				2,
				1,
				0
			], [
				1,
				0,
				2
			]],
			market: [[
				0,
				2,
				1
			], [
				2,
				0,
				1
			]],
			dance: [[
				1,
				2,
				0
			], [
				2,
				1,
				0
			]]
		},
		ligaya: {
			river: [[
				1,
				2,
				0
			], [
				2,
				0,
				1
			]],
			market: [[
				2,
				1,
				0
			], [
				0,
				1,
				2
			]],
			dance: [[
				0,
				2,
				1
			], [
				1,
				2,
				0
			]]
		},
		mayumi: {
			river: [[
				2,
				0,
				1
			], [
				0,
				2,
				1
			]],
			market: [[
				1,
				0,
				2
			], [
				2,
				1,
				0
			]],
			dance: [[
				2,
				1,
				0
			], [
				1,
				0,
				2
			]]
		},
		sinag: {
			river: [[
				0,
				1,
				2
			], [
				2,
				1,
				0
			]],
			market: [[
				1,
				2,
				0
			], [
				2,
				0,
				1
			]],
			dance: [[
				2,
				0,
				1
			], [
				0,
				2,
				1
			]]
		},
		himig: {
			river: [[
				1,
				2,
				0
			], [
				0,
				1,
				2
			]],
			market: [[
				2,
				0,
				1
			], [
				1,
				2,
				0
			]],
			dance: [[
				0,
				2,
				1
			], [
				2,
				1,
				0
			]]
		},
		sidlak: {
			river: [[
				2,
				0,
				1
			], [
				1,
				2,
				0
			]],
			market: [[
				0,
				1,
				2
			], [
				2,
				0,
				1
			]],
			dance: [[
				1,
				2,
				0
			], [
				2,
				0,
				1
			]]
		},
		marilag: {
			river: [[
				0,
				2,
				1
			], [
				2,
				1,
				0
			]],
			market: [[
				1,
				0,
				2
			], [
				2,
				1,
				0
			]],
			dance: [[
				2,
				0,
				1
			], [
				1,
				2,
				0
			]]
		},
		luningning: {
			river: [[
				1,
				0,
				2
			], [
				2,
				1,
				0
			]],
			market: [[
				2,
				1,
				0
			], [
				0,
				2,
				1
			]],
			dance: [[
				1,
				2,
				0
			], [
				2,
				0,
				1
			]]
		}
	},
	talksAt: [
		3,
		6,
		9
	],
	talkGain: { dangal: 20 },
	room: {
		level: 2,
		cost: {
			kahoy: 400,
			ginto: 200
		},
		meal: 6
	},
	title: {
		level: 4,
		cost: {
			ginto: 500,
			dangal: 40
		},
		bonus: .01,
		support: .02
	},
	support: {
		base: .03,
		perLevel: .01,
		skills: {
			hiyas: ["pamumuno", "talino"],
			ligaya: ["tatag", "lakas"],
			mayumi: ["liksi", "tatag"],
			sinag: ["talino", "liksi"],
			himig: ["pamumuno", "liksi"],
			sidlak: ["lakas", "liksi"],
			marilag: ["talino", "tatag"],
			luningning: ["liksi", "pamumuno"]
		}
	},
	festivalDressLevel: 5,
	momentEveryMs: 44 * H$1,
	moments: [
		{
			id: "roof",
			needs: { consorts: 1 },
			options: [
				{ bond: 14 },
				{
					bond: 6,
					cost: { kahoy: 80 },
					gain: { dangal: 5 }
				},
				{ bond: 10 }
			]
		},
		{
			id: "kite",
			needs: {
				consorts: 1,
				heir: true
			},
			options: [{
				bond: 8,
				aptitude: "digma"
			}, {
				bond: 8,
				aptitude: "pamamahala"
			}]
		},
		{
			id: "recipe",
			needs: { consorts: 2 },
			options: [
				{
					bond: 12,
					cost: { palay: 60 }
				},
				{ bond: 8 },
				{
					bond: 5,
					gain: { palay: 80 }
				}
			]
		},
		{
			id: "letter",
			needs: { consorts: 1 },
			options: [{
				bond: 14,
				cost: { ginto: 60 }
			}, { bond: 9 }]
		},
		{
			id: "market",
			needs: {
				consorts: 1,
				heir: true
			},
			options: [{
				bond: 8,
				aptitude: "kalakalan"
			}, {
				bond: 12,
				cost: { ginto: 40 }
			}]
		},
		{
			id: "fever",
			needs: { consorts: 1 },
			options: [{ bond: 14 }, {
				bond: 8,
				cost: { ginto: 50 }
			}]
		},
		{
			id: "portrait",
			needs: { consorts: 2 },
			options: [{
				bond: 12,
				cost: { ginto: 80 },
				gain: { dangal: 10 }
			}, { bond: 9 }]
		},
		{
			id: "stars",
			needs: {
				consorts: 1,
				heir: true
			},
			options: [{
				bond: 9,
				aptitude: "kalakalan"
			}, {
				bond: 9,
				aptitude: "pamamahala"
			}]
		}
	]
};
// src/content/court/heirs.ts
var DAY$1 = 864e5;
var HEIR_RULES = {
	birthKL: [
		4,
		7,
		9
	],
	rulerAptitude: 50,
	noConsortAptitude: 50,
	consortAptitude: {
		hiyas: {
			pamamahala: 55,
			digma: 40,
			kalakalan: 70
		},
		ligaya: {
			pamamahala: 70,
			digma: 45,
			kalakalan: 50
		},
		mayumi: {
			pamamahala: 45,
			digma: 65,
			kalakalan: 55
		},
		sinag: {
			pamamahala: 60,
			digma: 35,
			kalakalan: 70
		},
		himig: {
			pamamahala: 60,
			digma: 45,
			kalakalan: 60
		},
		sidlak: {
			pamamahala: 45,
			digma: 75,
			kalakalan: 45
		},
		marilag: {
			pamamahala: 55,
			digma: 35,
			kalakalan: 75
		},
		luningning: {
			pamamahala: 60,
			digma: 55,
			kalakalan: 50
		}
	},
	spread: 10,
	stageAtMs: {
		infant: 0,
		child: 3 * DAY$1,
		youth: 7 * DAY$1,
		adult: 14 * DAY$1
	},
	tutors: {
		pantas: "pamamahala",
		mandirigma: "digma",
		mandaragat: "kalakalan"
	},
	lessonMs: DAY$1,
	maxTaught: 20,
	roles: {
		regent: "pamamahala",
		marshal: "digma",
		envoy: "kalakalan"
	},
	roleBase: 50,
	rolePerPoint: .001,
	roleMax: .05,
	names: [
		"Likha",
		"Bituin",
		"Dayaw",
		"Silay",
		"Mayumi",
		"Magiting"
	]
};
// src/content/game/samahan.ts
/** PROVISIONAL - NOT CANON: everything here. */
var SAMAHAN_RULES = {
	members: 20,
	foundKL: 2,
	help: {
		max: 5,
		each: .03
	},
	giant: {
		order: [
			"buwaya",
			"pugita",
			"baboy"
		],
		skills: {
			buwaya: "sugod",
			pugita: "tuso",
			baboy: "daluyong"
		},
		strikesPerDay: 2,
		hp: 6e4,
		growth: 1.35,
		top: 30,
		body: 300,
		strength: 2,
		attributes: 40,
		hpBonus: 40,
		perLevel: .1,
		rewards: [
			{
				resources: {
					ginto: 300,
					palay: 300
				},
				items: {}
			},
			{
				resources: { dangal: 40 },
				items: { husay: 3 }
			},
			{
				resources: { ginto: 500 },
				items: { panawagan: 1 }
			},
			{
				resources: { dangal: 60 },
				items: {
					panawagan: 1,
					bituin: 3,
					perlas: 30
				}
			}
		]
	}
};
// src/content/game/war.ts
/** PROVISIONAL - NOT CANON: everything here. */
var WAR_RULES = {
	fighters: 10,
	min: 2,
	attacks: 2,
	hours: 24,
	perWeek: 2,
	stars: [.5, .75],
	rewards: {
		won: {
			resources: {
				ginto: 600,
				palay: 600,
				dangal: 80
			},
			items: {
				panawagan: 2,
				bituin: 3,
				perlas: 30
			}
		},
		even: {
			resources: {
				ginto: 400,
				palay: 400,
				dangal: 50
			},
			items: {
				panawagan: 1,
				husay: 3
			}
		},
		lost: {
			resources: {
				ginto: 250,
				palay: 250,
				dangal: 30
			},
			items: { husay: 3 }
		}
	},
	dangalPerStar: 10
};
// src/content/game/contest.ts
/** PROVISIONAL - NOT CANON: everything here. */
var CONTEST_RULES = {
	unlockKL: 2,
	order: [
		"gawa",
		"puso",
		"hukbo",
		"aral",
		"lakas",
		"digma"
	],
	all: {
		lakas: {
			points: { train: 1 },
			goals: [
				100,
				300,
				700,
				1500,
				3e3
			],
			limit: 6e4
		},
		digma: {
			points: { win: 10 },
			goals: [
				30,
				100,
				200,
				350,
				500
			],
			limit: 6e3
		},
		gawa: {
			points: {
				upgrade: 25,
				gear: 10,
				expedition: 15,
				trade: 5
			},
			goals: [
				30,
				80,
				160,
				280,
				420
			],
			limit: 2e4
		},
		hukbo: {
			points: { train: 1 },
			goals: [
				30,
				100,
				250,
				500,
				900
			],
			limit: 2e4
		},
		puso: {
			points: {
				hatol: 20,
				bond: 10,
				envoy: 10
			},
			goals: [
				40,
				100,
				200,
				320,
				450
			],
			limit: 6e3
		},
		aral: {
			points: { xp: .1 },
			goals: [
				50,
				200,
				500,
				1e3,
				2e3
			],
			limit: 3e5
		}
	},
	chests: [
		{
			resources: {
				ginto: 100,
				palay: 100
			},
			items: {}
		},
		{
			resources: { ginto: 150 },
			items: { aralMedium: 1 }
		},
		{
			resources: { dangal: 30 },
			items: { husay: 2 }
		},
		{
			resources: { ginto: 250 },
			items: {
				aralLarge: 1,
				bituin: 2
			}
		},
		{
			resources: { dangal: 60 },
			items: {
				panawagan: 2,
				perlas: 20
			}
		}
	],
	prizes: [
		{
			to: 1,
			reward: {
				resources: {
					ginto: 1500,
					dangal: 200
				},
				items: {
					panawagan: 5,
					bituin: 6,
					perlas: 100
				}
			}
		},
		{
			to: 3,
			reward: {
				resources: {
					ginto: 1e3,
					dangal: 120
				},
				items: {
					panawagan: 3,
					bituin: 4,
					perlas: 60
				}
			}
		},
		{
			to: 10,
			reward: {
				resources: {
					ginto: 600,
					dangal: 80
				},
				items: {
					panawagan: 2,
					bituin: 2,
					perlas: 40
				}
			}
		},
		{
			to: 50,
			reward: {
				resources: {
					ginto: 300,
					dangal: 40
				},
				items: {
					panawagan: 1,
					perlas: 20
				}
			}
		},
		{
			to: null,
			reward: {
				resources: { ginto: 150 },
				items: { husay: 1 }
			}
		}
	],
	power: {
		building: 12,
		stage: 100,
		hero: 12,
		star: 60,
		skill: 40,
		weapon: 50,
		gear: 25,
		animal: 15,
		troop: [
			2,
			4,
			6
		]
	}
};
// src/content/game/tradition.ts
/** SYS §3: chosen once, small on purpose. PROVISIONAL - NOT CANON: kingdoms that began before this choice existed may still make it. */
var TRADITION_RULES = {
	raises: {
		ilaya: "ginto",
		dagatPulo: "kahoy",
		hagdanan: "palay",
		kasultanan: "bakal",
		amihan: "dangal"
	},
	bonus: .08,
	ugnayan: 10
};
// src/content/game/habagat.ts
var none = {
	resources: {},
	items: {}
};
var perlas = (n) => ({
	resources: {},
	items: { perlas: n }
});
/** Habagat Voyage, SYS §25: +10% success for 5 days; fragments, Perlas and a ship flag. PROVISIONAL - NOT CANON: when it comes, the points and the amounts. */
var HABAGAT_RULES = {
	everyWeeks: 4,
	offset: 3,
	days: 5,
	bonus: .1,
	points: {
		coast: 10,
		strait: 35,
		openSea: 60
	},
	failed: .4,
	chests: [
		{
			at: 20,
			reward: none,
			fragments: 5
		},
		{
			at: 60,
			reward: perlas(20),
			fragments: 0
		},
		{
			at: 120,
			reward: none,
			fragments: 0,
			flag: "flagHabagat",
			again: perlas(30)
		},
		{
			at: 200,
			reward: none,
			fragments: 10
		},
		{
			at: 320,
			reward: perlas(40),
			fragments: 0
		}
	]
};
// src/content/court/marriage.ts
/** PROVISIONAL - NOT CANON: everything here. */
var MARRIAGE_RULES = {
	admires: 55,
	bonus: {
		pamamahala: {
			palay: .04,
			kahoy: .04
		},
		digma: {
			bakal: .04,
			dangal: .04
		},
		kalakalan: {
			ginto: .04,
			tahananTax: .04
		}
	},
	gift: {
		ginto: 300,
		palay: 300,
		dangal: 50
	}
};
// src/content/court/heir-deeds.ts
var H = 36e5;
/** PROVISIONAL - NOT CANON: everything here. */
var HEIR_DEEDS = {
	journeys: {
		fields: {
			from: "youth",
			ms: 4 * H,
			cost: { palay: 60 },
			stories: [[{
				aptitude: "pamamahala",
				renown: 2
			}, {
				aptitude: "digma",
				renown: 1,
				gain: { palay: 80 }
			}], [{
				aptitude: "pamamahala",
				renown: 1,
				gain: { palay: 120 }
			}, {
				aptitude: "kalakalan",
				renown: 2
			}]]
		},
		watch: {
			from: "youth",
			ms: 4 * H,
			cost: { palay: 60 },
			stories: [[{
				aptitude: "digma",
				renown: 2
			}, {
				aptitude: "pamamahala",
				renown: 1,
				gain: { dangal: 5 }
			}], [{
				aptitude: "digma",
				renown: 1,
				gain: { kahoy: 80 }
			}, {
				aptitude: "kalakalan",
				renown: 2
			}]]
		},
		market: {
			from: "youth",
			ms: 4 * H,
			cost: { ginto: 40 },
			stories: [[{
				aptitude: "kalakalan",
				renown: 1,
				gain: { ginto: 80 }
			}, {
				aptitude: "pamamahala",
				renown: 2
			}], [{
				aptitude: "kalakalan",
				renown: 2
			}, {
				aptitude: "digma",
				renown: 1,
				gain: { dangal: 5 }
			}]]
		},
		highlands: {
			from: "adult",
			ms: 8 * H,
			cost: {
				palay: 150,
				ginto: 60
			},
			stories: [[{
				aptitude: "pamamahala",
				renown: 4
			}, {
				aptitude: "kalakalan",
				renown: 3,
				gain: { kahoy: 150 }
			}], [{
				aptitude: "pamamahala",
				renown: 3,
				gain: { dangal: 10 }
			}, {
				aptitude: "digma",
				renown: 4
			}]]
		},
		coast: {
			from: "adult",
			ms: 8 * H,
			cost: {
				palay: 150,
				kahoy: 60
			},
			stories: [[{
				aptitude: "digma",
				renown: 4
			}, {
				aptitude: "pamamahala",
				renown: 3,
				gain: { dangal: 10 }
			}], [{
				aptitude: "digma",
				renown: 3,
				gain: { bakal: 60 }
			}, {
				aptitude: "kalakalan",
				renown: 4
			}]]
		},
		islands: {
			from: "adult",
			ms: 8 * H,
			cost: {
				palay: 100,
				ginto: 100
			},
			stories: [[{
				aptitude: "kalakalan",
				renown: 3,
				gain: { ginto: 200 }
			}, {
				aptitude: "pamamahala",
				renown: 4
			}], [{
				aptitude: "kalakalan",
				renown: 4
			}, {
				aptitude: "digma",
				renown: 3,
				gain: { ginto: 120 }
			}]]
		}
	},
	titles: [
		6,
		20,
		45,
		80
	],
	successorPerTitle: .01,
	border: {
		cap: {
			base: 60,
			perDigma: 1,
			perTitle: 20
		},
		attribute: .4,
		perTitle: 4,
		restMs: 20 * H,
		troops: 70,
		growth: 1.045,
		rise: .4,
		top: 100,
		mixes: [
			{
				bantay: 40,
				talim: 40,
				mamamana: 20,
				sagwan: 0
			},
			{
				bantay: 20,
				talim: 50,
				mamamana: 30,
				sagwan: 0
			},
			{
				bantay: 30,
				talim: 20,
				mamamana: 30,
				sagwan: 20
			}
		],
		renown: 3,
		resources: {
			palay: [60, 10],
			kahoy: [60, 10],
			ginto: [60, 12]
		},
		every: 5,
		items: {
			husay: 1,
			aralMedium: 1
		}
	}
};
var COURT_RULES = {
	unlockKL: 2,
	petitionEveryMs: 288e5,
	maxWaiting: 3,
	axisLimit: 100,
	petitions: [
		{
			id: "famine",
			options: [
				{
					habag: 5,
					cost: { palay: 150 }
				},
				{
					habag: -5,
					gain: { palay: 150 }
				},
				{
					habag: 0,
					cost: { palay: 50 }
				}
			]
		},
		{
			id: "boat",
			options: [
				{
					habag: 5,
					cost: { kahoy: 80 }
				},
				{
					habag: -5,
					gain: { ginto: 40 }
				},
				{
					habag: 0,
					gain: { dangal: 3 }
				}
			]
		},
		{
			id: "field",
			options: [
				{
					habag: 5,
					cost: { ginto: 60 }
				},
				{
					habag: -3,
					gain: { dangal: 3 }
				},
				{
					habag: 2,
					gain: { dangal: 1 }
				}
			]
		},
		{
			id: "granary",
			options: [
				{
					habag: 5,
					cost: { palay: 60 }
				},
				{
					habag: -5,
					gain: { palay: 60 }
				},
				{
					habag: 0,
					gain: { dangal: 2 }
				}
			]
		},
		{
			id: "weights",
			options: [
				{
					habag: 4,
					gain: { dangal: 1 }
				},
				{
					habag: -3,
					gain: { ginto: 60 }
				},
				{
					habag: -6,
					gain: { dangal: 4 }
				}
			]
		},
		{
			id: "toll",
			options: [
				{
					habag: 5,
					cost: { ginto: 60 }
				},
				{
					habag: -5,
					gain: { ginto: 60 }
				},
				{
					habag: 0,
					cost: { ginto: 20 }
				}
			]
		},
		{
			id: "watch",
			options: [
				{
					habag: 4,
					cost: { palay: 50 }
				},
				{
					habag: -5,
					gain: { dangal: 3 }
				},
				{ habag: 0 }
			]
		},
		{
			id: "grove",
			options: [
				{
					habag: 4,
					gain: { dangal: 2 }
				},
				{
					habag: -4,
					gain: { kahoy: 120 }
				},
				{
					habag: 0,
					gain: { kahoy: 40 }
				}
			]
		},
		{
			id: "smith",
			options: [
				{
					habag: 4,
					cost: { bakal: 20 }
				},
				{
					habag: -3,
					cost: { bakal: 10 },
					gain: { ginto: 40 }
				},
				{ habag: 0 }
			]
		},
		{
			id: "raider",
			options: [
				{
					habag: 5,
					cost: { palay: 40 }
				},
				{
					habag: -4,
					gain: { kahoy: 80 }
				},
				{
					habag: 3,
					gain: { dangal: 8 },
					needs: {
						side: "habag",
						at: 20
					}
				}
			]
		},
		{
			id: "feast",
			options: [
				{
					habag: 5,
					cost: { palay: 100 },
					gain: { dangal: 6 }
				},
				{ habag: -5 },
				{
					habag: 0,
					cost: { palay: 40 },
					gain: { dangal: 2 }
				}
			]
		},
		{
			id: "chief",
			options: [
				{
					habag: 4,
					cost: { ginto: 50 },
					gain: { dangal: 5 }
				},
				{
					habag: -6,
					gain: { ginto: 80 }
				},
				{
					habag: -3,
					gain: {
						ginto: 80,
						dangal: 4
					},
					needs: {
						side: "higpit",
						at: 20
					}
				}
			]
		}
	]
};
// src/content/economy/rules.ts
var ECONOMY_RULES = {
	stepMs: 3e5,
	baseProductionPerHour: {
		palay: 90,
		kahoy: 70,
		bakal: 40,
		ginto: 30,
		dangal: 2
	},
	levelGrowth: 1.18,
	maxBonus: 1,
	tahananTaxPerPop: .08,
	storageBase: 1500,
	kamaligBonusBase: 1e3,
	kamaligGrowth: 1.35,
	dangalCapBase: 300,
	dangalCapPerBulwaganLevel: 50,
	offlineCapBaseHours: 8,
	offlineCapHoursPerKamaligLevel: .5,
	hariHousingBase: 40,
	hariHousingPerLevel: 10,
	tahananHousingBase: 80,
	tahananHousingGrowth: 1.22,
	foodPerPopPerHour: .2,
	foodPerTroopPerHour: .25,
	growthRatePerHour: .03,
	growthMinPerHour: 1,
	starvationDeclinePerHour: .95,
	populationFloor: 50,
	starvationCombatModifier: .9,
	epsilon: 1e-6,
	start: {
		resources: {
			palay: 500,
			kahoy: 300,
			bakal: 100,
			ginto: 200,
			dangal: 20
		},
		population: 100,
		buildings: {
			bahayHari: 1,
			palayan: 1,
			kahuyan: 1,
			tahanan: 1,
			minahan: 0,
			pantalan: 0,
			bulwagan: 0,
			kamalig: 0
		}
	}
};
// src/content/heroes/roster.ts
var HERO_RULES = {
	roster: {
		bagwis: {
			heroClass: "mandirigma",
			rarity: "karaniwan",
			strike: "charge",
			joinsAfterStage: 0
		},
		lapuLapu: {
			heroClass: "mandirigma",
			rarity: "bihira",
			strike: "guard",
			joinsAfterStage: 1
		},
		marikit: {
			heroClass: "pantas",
			rarity: "bihira",
			strike: "daze",
			joinsAfterStage: 1
		},
		habagat: {
			heroClass: "mandaragat",
			rarity: "bihira",
			strike: "break",
			joinsAfterStage: 3
		},
		alon: {
			heroClass: "mandaragat",
			rarity: "karaniwan",
			strike: "daze",
			joinsAfterStage: null,
			signature: {
				kind: "voyage",
				value: .05
			}
		},
		lagud: {
			heroClass: "panday",
			rarity: "karaniwan",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "build",
				value: .02
			}
		},
		salihah: {
			heroClass: "pantas",
			rarity: "karaniwan",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "army",
				value: .03
			}
		},
		agum: {
			heroClass: "mandaragat",
			rarity: "karaniwan",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "trade",
				value: .02
			}
		},
		sulayman: {
			heroClass: "mandirigma",
			rarity: "bihira",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "army",
				value: .05
			}
		},
		lakandula: {
			heroClass: "pantas",
			rarity: "dakila",
			strike: "daze",
			joinsAfterStage: null,
			signature: {
				kind: "trade",
				value: .04
			}
		},
		gabriela: {
			heroClass: "mandirigma",
			rarity: "dakila",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "might",
				value: .04
			}
		},
		kudarat: {
			heroClass: "pantas",
			rarity: "alamat",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "saved",
				value: .25
			}
		},
		humabon: {
			heroClass: "pantas",
			rarity: "bihira",
			strike: "daze",
			joinsAfterStage: null,
			signature: {
				kind: "trade",
				value: .03
			}
		},
		diego: {
			heroClass: "mandirigma",
			rarity: "dakila",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "army",
				value: .08
			}
		},
		lamang: {
			heroClass: "mandirigma",
			rarity: "bihira",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "saved",
				value: .2
			}
		},
		humadapnon: {
			heroClass: "mandaragat",
			rarity: "dakila",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "voyage",
				value: .15
			}
		},
		labaw: {
			heroClass: "mandirigma",
			rarity: "alamat",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "might",
				value: .06
			}
		},
		bernardo: {
			heroClass: "panday",
			rarity: "dakila",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "build",
				value: .06
			}
		},
		dagohoy: {
			heroClass: "mandirigma",
			rarity: "dakila",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "saved",
				value: .22
			}
		},
		urduja: {
			heroClass: "mandaragat",
			rarity: "dakila",
			strike: "daze",
			joinsAfterStage: null,
			signature: {
				kind: "might",
				value: .05
			}
		},
		aliguyon: {
			heroClass: "mandirigma",
			rarity: "bihira",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "might",
				value: .03
			}
		},
		nurjana: {
			heroClass: "panday",
			rarity: "alamat",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "build",
				value: .08
			}
		},
		taray: {
			heroClass: "panday",
			rarity: "bihira",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "build",
				value: .04
			}
		},
		anwar: {
			heroClass: "mandaragat",
			rarity: "karaniwan",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "voyage",
				value: .06
			}
		},
		sumuroy: {
			heroClass: "mandaragat",
			rarity: "dakila",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "voyage",
				value: .12
			}
		},
		salamat: {
			heroClass: "pantas",
			rarity: "bihira",
			strike: "daze",
			joinsAfterStage: null,
			signature: {
				kind: "army",
				value: .05
			}
		},
		bantugan: {
			heroClass: "mandirigma",
			rarity: "alamat",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "saved",
				value: .3
			}
		},
		handyong: {
			heroClass: "panday",
			rarity: "dakila",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "army",
				value: .07
			}
		},
		tambuli: {
			heroClass: "mandirigma",
			rarity: "dakila",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "might",
				value: .045
			}
		},
		naimas: {
			heroClass: "pantas",
			rarity: "bihira",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "trade",
				value: .03
			}
		},
		sikatuna: {
			heroClass: "mandaragat",
			rarity: "bihira",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "trade",
				value: .03
			}
		},
		kalangitan: {
			heroClass: "pantas",
			rarity: "dakila",
			strike: "daze",
			joinsAfterStage: null,
			signature: {
				kind: "trade",
				value: .045
			}
		},
		palaris: {
			heroClass: "mandirigma",
			rarity: "dakila",
			strike: "charge",
			joinsAfterStage: null,
			signature: {
				kind: "army",
				value: .08
			}
		},
		tuwaang: {
			heroClass: "mandaragat",
			rarity: "alamat",
			strike: "break",
			joinsAfterStage: null,
			signature: {
				kind: "might",
				value: .065
			}
		},
		agyu: {
			heroClass: "panday",
			rarity: "dakila",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "saved",
				value: .25
			}
		},
		kuyag: {
			heroClass: "mandirigma",
			rarity: "karaniwan",
			strike: "guard",
			joinsAfterStage: null,
			signature: {
				kind: "saved",
				value: .1
			}
		}
	},
	firstLeader: "bagwis",
	attributes: {
		karaniwan: {
			primary: [12, 1],
			secondary: [8, .6],
			skillScale: 1
		},
		bihira: {
			primary: [16, 1.3],
			secondary: [10, .8],
			skillScale: 1.1
		},
		dakila: {
			primary: [20, 1.6],
			secondary: [12, 1],
			skillScale: 1.2
		},
		alamat: {
			primary: [26, 2],
			secondary: [15, 1.2],
			skillScale: 1.35
		}
	},
	primary: {
		mandirigma: ["lakas", "liksi"],
		mandaragat: ["liksi", "pamumuno"],
		babaylan: ["talino", "tatag"],
		panday: ["lakas", "tatag"],
		pantas: ["talino", "pamumuno"]
	},
	active: {
		mandirigma: "sugod",
		mandaragat: "daluyong",
		panday: "hasik",
		pantas: "tuso"
	},
	passive: {
		mandirigma: "tapang",
		mandaragat: "bihasa",
		babaylan: "panalangin",
		panday: "matibay",
		pantas: "mapanuri"
	},
	passiveLevel: 10,
	command: {
		mandirigma: "pangunguna",
		mandaragat: "hangin",
		panday: "armas",
		pantas: "estratehiya"
	},
	commandLevel: 20,
	skillCost: [
		5,
		10,
		20,
		40
	],
	seatsKL: [
		2,
		5,
		8
	],
	posts: {
		palayan: {
			affinity: "babaylan",
			bonus: "palay"
		},
		tahanan: {
			affinity: "babaylan",
			bonus: "tahananTax"
		},
		kahuyan: {
			affinity: "mandaragat",
			bonus: "kahoy"
		},
		pantalan: {
			affinity: "mandaragat",
			bonus: "ginto"
		},
		minahan: {
			affinity: "panday",
			bonus: "bakal"
		},
		pandayan: {
			affinity: "panday",
			bonus: "craftCost"
		},
		sanayan: {
			affinity: "mandirigma",
			bonus: "trainingTime"
		},
		bulwagan: {
			affinity: "pantas",
			bonus: "dangal"
		}
	},
	rarityBase: {
		karaniwan: .03,
		bihira: .05,
		dakila: .08,
		alamat: .12
	},
	perLevel: 5e-4,
	affinityMult: 1.5,
	otherMult: .5,
	maxBonus: .3,
	freeMoveEveryMs: 864e5,
	moveDangal: 20
};
// src/content/game/challenges.ts
/** PROVISIONAL - NOT CANON: everything here. */
var CHALLENGE_RULES = {
	fewShare: .7,
	swiftRounds: 5,
	hard: {
		conditions: [
			"few",
			"guard",
			"alone",
			"rage",
			"swift",
			"guard",
			"few",
			"rage",
			"alone",
			"swift",
			"rage",
			"alone",
			"guard",
			"few",
			"swift",
			"guard",
			"alone",
			"rage",
			"few",
			"swift",
			"guard",
			"few",
			"alone",
			"swift",
			"rage",
			"alone",
			"rage",
			"few",
			"guard",
			"swift",
			"guard",
			"alone",
			"swift",
			"rage",
			"few"
		],
		strength: 1.25,
		troops: 1.15,
		resources: 2,
		heroXp: 2,
		items: {
			husay: 2,
			aralMedium: 1,
			panawagan: 1,
			bituin: 2
		},
		bossItems: {
			husay: 5,
			aralLarge: 1,
			panawagan: 5,
			bituin: 5
		}
	},
	tower: {
		afterStage: 5,
		step: .6,
		firstStage: 3,
		top: 200,
		tries: 5,
		bossEvery: 5,
		resources: {
			palay: [30, 8],
			kahoy: [30, 8],
			ginto: [40, 10]
		},
		heroXp: [20, 5],
		bossItems: {
			panawagan: 1,
			husay: 2,
			bituin: 1
		},
		tenthItems: {
			panawagan: 1,
			husay: 2,
			aralLarge: 1,
			bituin: 3
		}
	},
	rematch: {
		strength: 1.1,
		perWin: .08,
		maxPower: 25,
		items: {
			husay: 3,
			aralLarge: 1,
			panawagan: 1,
			bituin: 4
		},
		resources: {
			ginto: 200,
			dangal: 30
		},
		rewardPerWin: .1,
		heroXp: 100
	}
};
// src/content/game/festival.ts
var item = (items) => ({
	resources: {},
	items
});
/** Pista ng Ani, SYS §25: marks from Palay, Hatol and gifts; decree +25%; Aral, Husay, 5 tokens, a banner; 1 mark = 1 Ginto at the end. PROVISIONAL - NOT CANON: when it comes, its amounts and its prices. */
var FESTIVAL_RULES = {
	everyWeeks: 4,
	offset: 1,
	marks: {
		palayEach: 100,
		palayPerDay: 40,
		hatol: 10,
		gift: 10
	},
	decreeAt: 50,
	decreeBonus: .25,
	shop: {
		aralMedium: {
			price: 20,
			limit: 5,
			reward: item({ aralMedium: 1 })
		},
		husay: {
			price: 25,
			limit: 5,
			reward: item({ husay: 1 })
		},
		aralLarge: {
			price: 60,
			limit: 2,
			reward: item({ aralLarge: 1 })
		},
		panawagan: {
			price: 40,
			limit: 5,
			reward: item({ panawagan: 1 })
		},
		banner: {
			price: 150,
			limit: 1,
			reward: null
		}
	},
	gintoEach: 1
};
// src/content/game/gear.ts
var GEAR_RULES = {
	slots: {
		sandata: "lakas",
		panangga: "tatag",
		kasuotan: "pamumuno",
		alahas: "talino"
	},
	rarity: {
		karaniwan: {
			main: 6,
			minor: 2,
			craftLevel: 1,
			cost: {
				bakal: 40,
				kahoy: 30
			},
			costFactor: 1,
			drop: .3
		},
		bihira: {
			main: 10,
			minor: 4,
			craftLevel: 4,
			cost: {
				bakal: 150,
				kahoy: 80,
				ginto: 120
			},
			costFactor: 2,
			drop: .08
		},
		dakila: {
			main: 16,
			minor: 7,
			craftLevel: 8,
			cost: {
				bakal: 500,
				kahoy: 250,
				ginto: 600
			},
			costFactor: 4,
			drop: 0
		}
	},
	growth: .12,
	maxLevel: 10,
	improve: {
		bakal: 15,
		ginto: 10
	},
	limit: 100
};
// src/content/game/missions.ts
var MISSION_RULES = {
	unlockKL: 2,
	perDay: 5,
	pointsEach: 20,
	pool: {
		collect: {
			target: 500,
			needs: "palayan"
		},
		upgrade: { target: 1 },
		train: {
			target: 50,
			needs: "sanayan"
		},
		win: { target: 2 },
		hatol: {
			target: 1,
			needs: "bulwagan"
		},
		aral: { target: 1 },
		summon: { target: 1 },
		gear: {
			target: 1,
			needs: "pandayan"
		},
		expedition: {
			target: 1,
			needs: "pantalan"
		},
		trade: {
			target: 1,
			needs: "pantalan"
		},
		envoy: {
			target: 1,
			needsKL: 3
		},
		gift: {
			target: 1,
			needsKL: 3
		}
	},
	chests: [
		{
			at: 20,
			reward: {
				resources: { ginto: 200 },
				items: { aralMedium: 1 }
			}
		},
		{
			at: 40,
			reward: {
				resources: { palay: 100 },
				items: { husay: 2 }
			}
		},
		{
			at: 60,
			reward: {
				resources: {},
				items: { panawagan: 1 }
			}
		},
		{
			at: 80,
			reward: {
				resources: { dangal: 40 },
				items: {
					aralLarge: 1,
					bituin: 2
				}
			}
		},
		{
			at: 100,
			reward: {
				resources: {},
				items: {
					panawagan: 1,
					perlas: 20
				}
			}
		}
	],
	weekly: {
		pool: {
			win: {
				target: 15,
				needsKL: 2
			},
			expedition: {
				target: 10,
				needsKL: 2,
				needs: "pantalan"
			},
			bond: {
				target: 20,
				needsKL: 3
			}
		},
		reward: {
			resources: { dangal: 100 },
			items: {
				panawagan: 1,
				bituin: 3
			}
		}
	},
	login: [
		{
			resources: { ginto: 200 },
			items: {}
		},
		{
			resources: { palay: 300 },
			items: {}
		},
		{
			resources: {},
			items: { aralMedium: 1 }
		},
		{
			resources: { kahoy: 200 },
			items: {}
		},
		{
			resources: {},
			items: { husay: 2 }
		},
		{
			resources: {},
			items: { aralLarge: 1 }
		},
		{
			resources: {},
			items: { panawagan: 1 }
		}
	]
};
// src/content/game/sea.ts
var MIN = 6e4;
var HOUR$1 = 60 * MIN;
var SEA_RULES = {
	ships: {
		balangay: {
			level: 1,
			cost: {
				kahoy: 150,
				bakal: 20,
				ginto: 40
			},
			buildMs: 30 * MIN,
			seaworthy: 20
		},
		karakoa: {
			level: 6,
			cost: {
				kahoy: 600,
				bakal: 150,
				ginto: 300
			},
			buildMs: 2 * HOUR$1,
			seaworthy: 45
		}
	},
	places: {
		coast: {
			level: 1,
			ms: HOUR$1,
			risk: 15,
			resources: {
				ginto: 120,
				kahoy: 80
			},
			items: { aralSmall: 1 }
		},
		strait: {
			level: 3,
			ms: 4 * HOUR$1,
			risk: 30,
			resources: {
				ginto: 450,
				bakal: 120,
				dangal: 15
			},
			items: { aralMedium: 1 },
			bonus: {
				chance: .25,
				fragments: 3,
				items: {}
			}
		},
		openSea: {
			level: 6,
			ms: 8 * HOUR$1,
			risk: 45,
			resources: {
				ginto: 1200,
				dangal: 40
			},
			items: { aralLarge: 1 },
			bonus: {
				chance: .4,
				fragments: 5,
				items: { panawagan: 1 }
			}
		}
	},
	slotLevels: [1, 5],
	durability: 100,
	repairKahoy: 3,
	wear: {
		success: 10,
		failure: 30
	},
	minDurability: 30,
	maxShips: 4,
	chance: {
		base: .4,
		perNav: .003,
		perSeaworthy: .004,
		navigator: 1.25,
		min: .05,
		max: .95
	},
	salvage: .3,
	seasonMs: 84 * HOUR$1,
	seasonRisk: {
		habagat: 10,
		amihan: -5
	}
};
// src/content/game/story.ts
/** PROVISIONAL - NOT CANON: the moments, the options and every amount. Each choice has a free option. */
var STORY_CHOICES = {
	rations: {
		afterStage: 11,
		options: [
			{
				habag: 5,
				cost: { palay: 300 },
				gain: { dangal: 5 }
			},
			{
				habag: -5,
				gain: { kahoy: 150 }
			},
			{ habag: 0 }
		]
	},
	aid: {
		afterStage: 14,
		options: [
			{
				habag: 5,
				ugnayan: 5
			},
			{
				habag: 0,
				ugnayan: 2,
				gain: { palay: 250 }
			},
			{
				habag: -5,
				ugnayan: -5,
				gain: {
					palay: 500,
					ginto: 100
				}
			}
		]
	},
	rafts: {
		afterStage: 23,
		options: [
			{
				habag: 5,
				ugnayan: 3,
				cost: { palay: 800 },
				gain: { dangal: 40 }
			},
			{
				habag: 0,
				gain: { dangal: 15 }
			},
			{
				habag: -5,
				ugnayan: -3,
				gain: { kahoy: 600 }
			}
		]
	},
	shore: {
		afterStage: 25,
		options: [
			{
				habag: 5,
				gain: { dangal: 100 }
			},
			{
				habag: 0,
				ugnayan: 8
			},
			{
				habag: 0,
				ugnayan: 3,
				gain: { ginto: 800 }
			}
		]
	},
	forge: {
		afterStage: 28,
		options: [
			{
				habag: 5,
				ugnayan: 3,
				cost: { kahoy: 800 },
				gain: { dangal: 40 }
			},
			{
				habag: 0,
				gain: { dangal: 15 }
			},
			{
				habag: -5,
				ugnayan: -3,
				gain: { bakal: 400 }
			}
		]
	},
	path: {
		afterStage: 33,
		options: [
			{
				habag: 5,
				ugnayan: 3,
				cost: { palay: 900 },
				gain: { dangal: 40 }
			},
			{
				habag: 0,
				gain: { dangal: 15 }
			},
			{
				habag: -5,
				ugnayan: -3,
				gain: { kahoy: 800 }
			}
		]
	},
	wood: {
		afterStage: 35,
		options: [
			{
				habag: 5,
				gain: { dangal: 130 }
			},
			{
				habag: 0,
				ugnayan: 10
			},
			{
				habag: 0,
				ugnayan: 3,
				gain: { kahoy: 1500 }
			}
		]
	},
	gong: {
		afterStage: 30,
		options: [
			{
				habag: 5,
				gain: { dangal: 120 }
			},
			{
				habag: 0,
				ugnayan: 10
			},
			{
				habag: 0,
				ugnayan: 3,
				gain: { ginto: 1e3 }
			}
		]
	}
};
// src/content/game/diplomacy.ts
var HOUR = 36e5;
var DIPLOMACY_RULES = {
	unlockKL: 3,
	specialty: {
		ilaya: "ginto",
		dagatPulo: "kahoy",
		hagdanan: "palay",
		kasultanan: "bakal",
		amihan: "dangal"
	},
	homes: {
		bagwis: "ilaya",
		marikit: "ilaya",
		habagat: "dagatPulo",
		alon: "dagatPulo",
		lagud: "hagdanan",
		salihah: "kasultanan",
		agum: "amihan",
		anwar: "kasultanan",
		nurjana: "kasultanan",
		taray: "amihan",
		tambuli: "dagatPulo",
		naimas: "amihan",
		kuyag: "hagdanan"
	},
	limit: 100,
	dailyGain: 15,
	gift: {
		ginto: 50,
		perDay: 5,
		specialty: 1.5
	},
	envoy: {
		dangal: 20,
		ms: 4 * HOUR,
		base: 4,
		perTalino: 20,
		home: 2,
		perKalakalan: 25
	},
	festival: {
		dangal: 60,
		gain: 8,
		everyDays: 3
	},
	decay: {
		above: 40,
		afterDays: 3
	},
	request: {
		accept: 10,
		decline: -8
	},
	requests: {
		ilaya: [
			{
				id: "ferry",
				cost: { kahoy: 200 }
			},
			{
				id: "tools",
				cost: { bakal: 100 }
			},
			{
				id: "oathFeast",
				cost: { palay: 250 }
			}
		],
		dagatPulo: [
			{
				id: "crews",
				cost: { palay: 250 }
			},
			{
				id: "nails",
				cost: { bakal: 100 }
			},
			{
				id: "wager",
				cost: { ginto: 50 }
			}
		],
		hagdanan: [
			{
				id: "wall",
				cost: { bakal: 100 }
			},
			{
				id: "roofs",
				cost: { kahoy: 200 }
			},
			{
				id: "seed",
				cost: { palay: 250 }
			}
		],
		kasultanan: [
			{
				id: "ribs",
				house: "tabid",
				cost: { kahoy: 200 }
			},
			{
				id: "teacher",
				house: "lawa",
				cost: { ginto: 50 }
			},
			{
				id: "flood",
				house: "ilog",
				cost: { palay: 250 }
			}
		],
		amihan: [
			{
				id: "looms",
				cost: { kahoy: 200 }
			},
			{
				id: "drought",
				cost: { palay: 250 }
			},
			{
				id: "lamp",
				cost: { ginto: 50 }
			}
		]
	},
	trials: {
		ilaya: {
			needed: 1,
			list: [{
				id: "ledger",
				cost: { ginto: 300 }
			}]
		},
		dagatPulo: {
			needed: 1,
			list: [{
				id: "strength",
				stage: 5
			}]
		},
		hagdanan: {
			needed: 1,
			list: [{
				id: "fairness",
				judged: 10
			}]
		},
		kasultanan: {
			needed: 2,
			list: [
				{
					id: "tabid",
					house: "tabid",
					cost: { kahoy: 400 }
				},
				{
					id: "lawa",
					house: "lawa",
					cost: { ginto: 150 }
				},
				{
					id: "ilog",
					house: "ilog",
					cost: { palay: 500 }
				}
			]
		},
		amihan: {
			needed: 1,
			list: [{
				id: "word",
				cost: {
					palay: 300,
					kahoy: 250
				}
			}]
		}
	},
	pact: {
		ugnayan: 50,
		dangal: 150
	},
	guest: {
		dangal: 150,
		rarities: ["karaniwan", "bihira"]
	},
	aid: {
		count: 100,
		troops: {
			ilaya: "bantay",
			dagatPulo: "sagwan",
			hagdanan: "bantay",
			kasultanan: "talim",
			amihan: "mamamana"
		}
	},
	status: {
		hostileBelow: -50,
		waryBelow: -10,
		friendlyFrom: 11
	}
};
var TRADE_RULES = {
	slotLevels: [
		1,
		5,
		9
	],
	units: {
		palay: 1,
		kahoy: 1.2,
		bakal: 2.5,
		ginto: 5
	},
	maxUnits: 1500,
	dailyUnits: 3e3,
	restMs: 2 * HOUR,
	base: .9,
	perLevel: .01,
	perUgnayan: .001,
	specialty: 1.2,
	noSpecialty: 1.05,
	best: 1.1
};
// src/content/game/rules.ts
var b = (unlockKL, palay, kahoy, bakal, ginto) => ({
	unlockKL,
	baseCostL2: {
		palay,
		kahoy,
		bakal,
		ginto
	},
	costGrowth: 1.45,
	t0Minutes: 2
});
var GAME_RULES = {
	economy: ECONOMY_RULES,
	battle: BATTLE_RULES,
	court: COURT_RULES,
	heroes: HERO_RULES,
	consorts: CONSORT_RULES,
	family: FAMILY_RULES,
	visits: VISIT_RULES,
	mail: MAIL_RULES,
	weapons: WEAPON_RULES,
	outfits: OUTFIT_RULES,
	companions: COMPANION_RULES,
	isles: ISLE_RULES,
	heirs: HEIR_RULES,
	deeds: HEIR_DEEDS,
	marriage: MARRIAGE_RULES,
	samahan: SAMAHAN_RULES,
	war: WAR_RULES,
	contest: CONTEST_RULES,
	tradition: TRADITION_RULES,
	habagat: HABAGAT_RULES,
	buildings: {
		bahayHari: {
			unlockKL: 1,
			baseCostL2: {
				kahoy: 150,
				bakal: 30,
				ginto: 100
			},
			costGrowth: 1.6,
			t0Minutes: 5
		},
		palayan: b(1, 0, 100, 0, 40),
		kahuyan: b(1, 80, 50, 0, 40),
		minahan: b(2, 0, 120, 0, 60),
		pandayan: b(2, 0, 120, 40, 80),
		pantalan: b(3, 0, 160, 20, 100),
		kamalig: b(1, 0, 100, 0, 40),
		tahanan: b(1, 120, 100, 0, 40),
		sanayan: b(1, 0, 120, 30, 60),
		bulwagan: b(2, 0, 100, 0, 150)
	},
	maxBuildingLevel: 10,
	buildCostFactorL1: .6,
	buildTimeFactorL1: .5,
	timeGrowth: 1.9,
	cancelRefund: .8,
	hariUpgradeOtherBuildings: 2,
	founderSalvageBakal: 150,
	firstMuster: {
		bantay: 40,
		talim: 40
	},
	troops: {
		bantay: {
			cost: {
				palay: 6,
				kahoy: 3,
				bakal: 2
			},
			secondsPerUnit: 6,
			requires: {
				building: "sanayan",
				level: 1
			}
		},
		talim: {
			cost: {
				palay: 6,
				bakal: 3,
				ginto: 1
			},
			secondsPerUnit: 8,
			requires: {
				building: "sanayan",
				level: 1
			}
		},
		mamamana: {
			cost: {
				palay: 5,
				kahoy: 4,
				bakal: 1
			},
			secondsPerUnit: 7,
			requires: {
				building: "sanayan",
				level: 1
			}
		},
		sagwan: {
			cost: {
				palay: 6,
				kahoy: 5,
				bakal: 1,
				ginto: 2
			},
			secondsPerUnit: 10,
			requires: {
				building: "pantalan",
				level: 1
			}
		}
	},
	ranks: {
		1: {
			stats: 1,
			cost: 1,
			time: 1,
			sanayan: 1
		},
		2: {
			stats: 1.6,
			cost: 2,
			time: 1.5,
			sanayan: 4
		},
		3: {
			stats: 2.5,
			cost: 3.5,
			time: 2,
			sanayan: 7
		}
	},
	trainingSpeedPerLevel: .04,
	armyCap: {
		base: 150,
		perPamumuno: 5,
		perSanayanLevel: 50
	},
	squadsKL: [
		1,
		1,
		3,
		5
	],
	formationUnlockKL: {
		hanay: 1,
		pader: 1,
		sibat: 2
	},
	woundedRecoveryMs: 12e5,
	rewards: {
		ginto: [80, 30],
		palayKahoy: [60, 25],
		aralBase: 2,
		aralStageDivisor: 3,
		panawagan: 1,
		bossPanawagan: 10,
		panawaganCap: 999
	},
	heroXp: {
		curve: [40, 1.5],
		maxLevel: 50,
		levelsPerKL: 5,
		aralSmall: 100,
		aralMedium: 500,
		aralLarge: 2500,
		firstClear: [50, 20]
	},
	repeat: {
		perDay: 10,
		bankMax: 20,
		resetHour: 4,
		resources: .4,
		heroXp: .25
	},
	startPanawagan: 3,
	heroStars: {
		cost: [
			10,
			20,
			40,
			80
		],
		bonus: .1
	},
	missions: MISSION_RULES,
	ruler: RULER_RULES,
	feats: FEAT_RULES,
	shop: SHOP_RULES,
	store: STORE_RULES,
	challenges: CHALLENGE_RULES,
	festival: FESTIVAL_RULES,
	gear: GEAR_RULES,
	sea: SEA_RULES,
	story: STORY_CHOICES,
	finale: FINALE,
	diplomacy: DIPLOMACY_RULES,
	trade: TRADE_RULES,
	summon: {
		rates: {
			karaniwan: .6,
			bihira: .28,
			dakila: .1,
			alamat: .02
		},
		dakilaPity: 20,
		alamatPity: 80,
		choiceAfter: 120,
		duplicateFragments: 10,
		maxAtOnce: 10
	}
};
// src/core/economy/rates.ts
function assertValidEconomyState(s) {
	const bad = (m) => {
		throw new RangeError(`Invalid economy state: ${m}`);
	};
	for (const [k, v] of Object.entries(s.resources)) if (!Number.isFinite(v) || v < 0) bad(`resource ${k}`);
	if (!Number.isFinite(s.population) || s.population <= 0) bad("population");
	if (!Number.isFinite(s.troops) || s.troops < 0) bad("troops");
	for (const [k, v] of Object.entries(s.buildings)) if (!Number.isInteger(v) || v < 0 || v > 10) bad(`building ${k}`);
	if (s.buildings.bahayHari < 1 || s.buildings.tahanan < 1) bad("Bahay-Hari/Tahanan must be level >= 1");
}
// src/core/battle/prng.ts
function createPrng(seed) {
	let a = seed >>> 0;
	return { next() {
		a = a + 0x6d2b79f5 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	} };
}
// src/core/battle/troops.ts
var TROOP_TYPES = [
	"bantay",
	"talim",
	"mamamana",
	"sagwan"
];
// src/core/battle/casualties.ts
/** Decision 23.3: roundHalfUp(total × share/100), integer arithmetic. */
function woundedOf(totalLost, sharePercent) {
	return Math.floor((totalLost * sharePercent + 50) / 100);
}
/**
* Decision 23.3: total wounded = roundHalfUp(totalLost × share); allocated across troop types by largest remainder.
* Whole units ⌊lost_t × share⌋ first; the remaining units go to the largest fractional remainder,
* ties by larger loss count, then canonical order Bantay → Talim → Mamamana → Sagwan. dead_t = lost_t − wounded_t.
*/
function splitCasualties(lost, sharePercent) {
	const wounded = {
		bantay: 0,
		talim: 0,
		mamamana: 0,
		sagwan: 0
	};
	const dead = {
		bantay: 0,
		talim: 0,
		mamamana: 0,
		sagwan: 0
	};
	let totalLost = 0;
	let used = 0;
	const cand = [];
	TROOP_TYPES.forEach((t, i) => {
		totalLost += lost[t];
		wounded[t] = Math.floor(lost[t] * sharePercent / 100);
		used += wounded[t];
		cand.push({
			t,
			r: lost[t] * sharePercent % 100,
			l: lost[t],
			i
		});
	});
	cand.sort((a, b) => b.r - a.r || b.l - a.l || a.i - b.i);
	let remaining = woundedOf(totalLost, sharePercent) - used;
	for (const c of cand) {
		if (remaining <= 0) break;
		if (c.r > 0 && wounded[c.t] < c.l) {
			wounded[c.t] += 1;
			remaining -= 1;
		}
	}
	for (const t of TROOP_TYPES) dead[t] = lost[t] - wounded[t];
	return {
		wounded,
		dead
	};
}
// src/core/battle/skills.ts
/** SYS §11: Effect = Base × RarityScale × (1 + growth × (SkillLv − 1)). */
function skillEffect(base, rarityScale, level, growth) {
	return base * rarityScale * (1 + growth * (level - 1));
}
// src/core/battle/validate.ts
/** Typed error thrown by the public `simulate` for invalid input. The internal resolver does not validate. */
var BattleInputError = class extends Error {
	code;
	field;
	constructor(code, field, message) {
		super(`${code} at ${field}: ${message}`);
		this.name = "BattleInputError";
		this.code = code;
		this.field = field;
	}
};
var ATTRS = [
	"lakas",
	"tatag",
	"liksi",
	"talino",
	"pamumuno"
];
function checkAttributes(a, field) {
	for (const k of ATTRS) if (typeof a[k] !== "number" || !Number.isFinite(a[k])) throw new BattleInputError("NON_FINITE_VALUE", `${field}.${k}`, "must be a finite number");
}
/** Validates the public input against documented ranges only (SYS §11 skill levels 1–5, §15 ≤ 2 lieutenants, §18 Release 1 stages). */
function validateBattleInput(rules, input) {
	const isObj = (v) => typeof v === "object" && v !== null;
	const shape = (ok, field) => {
		if (!ok) throw new BattleInputError("INVALID_CONFIGURATION", field, "missing or malformed");
	};
	shape(isObj(input), "input");
	if (!Number.isInteger(input.stage) || !rules.stages.some((s) => s.stage === input.stage)) throw new BattleInputError("INVALID_STAGE", "stage", `must be one of ${rules.stages.map((s) => s.stage).join(", ")}`);
	const p = input.player;
	shape(isObj(p), "player");
	shape(isObj(p.troops), "player.troops");
	shape(isObj(p.commander), "player.commander");
	shape(Array.isArray(p.lieutenants) && p.lieutenants.every(isObj), "player.lieutenants");
	shape(Array.isArray(p.passives) && p.passives.every(isObj), "player.passives");
	shape(p.active === void 0 || isObj(p.active), "player.active");
	shape(p.command === void 0 || isObj(p.command), "player.command");
	let total = 0;
	for (const t of TROOP_TYPES) {
		const n = p.troops[t];
		if (typeof n !== "number" || !Number.isFinite(n)) throw new BattleInputError("NON_FINITE_VALUE", `player.troops.${t}`, "must be a finite number");
		if (!Number.isSafeInteger(n)) throw new BattleInputError("INVALID_TROOP_COUNT", `player.troops.${t}`, "must be a whole number");
		if (n < 0) throw new BattleInputError("INVALID_TROOP_COUNT", `player.troops.${t}`, "must not be negative");
		total += n;
	}
	if (total === 0) throw new BattleInputError("EMPTY_ARMY", "player.troops", "a deployed army needs at least one troop");
	checkAttributes(p.commander, "player.commander");
	if (p.lieutenants.length > rules.maxLieutenants) throw new BattleInputError("INVALID_CONFIGURATION", "player.lieutenants", `at most ${rules.maxLieutenants}`);
	p.lieutenants.forEach((l, i) => checkAttributes(l, `player.lieutenants[${i}]`));
	if (p.squads !== void 0) {
		shape(isObj(p.squads) && Object.keys(p.squads).every((t) => TROOP_TYPES.includes(t)), "player.squads");
		for (const [t, q] of Object.entries(p.squads)) {
			const f = `player.squads.${t}`;
			shape(isObj(q) && isObj(q.attributes) && (q.strike === void 0 || isObj(q.strike)) && (q.passive === void 0 || isObj(q.passive)), f);
			checkAttributes(q.attributes, `${f}.attributes`);
		}
	}
	if (p.strength !== 1) throw new BattleInputError("INVALID_CONFIGURATION", "player.strength", "must be 1 (stage strength applies to the enemy only)");
	if (p.quality !== void 0 && !(isObj(p.quality) && TROOP_TYPES.every((t) => Number.isFinite(p.quality[t]) && p.quality[t] >= 1))) throw new BattleInputError("INVALID_CONFIGURATION", "player.quality", "must be 1 or more for every troop type");
	if (p.hpBonus !== void 0) throw new BattleInputError("INVALID_CONFIGURATION", "player.hpBonus", "applies to the enemy only");
	if (!Object.hasOwn(rules.formations, p.formation)) throw new BattleInputError("INVALID_CONFIGURATION", "player.formation", "unknown formation");
	if (typeof p.starving !== "boolean") throw new BattleInputError("INVALID_CONFIGURATION", "player.starving", "must be a boolean");
	if (p.attackBonus !== void 0 && (typeof p.attackBonus !== "number" || !Number.isFinite(p.attackBonus) || p.attackBonus < 0)) throw new BattleInputError("INVALID_CONFIGURATION", "player.attackBonus", "must be zero or more");
	const skill = (s, field) => {
		if (!Number.isFinite(s.level) || !Number.isFinite(s.rarityScale)) throw new BattleInputError("NON_FINITE_VALUE", field, "must be finite");
		if (!Number.isInteger(s.level) || s.level < rules.minSkillLevel || s.level > rules.maxSkillLevel) throw new BattleInputError("INVALID_SKILL", `${field}.level`, `must be an integer ${rules.minSkillLevel}–${rules.maxSkillLevel}`);
		if (s.rarityScale <= 0) throw new BattleInputError("INVALID_SKILL", `${field}.rarityScale`, "must be positive");
	};
	if (p.active) {
		if (!Object.hasOwn(rules.activeSkills, p.active.id)) throw new BattleInputError("INVALID_SKILL", "player.active.id", "unknown active skill");
		skill(p.active, "player.active");
	}
	if (p.command) {
		if (!Object.hasOwn(rules.commandSkills, p.command.id)) throw new BattleInputError("INVALID_SKILL", "player.command.id", "unknown command skill");
		skill(p.command, "player.command");
	}
	for (const [t, q] of Object.entries(p.squads ?? {})) {
		const f = `player.squads.${t}`;
		if (q.strike && !Object.hasOwn(rules.squads.strikes, q.strike.kind)) throw new BattleInputError("INVALID_SKILL", `${f}.strike.kind`, "unknown special skill");
		if (q.passive && !Object.hasOwn(rules.passiveSkills, q.passive.id)) throw new BattleInputError("INVALID_SKILL", `${f}.passive.id`, "unknown passive skill");
		if (q.strike) skill(q.strike, `${f}.strike`);
		if (q.passive) skill(q.passive, `${f}.passive`);
	}
	p.passives.forEach((s, i) => {
		const f = `player.passives[${i}]`;
		if (!Object.hasOwn(rules.passiveSkills, s.id)) throw new BattleInputError("INVALID_SKILL", `${f}.id`, "unknown passive skill");
		if (s.holder !== "commander" && s.holder !== "lieutenant") throw new BattleInputError("INVALID_CONFIGURATION", `${f}.holder`, "must be commander or lieutenant");
		if (s.holder === "lieutenant" && p.lieutenants.length === 0) throw new BattleInputError("INVALID_CONFIGURATION", `${f}.holder`, "no lieutenant is configured");
		skill(s, f);
	});
}
// src/core/battle/simulate.ts
var zero = () => ({
	bantay: 0,
	talim: 0,
	mamamana: 0,
	sagwan: 0
});
var copy = (c) => ({ ...c });
function commanderAttack(rules, s, t) {
	let sum = s.commander.lakas + s.commander.liksi;
	const own = t && s.squads?.[t]?.attributes;
	if (own) sum += rules.squads.weight * (own.lakas + own.liksi);
	for (const l of s.lieutenants) sum += rules.lieutenantWeight * (l.lakas + l.liksi);
	return 1 + rules.commanderCoefficient * sum;
}
function commanderDefense(rules, s, t) {
	let sum = s.commander.tatag + s.commander.talino;
	const own = t && s.squads?.[t]?.attributes;
	if (own) sum += rules.squads.weight * (own.tatag + own.talino);
	for (const l of s.lieutenants) sum += rules.lieutenantWeight * (l.tatag + l.talino);
	return 1 + rules.commanderCoefficient * sum;
}
/** Matchup multiplier M(g,h): attacker group g against target group h (SYS §15). */
function matchup(rules, g, h) {
	if (rules.counters[g] === h) return rules.counterAdvantage;
	if (rules.counters[h] === g) return rules.counterDisadvantage;
	return 1;
}
function morale(rules, s) {
	return s.starving ? rules.starvationMorale : 1;
}
function passiveSum(rules, s, t, stat) {
	let sum = 0;
	for (const p of s.passives) {
		const d = rules.passiveSkills[p.id];
		if (d.stat !== stat || d.troop !== "all" && d.troop !== t) continue;
		const w = p.holder === "lieutenant" ? rules.lieutenantPassiveWeight : 1;
		sum += w * skillEffect(d.base, p.rarityScale, p.level, rules.skillLevelGrowth);
	}
	for (const g of TROOP_TYPES) {
		const p = s.squads?.[g]?.passive;
		const d = p && rules.passiveSkills[p.id];
		if (!p || !d || s.troops[g] === 0 || d.stat !== stat || d.troop !== "all" && d.troop !== t) continue;
		sum += (d.troop === g ? rules.squads.passiveOwn : rules.squads.passive) * skillEffect(d.base, p.rarityScale, p.level, rules.skillLevelGrowth);
	}
	return sum;
}
/** SYS §11: strength of the leader's Command skill of this kind; 0 without one. */
function commandEffect(rules, s, kind) {
	const c = s.command;
	const d = c && rules.commandSkills[c.id];
	return c && d && d.kind === kind ? skillEffect(d.base, c.rarityScale, c.level, rules.skillLevelGrowth) : 0;
}
/** A formation's effect; Estratehiya raises its bonuses and leaves its penalties. */
function formation(rules, s, stat) {
	const d = rules.formations[s.formation][stat];
	return 1 + (d > 0 ? d * (1 + commandEffect(rules, s, "formation")) : d);
}
var calm = () => ({
	atkBuff: 0,
	defBuff: 0,
	atkDebuff: 0,
	defDebuff: 0,
	charge: zero(),
	guard: zero()
});
function hpUnit(rules, s, t) {
	return rules.troopStats[t].hp * (s.quality?.[t] ?? 1) * s.strength * (1 + (s.hpBonus ?? 0)) * (1 + passiveSum(rules, s, t, "hp"));
}
function poolOf(rules, s, n) {
	let p = 0;
	for (const t of TROOP_TYPES) p += n[t] * hpUnit(rules, s, t);
	return p;
}
/**
* HP pool without the side's uniform `strength` and `hpBonus` factors, used only for HP%. They cancel out of the ratio;
* leaving them out keeps both terms whole numbers, so equal percentages compare as exactly equal (Decision 23.2).
*/
function pctPool(rules, s, n) {
	return poolOf(rules, {
		...s,
		strength: 1,
		hpBonus: 0
	}, n);
}
var total = (n) => n.bantay + n.talim + n.mamamana + n.sagwan;
/** One side's damage against the other for the current round (before the roll). Returns raw pre-roll damage. */
function baseDamage(rules, atk, atkN, atkFx, def, defN, defFx, weather) {
	const defTotal = total(defN);
	if (defTotal === 0) return 0;
	const form = formation(rules, atk, "atk");
	const lead = 1 + commandEffect(rules, atk, "atk");
	const mor = morale(rules, atk);
	let sum = 0;
	for (const g of TROOP_TYPES) {
		if (atkN[g] === 0) continue;
		const st = rules.troopStats[g];
		const mod = commanderAttack(rules, atk, g) * form * lead * (1 + passiveSum(rules, atk, g, "atk")) * (1 + atkFx.atkBuff) * (1 + atkFx.charge[g]) * (1 + (atk.attackBonus ?? 0)) * (1 - defFx.atkDebuff) * mor;
		const raw = atkN[g] * st.atk * (atk.quality?.[g] ?? 1) * atk.strength * (weather?.[g] ?? 1) * mod;
		let adv = 0;
		for (const h of TROOP_TYPES) adv += defN[h] / defTotal * matchup(rules, g, h);
		sum += raw * adv;
	}
	const dform = formation(rules, def, "def");
	const dmor = morale(rules, def);
	let dsum = 0;
	for (const h of TROOP_TYPES) {
		if (defN[h] === 0) continue;
		const dmod = commanderDefense(rules, def, h) * dform * (1 + passiveSum(rules, def, h, "def")) * (1 + defFx.defBuff) * (1 - atkFx.defDebuff) * dmor;
		dsum += defN[h] * rules.troopStats[h].def * (def.quality?.[h] ?? 1) * def.strength * dmod;
	}
	const defAvg = dsum / defTotal;
	return sum * (100 / (100 + defAvg));
}
/** Applies damage across target groups by HP-pool share; fractional damage is carried per group (SYS §16 step 5). */
function applyDamage(rules, target, n, carry, damage, guard) {
	const pool = poolOf(rules, target, n);
	const losses = zero();
	if (pool <= 0) return losses;
	for (const t of TROOP_TYPES) {
		if (n[t] === 0) continue;
		const unit = hpUnit(rules, target, t);
		carry[t] += damage * (n[t] * unit) * (1 - guard[t]) / pool;
		const l = Math.min(n[t], Math.floor(carry[t] / unit + 1e-9));
		losses[t] = l;
		carry[t] -= l * unit;
		if (l === n[t]) carry[t] = 0;
	}
	for (const t of TROOP_TYPES) n[t] -= losses[t];
	return losses;
}
function snap(rules, s, n, start) {
	return {
		troops: copy(n),
		hpPct: start > 0 ? pctPool(rules, s, n) / start : 0
	};
}
function starsFor(rules, won, hpPct, rounds) {
	if (!won) return 0;
	const r = rules.stars;
	if (hpPct >= r.threeStarMinHp && rounds <= r.threeStarMaxRounds) return 3;
	if (hpPct >= r.twoStarMinHp) return 2;
	return 1;
}
/**
* Internal generic resolver: two independently configured sides, no input validation (used by the public `simulate`
* and by specialized/symmetric tests). Pure and deterministic: same (rules, input, seed) → identical result and event log.
*/
function resolveBattle(rules, input, seed) {
	const { weather, fire, fog } = rules.stages.find((d) => d.stage === input.stage) ?? {};
	const prng = createPrng(seed);
	const sides = {
		player: input.player,
		enemy: input.enemy
	};
	const n = {
		player: copy(input.player.troops),
		enemy: copy(input.enemy.troops)
	};
	const carry = {
		player: zero(),
		enemy: zero()
	};
	const startPool = {
		player: pctPool(rules, sides.player, n.player),
		enemy: pctPool(rules, sides.enemy, n.enemy)
	};
	const opening = (s, round) => round === 1 ? 1 + commandEffect(rules, sides[s], "firstRound") : 1;
	const events = [];
	const hp = (s) => startPool[s] > 0 ? pctPool(rules, sides[s], n[s]) / startPool[s] : 0;
	events.push({
		type: "battle_start",
		player: snap(rules, sides.player, n.player, startPool.player),
		enemy: snap(rules, sides.enemy, n.enemy, startPool.enemy)
	});
	let rounds = 0;
	let reason = "round_limit";
	const fx = {
		player: calm(),
		enemy: calm()
	};
	const lasting = {
		player: [],
		enemy: []
	};
	for (let round = 1; round <= rules.maxRounds; round++) {
		rounds = round;
		const pRoll = rules.damageRollMin + (rules.damageRollMax - rules.damageRollMin) * prng.next();
		const eRoll = rules.damageRollMin + (rules.damageRollMax - rules.damageRollMin) * prng.next();
		events.push({
			type: "round_start",
			round,
			playerRoll: pRoll,
			enemyRoll: eRoll
		});
		const sight = fog?.rounds.includes(round) ? 1 - (1 - fog.hit) * (rules.fogSight[sides.player.formation] ?? 1) : 1;
		if (sight < 1) events.push({
			type: "fog",
			round,
			hit: sight
		});
		for (const side of ["player", "enemy"]) {
			const a = sides[side].active;
			if (a && rules.activeRounds.includes(round)) {
				const d = rules.activeSkills[a.id];
				const eff = skillEffect(d.base, a.rarityScale, a.level, rules.skillLevelGrowth);
				for (let k = 0; k < d.durationRounds; k++) lasting[side].push({
					round: round + k,
					atk: d.target === "self" && d.stat === "atk" ? eff : 0,
					def: d.target === "self" && d.stat === "def" ? eff : 0,
					datk: d.target === "enemy" && d.stat === "atk" ? eff : 0,
					ddef: d.target === "enemy" && d.stat === "def" ? eff : 0
				});
				events.push({
					type: "skill",
					round,
					side,
					skill: a.id,
					effect: eff
				});
			}
		}
		for (const side of ["player", "enemy"]) {
			const f = fx[side] = calm();
			for (const e of lasting[side]) if (e.round === round) {
				f.atkBuff += e.atk;
				f.defBuff += e.def;
				f.atkDebuff += e.datk;
				f.defDebuff += e.ddef;
			}
			for (const t of TROOP_TYPES) {
				const k = sides[side].squads?.[t]?.strike;
				const first = rules.squads.rounds[t];
				if (!k || n[side][t] === 0 || round < first || (round - first) % rules.squads.every !== 0) continue;
				const eff = Math.min(rules.squads.strikeMax, skillEffect(rules.squads.strikes[k.kind], k.rarityScale, k.level, rules.skillLevelGrowth));
				if (k.kind === "charge") f.charge[t] = eff;
				else if (k.kind === "guard") f.guard[t] = eff;
				else if (k.kind === "break") f.defDebuff += eff;
				else f.atkDebuff += eff;
				events.push({
					type: "strike",
					round,
					side,
					troop: t,
					kind: k.kind,
					effect: eff
				});
			}
			f.atkDebuff = Math.min(rules.squads.strikeMax, f.atkDebuff);
			f.defDebuff = Math.min(rules.squads.strikeMax, f.defDebuff);
		}
		const dmgP = baseDamage(rules, sides.player, n.player, fx.player, sides.enemy, n.enemy, fx.enemy, weather) * pRoll * opening("player", round) * sight;
		const dmgE = baseDamage(rules, sides.enemy, n.enemy, fx.enemy, sides.player, n.player, fx.player, weather) * eRoll * opening("enemy", round);
		const lossE = applyDamage(rules, sides.enemy, n.enemy, carry.enemy, dmgP, fx.enemy.guard);
		const lossP = applyDamage(rules, sides.player, n.player, carry.player, dmgE, fx.player.guard);
		events.push({
			type: "attack",
			round,
			side: "player",
			damage: dmgP,
			losses: lossE,
			targetRemaining: copy(n.enemy),
			targetHpPct: hp("enemy")
		});
		events.push({
			type: "attack",
			round,
			side: "enemy",
			damage: dmgE,
			losses: lossP,
			targetRemaining: copy(n.player),
			targetHpPct: hp("player")
		});
		if (fire?.rounds.includes(round)) {
			const burn = (s) => {
				const lost = zero();
				for (const t of TROOP_TYPES) {
					lost[t] = Math.floor(n[s][t] * fire.loss * (rules.fireShelter[sides[s].formation] ?? 1));
					n[s][t] -= lost[t];
				}
				return lost;
			};
			events.push({
				type: "fire",
				round,
				losses: {
					player: burn("player"),
					enemy: burn("enemy")
				},
				player: snap(rules, sides.player, n.player, startPool.player),
				enemy: snap(rules, sides.enemy, n.enemy, startPool.enemy)
			});
		}
		events.push({
			type: "round_end",
			round,
			player: snap(rules, sides.player, n.player, startPool.player),
			enemy: snap(rules, sides.enemy, n.enemy, startPool.enemy)
		});
		if (total(n.player) === 0 || total(n.enemy) === 0) {
			reason = "elimination";
			break;
		}
	}
	const pHp = hp("player");
	const winner = pHp > hp("enemy") ? "player" : "enemy";
	const stars = starsFor(rules, winner === "player", pHp, rounds);
	events.push({
		type: "battle_end",
		winner,
		reason,
		rounds,
		stars
	});
	const sideResult = (s) => {
		const start = sides[s].troops;
		const lost = zero();
		for (const t of TROOP_TYPES) lost[t] = start[t] - n[s][t];
		const { wounded, dead } = splitCasualties(lost, rules.woundedSharePercent);
		return {
			startTroops: copy(start),
			remainingTroops: copy(n[s]),
			lost,
			wounded,
			dead,
			hpPct: hp(s)
		};
	};
	return {
		schemaVersion: 1,
		stage: input.stage,
		winner,
		reason,
		rounds,
		stars,
		player: sideResult("player"),
		enemy: sideResult("enemy"),
		events
	};
}
// src/core/battle/api.ts
/** A battle against an enemy the game built from other rules than the stage table. Only the player's side is validated. */
function skirmish(rules, player, enemy, stage, seed) {
	validateBattleInput(rules, {
		stage: rules.stages[0]?.stage ?? 1,
		player
	});
	return resolveBattle(rules, {
		stage,
		player,
		enemy
	}, seed);
}
/** Two players' armies: `attacker` is shown as the player and `defender` as the enemy. Both are validated. The result's stage is 0. */
function duel(rules, attacker, defender, seed) {
	const stage = rules.stages[0]?.stage ?? 1;
	validateBattleInput(rules, {
		stage,
		player: attacker
	});
	validateBattleInput(rules, {
		stage,
		player: defender
	});
	return resolveBattle(rules, {
		stage: 0,
		player: attacker,
		enemy: defender
	}, seed);
}
// src/core/game/ranks.ts
var NONE = {
	bantay: 0,
	talim: 0,
	mamamana: 0,
	sagwan: 0
};
var NO_RANKS = [NONE, NONE];
var each = (f) => ({
	bantay: f("bantay"),
	talim: f("talim"),
	mamamana: f("mamamana"),
	sagwan: f("sagwan")
});
var rankCount = (troops, ranks, t) => [
	troops[t] - ranks[0][t] - ranks[1][t],
	ranks[0][t],
	ranks[1][t]
];
/** Which ranks march when `troops` of `available` are sent. PROVISIONAL - NOT CANON: the strongest first. */
function strongest(available, troops) {
	const third = each((t) => Math.min(troops[t], available[1][t]));
	return [each((t) => Math.min(troops[t] - third[t], available[0][t])), third];
}
/** SYS §14 stats of each type as a multiple of rank 1. PROVISIONAL - NOT CANON: a mixed group fights at its average. */
var quality = (rules, troops, ranks) => each((t) => {
	if (troops[t] === 0) return 1;
	const c = rankCount(troops, ranks, t);
	return (c[0] * rules.ranks[1].stats + c[1] * rules.ranks[2].stats + c[2] * rules.ranks[3].stats) / troops[t];
});
// src/core/game/week.ts
var NEW_WEEK = {
	wins: 0,
	voyages: 0,
	bonds: {},
	claimed: []
};
var NEW_LOGIN = {
	day: 0,
	last: null
};
var weeklyProgress = (w, id) => id === "win" ? w.wins : id === "expedition" ? w.voyages : Math.max(0, ...Object.values(w.bonds));
// src/core/game/contest.ts
var contestIn = (rules, week) => rules.contest.order[week % rules.contest.order.length];
var isCount$1 = (v) => Number.isSafeInteger(v) && v >= 0;
function isContest(rules, x) {
	if (typeof x !== "object" || x === null) return false;
	const c = x;
	if (!isCount$1(c.week) || !isCount$1(c.points) || c.base !== null && !isCount$1(c.base) || !isCount$1(c.prized) || c.prized > 0 && c.prized >= c.week || !Array.isArray(c.opened)) return false;
	const { goals } = rules.contest.all[contestIn(rules, c.week)];
	return new Set(c.opened).size === c.opened.length && c.opened.every((i) => isCount$1(i) && i < goals.length && c.points >= goals[i]);
}
// src/core/game/hero-level.ts
/** SYS §10: XP to go from `level` to the next one. */
var xpToNext = (rules, level) => Math.round(rules.heroXp.curve[0] * level ** rules.heroXp.curve[1]);
/** SYS §10: min(50, 5 × KL). */
var heroLevelCap = (rules, s) => Math.min(rules.heroXp.maxLevel, rules.heroXp.levelsPerKL * kingdomLevel(s));
/** XP above the cap is kept and counts once the kingdom grows. PROVISIONAL - NOT CANON. */
function heroLevel(rules, s, id) {
	const cap = heroLevelCap(rules, s);
	let level = 1;
	for (let left = s.heroXp[id]; level < cap && left >= xpToNext(rules, level); level++) left -= xpToNext(rules, level);
	return level;
}
// src/core/game/posts.ts
var heroJoined = (r, s, id) => {
	const { joinsAfterStage: n } = r.roster[id];
	if (n === null) return s.summon.called.includes(id) || Object.values(s.ties).some((t) => t.guest === id);
	return n === 0 || (s.stageStars[n - 1] ?? 0) > 0;
};
var seatCount = (r, s) => r.seatsKL.filter((kl) => kingdomLevel(s) >= kl).length;
var postOf = (s, id) => Object.keys(s.posts.seats).find((b) => s.posts.seats[b] === id) ?? null;
/** Index of the heir this hero is teaching. */
var tutorOf = (s, id) => {
	const i = s.heirs.findIndex((h) => h.tutor?.hero === id);
	return i < 0 ? null : i;
};
/** The captain of a ship at sea or an envoy on a journey, until they are welcomed home. */
var isAway = (s, id) => s.sea.ships.some((x) => x.voyage?.captain === id) || Object.values(s.ties).some((t) => t.envoy?.hero === id);
// src/core/game/heirs.ts
var APTITUDES = [
	"pamamahala",
	"digma",
	"kalakalan"
];
var STAGES = [
	"adult",
	"youth",
	"child",
	"infant"
];
var heirStage = (rules, h, now) => STAGES.find((x) => now - h.bornUtcMs >= rules.heirs.stageAtMs[x]) ?? "infant";
var tutorSubject = (rules, id) => rules.heirs.tutors[rules.heroes.roster[id].heroClass] ?? null;
function lessonTime(rules, h, a, now) {
	const running = h.tutor && tutorSubject(rules, h.tutor.hero) === a ? Math.max(0, now - h.tutor.sinceUtcMs) : 0;
	return Math.min(rules.heirs.maxTaught * rules.heirs.lessonMs, h.taughtMs[a] + running);
}
/** Birth value plus one point for each full day of lessons, up to +20 (SYS §23). */
var aptitude = (rules, h, a, now) => Math.min(100, h.born[a] + Math.floor(lessonTime(rules, h, a, now) / rules.heirs.lessonMs));
/** +0.1% for each point above 50, up to +5%; never a penalty. */
var roleWorth = (rules, h, role, now) => {
	const r = rules.heirs;
	return Math.min(r.roleMax, Math.max(0, r.rolePerPoint * (aptitude(rules, h, r.roles[role], now) - r.roleBase)));
};
var roleBonus = (rules, s, role, now) => s.heirs.reduce((sum, h) => h.role === role ? sum + roleWorth(rules, h, role, now) : sum, 0);
// src/core/game/companion.ts
/** All growth needed to reach a level. */
var growthAt = (rules, level) => rules.companions.step * level * (level - 1) / 2;
var mostGrowth = (rules) => growthAt(rules, rules.companions.max);
function companionLevel(rules, growth) {
	let level = 1;
	while (level < rules.companions.max && growth >= growthAt(rules, level + 1)) level += 1;
	return level;
}
var companionOf = (s, hero) => Object.entries(s.companions ?? {}).find(([, c]) => c.hero === hero)?.[0] ?? null;
/** What the animal at the hero's side adds to one attribute. */
function companionAttribute(rules, s, hero, k) {
	const id = companionOf(s, hero);
	return id && rules.companions.all[id].attribute === k ? companionLevel(rules, s.companions[id].growth) * rules.companions.bonus : 0;
}
var day = (x) => x === null || Number.isSafeInteger(x);
function isCompanions(rules, s, x) {
	if (typeof x !== "object" || x === null || Array.isArray(x)) return false;
	const heroes = Object.values(x).map((c) => c?.hero).filter((h) => h != null);
	return new Set(heroes).size === heroes.length && Object.entries(x).every(([id, c]) => Object.hasOwn(rules.companions.all, id) && kingdomLevel(s) >= rules.companions.all[id].joinsKL && typeof c === "object" && c !== null && Number.isSafeInteger(c.growth) && c.growth >= 0 && c.growth <= mostGrowth(rules) && day(c.fed) && day(c.played) && (c.hero === null || typeof c.hero === "string" && Object.hasOwn(rules.heroes.roster, c.hero) && heroJoined(rules.heroes, s, c.hero)));
}
// src/core/game/looks.ts
function isLooks(rules, s, x) {
	const l = x;
	const list = (v) => Array.isArray(v) && new Set(v).size === v.length && v.every((id) => typeof id === "string" && Object.hasOwn(rules.shop.all, id));
	if (typeof l !== "object" || l === null || !list(l.owned) || !list(l.on) || !l.on.every((id) => l.owned.includes(id))) return false;
	const shown = (kind) => l.on.filter((id) => rules.shop.all[id].kind === kind).length;
	return shown("frame") <= 1 && shown("flag") <= 1 && shown("banner") + (s.banner.hung ? 1 : 0) <= 1;
}
// src/core/game/festival.ts
var NEW_FESTIVAL = {
	week: null,
	marks: 0,
	earned: 0,
	day: 0,
	grain: 0,
	decree: false,
	bought: {}
};
var NO_BANNER = {
	owned: false,
	hung: false
};
// src/core/game/heir-title.ts
/** 0 = no title yet. */
var titleOf = (rules, h) => rules.deeds.titles.filter((n) => h.renown >= n).length;
// src/core/game/marriage.ts
var isSpouse = (rules, x) => {
	const p = x;
	return typeof p === "object" && p !== null && rules.heirs.names.includes(p.name) && Number.isInteger(p.heir) && p.heir >= 0 && p.heir < rules.heirs.birthKL.length && typeof p.best === "string" && Object.hasOwn(rules.marriage.bonus, p.best) && Number.isSafeInteger(p.atUtcMs) && p.atUtcMs >= 0;
};
// src/core/game/ruler.ts
var NEW_RULER = {
	xp: 0,
	gifts: 1
};
/** SYS §1: XP to go from `level` to the next one. */
var rulerXpToNext = (rules, level) => Math.round(rules.ruler.curve[0] * level ** rules.ruler.curve[1]);
function rulerLevelAt(rules, xp) {
	let level = 1;
	for (let left = xp; level < rules.ruler.maxLevel && left >= rulerXpToNext(rules, level); level++) left -= rulerXpToNext(rules, level);
	return level;
}
var buildXp = (rules, toLevel) => rules.ruler.xp.build * toLevel;
var firstWinXp = (rules, stage) => rules.ruler.xp.firstWin[0] + rules.ruler.xp.firstWin[1] * stage;
// src/core/game/consorts.ts
/** Whether she has come to court. */
function arrived(rules, s, id) {
	const { arrivesAfterStage: after, town } = rules.consorts.people[id];
	if (town) return s.consorts[id].street >= town.talks.length;
	return after === 0 || (s.stageStars[after - 1] ?? 0) > 0;
}
/** 1 for strangers, up to the number of levels. */
var bondLevel = (rules, bond) => rules.family.levels.filter((n) => bond >= n).length;
// src/core/game/household.ts
var supporterOf = (s, hero) => Object.keys(s.consorts).find((id) => s.consorts[id].hero === hero) ?? null;
/** How much her first attribute grows, as a fraction. */
var supportOf = (rules, s, id) => {
	const { support: u, title } = rules.family;
	return u.base + (bondLevel(rules, s.consorts[id].bond) - 1) * u.perLevel + (s.consorts[id].title ? title.support : 0);
};
/** What the woman behind this hero adds to one attribute, as a fraction. */
function supportFor(rules, s, hero, k) {
	const her = supporterOf(s, hero);
	if (!her) return 0;
	const [first, second] = rules.family.support.skills[her];
	return k === first ? supportOf(rules, s, her) : k === second ? supportOf(rules, s, her) / 2 : 0;
}
// src/core/game/weapon.ts
var noWeapons = (rules) => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 0]));
var weaponAttribute = (rules, s, id, k) => rules.heroes.primary[rules.heroes.roster[id].heroClass].includes(k) ? s.weapons[id] * rules.weapons.attribute : 0;
/** What the hero's special skill is multiplied by. */
var weaponStrike = (rules, level) => 1 + rules.weapons.strike * level;
// src/core/game/leader.ts
/** SYS §9 attributes at the hero's level and stars plus equipment (SYS §12), which Armas strengthens for the leader; and the SYS §11 skills: active from the start, passive from level 10, command from level 20. */
function commanderFor(rules, s, id) {
	const r = rules.heroes;
	const { heroClass, rarity } = r.roster[id];
	const level = heroLevel(rules, s, id);
	const { primary, secondary, skillScale } = r.attributes[rarity];
	const command = level >= r.commandLevel ? r.command[heroClass] : void 0;
	const skills = s.heroSkills[id];
	const c = command && s.leader === id ? rules.battle.commandSkills[command] : void 0;
	const armas = 1 + (c?.kind === "gear" ? skillEffect(c.base, skillScale, skills.command, rules.battle.skillLevelGrowth) : 0);
	const worn = gearBonus(rules, s, id);
	const at = (k) => {
		const [base, growth] = r.primary[heroClass].includes(k) ? primary : secondary;
		return (base + growth * (level - 1)) * (1 + rules.heroStars.bonus * (s.heroStars[id] - 1)) * (1 + supportFor(rules, s, id, k)) + (worn[k] + weaponAttribute(rules, s, id, k)) * armas + companionAttribute(rules, s, id, k);
	};
	const skill = r.active[heroClass];
	return {
		attributes: {
			lakas: at("lakas"),
			tatag: at("tatag"),
			liksi: at("liksi"),
			talino: at("talino"),
			pamumuno: at("pamumuno")
		},
		...skill ? { active: {
			id: skill,
			level: skills.active,
			rarityScale: skillScale
		} } : {},
		...command ? { command: {
			id: command,
			level: skills.command,
			rarityScale: skillScale
		} } : {},
		passives: level >= r.passiveLevel ? [{
			id: r.passive[heroClass],
			level: skills.passive,
			rarityScale: skillScale,
			holder: "commander"
		}] : []
	};
}
/** The same hero in front of one kind of troops: the passive skill from level 10, and a special skill as strong as the active one, which the hero's own weapon strengthens. */
function squadFor(rules, s, id) {
	const { attributes, passives: [p] } = commanderFor(rules, s, id);
	const { rarity, strike } = rules.heroes.roster[id];
	return {
		attributes,
		strike: {
			kind: strike,
			level: s.heroSkills[id].active,
			rarityScale: rules.heroes.attributes[rarity].skillScale * weaponStrike(rules, s.weapons[id])
		},
		...p ? { passive: {
			id: p.id,
			level: p.level,
			rarityScale: p.rarityScale
		} } : {}
	};
}
/** SYS §13: a hero with a court post, or teaching an heir, cannot go to battle; nor can a captain or an envoy on a journey. */
var heroBusy = (s, id) => postOf(s, id) !== null || tutorOf(s, id) !== null || isAway(s, id);
var placed = (q, f) => Object.fromEntries(TROOP_TYPES.map((t) => [t, f(q[t] ?? null, t) ?? null]));
var squadPlaces = (rules, s) => rules.squadsKL.filter((kl) => kingdomLevel(s) >= kl).length;
/** The heroes who fight now: they need troops to lead, and SYS §13 keeps those with a court duty away. */
var squadsReady = (s, troops) => placed(s.squads, (h, t) => h && troops[t] > 0 && !heroBusy(s, h) ? h : null);
// src/core/game/signature.ts
/** What one hero adds by leading or sailing; 0 if their signature is another kind. */
var signature = (rules, id, kind) => {
	const x = rules.heroes.roster[id].signature;
	return x?.kind === kind ? x.value : 0;
};
// src/core/game/diplomacy.ts
var factionIds = (rules) => Object.keys(rules.diplomacy.specialty);
var STRANGER_TIE = {
	ugnayan: 0,
	gained: 0,
	gifted: 0,
	envoyDay: null,
	festivalDay: null,
	contactDay: null,
	requestDay: null,
	answered: 0,
	trials: [],
	pact: false,
	guest: null,
	envoy: null
};
var newTies = (rules) => Object.fromEntries(factionIds(rules).map((f) => [f, STRANGER_TIE]));
var newTrade = (rules) => ({ slots: rules.trade.slotLevels.map(() => ({
	readyUtcMs: 0,
	sent: 0
})) });
/** SYS §19: allied = a pact and Ugnayan of 50 or more. */
var isAllied = (rules, s, f) => Object.hasOwn(s.ties, f) && s.ties[f].pact && s.ties[f].ugnayan >= rules.diplomacy.pact.ugnayan;
// src/core/game/sweep.ts
var DAY = 864e5;
var shift = (rules, anchorOffsetMin) => anchorOffsetMin * 6e4 + rules.repeat.resetHour * 36e5;
/** SYS §27: floor((utc - anchorOffset - 04:00) / 24 h). */
var dayIndexAt = (rules, anchorOffsetMin, utcMs) => Math.floor((utcMs - shift(rules, anchorOffsetMin)) / DAY);
var newSweep = (rules, anchorOffsetMin, utcMs) => ({
	bank: rules.repeat.perDay,
	dayIndex: dayIndexAt(rules, anchorOffsetMin, utcMs),
	anchorOffsetMin
});
// src/core/game/challenge-state.ts
var bossStages = (rules) => rules.battle.stages.filter((d) => d.boss).map((d) => d.stage);
var newChallenge = (rules) => ({
	hard: rules.battle.stages.map(() => 0),
	floor: 0,
	tries: rules.challenges.tower.tries,
	power: bossStages(rules).map(() => 0),
	beaten: bossStages(rules).map(() => false)
});
// src/core/game/habagat.ts
function isHabagat(rules, x) {
	const h = x;
	const count = (n) => Number.isSafeInteger(n) && n >= 0;
	return typeof h === "object" && h !== null && Number.isSafeInteger(h.week) && h.week % rules.habagat.everyWeeks === rules.habagat.offset && count(h.points) && Array.isArray(h.opened) && new Set(h.opened).size === h.opened.length && h.opened.every((i) => count(i) && i < rules.habagat.chests.length && h.points >= rules.habagat.chests[i].at);
}
// src/core/game/missions.ts
var newMissions = (battleSeed) => ({
	list: [],
	chests: [],
	seed: (battleSeed ^ 461845907) >>> 0
});
// src/core/game/gear.ts
var newGear = (battleSeed) => ({
	items: [],
	nextId: 1,
	seed: (battleSeed ^ 625341585) >>> 0
});
/** SYS §12: ItemStat = Base x (1 + 0.12 x level), for the main and the minor attribute. */
function gearStats(rules, i) {
	const { main, minor } = rules.gear.rarity[i.rarity];
	const grow = 1 + rules.gear.growth * i.level;
	return {
		main: main * grow,
		minor: minor * grow
	};
}
function gearBonus(rules, s, id) {
	const sum = {
		lakas: 0,
		tatag: 0,
		liksi: 0,
		talino: 0,
		pamumuno: 0
	};
	for (const i of s.gear.items) {
		if (i.hero !== id) continue;
		const { main, minor } = gearStats(rules, i);
		sum[rules.gear.slots[i.slot]] += main;
		sum[i.minor] += minor;
	}
	return sum;
}
// src/core/game/sea.ts
var newSea = (battleSeed) => ({
	ships: [],
	nextId: 1,
	seed: (battleSeed ^ 0x51ed270b) >>> 0,
	fragments: 0
});
var voyageSlots = (rules, s) => rules.sea.slotLevels.filter((l) => buildingLevel(s, "pantalan") >= l).length;
// src/core/game/visits.ts
var newVisits = (rules) => ({
	fullAtUtcMs: null,
	met: Object.fromEntries(townIds(rules).map((id) => [id, 0]))
});
var townIds = (rules) => Object.keys(rules.visits.people);
// src/core/game/mail.ts
var NEW_MAIL = {
	read: [],
	day: null
};
// src/core/game/feat-state.ts
var NEW_FEATS = {
	wins: 0,
	voyages: 0,
	claimed: []
};
// src/core/game/hero-skill.ts
var SKILL_SLOTS = [
	"active",
	"passive",
	"command"
];
var FIRST_SKILLS = {
	active: 1,
	passive: 1,
	command: 1
};
// src/core/game/summon.ts
/** Summons have their own seed, so battles never change what is called next. */
var newSummon = (battleSeed) => ({
	called: [],
	sinceDakila: 0,
	sinceAlamat: 0,
	total: 0,
	choiceUsed: false,
	fragments: 0,
	seed: (battleSeed ^ 0x5bd1e995) >>> 0
});
// src/core/game/state.ts
var NO_SQUADS = {
	bantay: null,
	talim: null,
	mamamana: null,
	sagwan: null
};
var NEW_FAMILY = {
	moments: 0,
	lastUtcMs: null
};
var STRANGER = {
	trust: 0,
	scenes: 0,
	meals: 0,
	lastMetUtcMs: null,
	status: "guest",
	bond: 0,
	dates: 0,
	lastDateUtcMs: null,
	lastGiftUtcMs: null,
	gifts: [],
	talks: 0,
	festival: false,
	street: 0,
	room: false,
	title: false,
	hero: null
};
var NEW_CONSORTS = {
	hiyas: STRANGER,
	ligaya: STRANGER,
	mayumi: STRANGER,
	sinag: STRANGER,
	himig: STRANGER,
	sidlak: STRANGER,
	marilag: STRANGER,
	luningning: STRANGER
};
var NO_POSTS = {
	seats: {},
	lastFreeUtcMs: null
};
var NEW_COURT = {
	habag: 0,
	judged: 0,
	waiting: 0,
	nextPetitionUtcMs: null
};
var NO_TROOPS = {
	bantay: 0,
	talim: 0,
	mamamana: 0,
	sagwan: 0
};
var troopTotal = (c) => c.bantay + c.talim + c.mamamana + c.sagwan;
var addTroops = (a, b, sign = 1) => ({
	bantay: a.bantay + sign * b.bantay,
	talim: a.talim + sign * b.talim,
	mamamana: a.mamamana + sign * b.mamamana,
	sagwan: a.sagwan + sign * b.sagwan
});
function buildingLevel(s, id) {
	return id === "sanayan" || id === "pandayan" ? s.facilities[id] : s.economy.buildings[id];
}
var kingdomLevel = (s) => s.economy.buildings.bahayHari;
function createInitialGameState(rules, economy, battleSeed) {
	return {
		economy,
		facilities: {
			sanayan: 0,
			pandayan: 0
		},
		builder: null,
		builder2: null,
		ruler: NEW_RULER,
		feats: NEW_FEATS,
		training: null,
		army: {
			available: NO_TROOPS,
			ranks: NO_RANKS,
			wounded: []
		},
		inventory: {
			panawagan: rules.startPanawagan,
			aralSmall: 0,
			aralMedium: 0,
			aralLarge: 0,
			husay: 0,
			perlas: 0,
			bituin: 0
		},
		stageStars: rules.battle.stages.map(() => 0),
		choices: {
			rations: null,
			aid: null,
			rafts: null,
			shore: null,
			forge: null,
			gong: null,
			path: null,
			wood: null
		},
		ending: null,
		flags: {
			founderSalvageGranted: false,
			firstMusterUsed: false
		},
		battleSeed: battleSeed >>> 0,
		court: NEW_COURT,
		posts: NO_POSTS,
		consorts: NEW_CONSORTS,
		family: NEW_FAMILY,
		visits: newVisits(rules),
		mail: NEW_MAIL,
		weapons: noWeapons(rules),
		outfits: {},
		challenge: newChallenge(rules),
		festival: NEW_FESTIVAL,
		banner: NO_BANNER,
		heirs: [],
		successor: null,
		border: 0,
		leader: rules.heroes.firstLeader,
		squads: NO_SQUADS,
		summon: newSummon(battleSeed),
		missions: newMissions(battleSeed),
		week: NEW_WEEK,
		login: NEW_LOGIN,
		gear: newGear(battleSeed),
		sea: newSea(battleSeed),
		ties: newTies(rules),
		trade: newTrade(rules),
		heroSkills: Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, FIRST_SKILLS])),
		heroStars: Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 1])),
		heroXp: Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 0]))
	};
}
// src/core/game/army.ts
var validCounts = (c) => TROOP_TYPES.every((t) => Number.isSafeInteger(c[t]) && c[t] >= 0);
var woundedTotal = (s) => s.army.wounded.reduce((a, w) => addTroops(a, w.troops), NO_TROOPS);
/** SYS §15. Applied to the deployed army only; whether wounded count toward it is still open and is not needed here. */
function armyCap(rules, s) {
	const c = rules.armyCap;
	return Math.floor((c.base + c.perPamumuno * commanderFor(rules, s, s.leader).attributes.pamumuno + c.perSanayanLevel * buildingLevel(s, "sanayan")) * (1 + signature(rules, s.leader, "army")) + 1e-9);
}
/** SYS §17: Kingdom Level a stage's chapter needs. */
var stageKL = (rules, stage) => rules.battle.stages.find((d) => d.stage === stage)?.kingdomLevel ?? 1e400;
/** Whether these troops can march now, whoever they fight. */
function checkArmy(rules, s, o) {
	if (heroBusy(s, s.leader)) return {
		ok: false,
		code: "COMMANDER_AWAY"
	};
	return checkTroops(rules, s, o, armyCap(rules, s));
}
/** The troops themselves, whoever leads them. */
function checkTroops(rules, s, o, cap) {
	const kl = Object.hasOwn(rules.formationUnlockKL, o.formation) ? rules.formationUnlockKL[o.formation] : 1e400;
	if (kingdomLevel(s) < kl) return {
		ok: false,
		code: "FORMATION_LOCKED",
		amount: kl
	};
	if (!validCounts(o.troops)) return {
		ok: false,
		code: "INVALID_AMOUNT"
	};
	if (TROOP_TYPES.some((t) => o.troops[t] > s.army.available[t])) return {
		ok: false,
		code: "NOT_ENOUGH_TROOPS"
	};
	if (troopTotal(o.troops) === 0) return {
		ok: false,
		code: "EMPTY_ARMY"
	};
	if (o.ally && !isAllied(rules, s, o.ally)) return {
		ok: false,
		code: "NOT_ALLIED"
	};
	return troopTotal(o.troops) > cap ? {
		ok: false,
		code: "OVER_ARMY_CAP",
		amount: cap
	} : void 0;
}
/** SYS §19: 100 troops of the ally's own kind. */
var aidTroops = (rules, ally) => ally ? {
	...NO_TROOPS,
	[rules.diplomacy.aid.troops[ally]]: rules.diplomacy.aid.count
} : NO_TROOPS;
/** The player's army for a battle: leader, a hero for each kind of troops, troops and marshal. */
function playerSide(rules, s, o, nowUtcMs) {
	const { attributes, active, command, passives } = commanderFor(rules, s, s.leader);
	const troops = addTroops(o.troops, aidTroops(rules, o.ally));
	const ready = squadsReady(s, troops);
	const squads = Object.fromEntries(TROOP_TYPES.flatMap((t) => ready[t] ? [[t, squadFor(rules, s, ready[t])]] : []));
	const ranked = quality(rules, troops, strongest(s.army.ranks, o.troops));
	const might = 1 + signature(rules, s.leader, "might");
	return {
		troops,
		quality: {
			bantay: ranked.bantay * might,
			talim: ranked.talim * might,
			mamamana: ranked.mamamana * might,
			sagwan: ranked.sagwan * might
		},
		commander: attributes,
		lieutenants: [],
		squads,
		formation: o.formation,
		strength: 1,
		starving: s.economy.starving,
		attackBonus: roleBonus(rules, s, "marshal", nowUtcMs),
		...active ? { active } : {},
		...command ? { command } : {},
		passives
	};
}
// src/core/game/arena.ts
/** An army for the Arena, by the same limits as in the campaign. No ally joins. */
function arenaSide(rules, s, o, nowUtcMs) {
	const { bantay, talim, mamamana, sagwan } = o.troops;
	const order = {
		stage: 0,
		troops: {
			bantay,
			talim,
			mamamana,
			sagwan
		},
		formation: o.formation
	};
	return checkArmy(rules, s, order) ?? {
		ok: true,
		side: playerSide(rules, s, order, nowUtcMs),
		army: {
			leader: s.leader,
			troops: order.troops,
			formation: o.formation,
			squads: squadsReady(s, order.troops)
		}
	};
}
/** `a` attacks and `b` defends. The defender wins a tie, as in the campaign (Decision 23). */
var arenaBattle = (rules, a, b, seed) => duel(rules.battle, a, b, seed);
/** The same report as a campaign battle, so that the same screen can show it. Nobody dies in the Arena. */
var arenaReport = (result, mine, rival) => ({
	result,
	own: {
		sent: mine.troops,
		standing: addTroops(mine.troops, result.player.lost, -1),
		wounded: NO_TROOPS,
		dead: NO_TROOPS
	},
	aid: null,
	leader: mine.leader,
	squads: mine.squads ?? NO_SQUADS,
	reward: null,
	found: null,
	repeat: false,
	party: [],
	rival
});
// src/core/game/samahan.ts
/** Alliances of players. The server keeps them; the game only writes down what they bring. */
function giantSide(rules, id) {
	const g = rules.samahan.giant;
	const a = g.attributes;
	return {
		troops: {
			...NO_TROOPS,
			bantay: g.body
		},
		commander: {
			lakas: a,
			tatag: a,
			liksi: a,
			talino: a,
			pamumuno: a
		},
		lieutenants: [],
		formation: "hanay",
		strength: g.strength,
		starving: false,
		passives: [],
		hpBonus: g.hpBonus,
		active: {
			id: g.skills[id],
			level: 1,
			rarityScale: 1
		}
	};
}
/** Sends an army against the giant. All the damage counts, and everyone goes home unhurt. */
function strikeGiant(rules, side, army, giant, seed) {
	const result = skirmish(rules.battle, side, giantSide(rules, giant.id), 0, seed);
	const damage = result.events.reduce((n, e) => n + (e.type === "attack" && e.side === "player" ? Math.round(e.damage) : 0), 0);
	return {
		result,
		own: {
			sent: army.troops,
			standing: addTroops(army.troops, result.player.lost, -1),
			wounded: NO_TROOPS,
			dead: NO_TROOPS
		},
		aid: null,
		leader: army.leader,
		squads: army.squads ?? NO_SQUADS,
		reward: null,
		found: null,
		repeat: false,
		party: [],
		giant: {
			...giant,
			damage
		}
	};
}
var KEPT = 4;
var isGiants = (rules, x) => Array.isArray(x) && x.length <= KEPT && x.every((g, i) => typeof g === "object" && g !== null && Number.isSafeInteger(g.week) && Number.isInteger(g.tiers) && g.tiers > 0 && g.tiers <= rules.samahan.giant.rewards.length && (i === 0 || x[i - 1].week < g.week));
// src/core/game/war.ts
/** One to three stars for a won attack, by the strength the attacker has left; none for a lost one. */
function warStars(rules, r) {
	return r.winner !== "player" ? 0 : 1 + rules.war.stars.filter((x) => r.player.hpPct >= x).length;
}
// src/core/game/isles.ts
var SIGN = {
	"~": "sea",
	S: "landing",
	".": "path",
	f: "find",
	t: "tale",
	x: "battle",
	b: "chief"
};
var placesOf = (isle) => [...isle.rows.join("")].map((c) => SIGN[c] ?? "sea");
function neighborsOf(rules, isle, tile) {
	const w = rules.isles.columns;
	const x = tile % w;
	return [
		x > 0 ? tile - 1 : -1,
		x < w - 1 ? tile + 1 : -1,
		tile - w,
		tile + w
	].filter((t) => t >= 0 && t < w * isle.rows.length);
}
var isleOpen = (rules, s, id) => kingdomLevel(s) >= rules.isles.all[id].unlockKL;
function isIsles(rules, s, x) {
	const o = x;
	if (typeof o !== "object" || o === null || o.fullAtUtcMs !== null && !Number.isSafeInteger(o.fullAtUtcMs) || typeof o.seen !== "object" || o.seen === null || Array.isArray(o.seen) || o.guide !== null && !(typeof o.guide === "string" && Object.hasOwn(rules.heroes.roster, o.guide) && heroJoined(rules.heroes, s, o.guide))) return false;
	return Object.entries(o.seen).every(([id, v]) => {
		if (!Object.hasOwn(rules.isles.all, id) || !isleOpen(rules, s, id) || typeof v?.tiles !== "string" || !/^[012]+$/.test(v.tiles)) return false;
		const isle = rules.isles.all[id];
		const places = placesOf(isle);
		const { tiles } = v;
		const reached = /* @__PURE__ */ new Set([places.indexOf("landing")]);
		for (const t of reached) if (tiles[t] === "2") {
			for (const k of neighborsOf(rules, isle, t)) if (tiles[k] !== "0") reached.add(k);
		}
		return tiles.length === places.length && tiles[places.indexOf("landing")] === "2" && Number.isInteger(v.at) && tiles[v.at] !== void 0 && tiles[v.at] !== "0" && [...tiles].every((c, i) => c === "0" || reached.has(i) && places[i] !== "sea" && (c === "2" || ![
			"landing",
			"path",
			"find"
		].includes(places[i])));
	});
}
// src/core/game/store.ts
function isStore(rules, x) {
	const t = x;
	if (typeof t !== "object" || t === null || !rules.store.limits.includes(t.limit) || !Array.isArray(t.orders)) return false;
	const whole = (n) => Number.isSafeInteger(n) && n >= 0;
	return new Set(t.orders.map((o) => o?.id)).size === t.orders.length && t.orders.every((o) => typeof o === "object" && o !== null && typeof o.id === "string" && o.id !== "" && o.id.length <= 80 && Object.hasOwn(rules.store.packs, o.pack) && whole(o.php) && whole(o.atUtcMs));
}
// src/core/game/challenge.ts
/** Hard mode opens a chapter once its boss has been beaten, one stage after the other. */
var hardOpen = (rules, s, stage) => {
	const def = rules.battle.stages.find((d) => d.stage === stage);
	return def !== void 0 && rules.battle.stages.every((d) => d.chapter !== def.chapter || (s.stageStars[d.stage - 1] ?? 0) > 0) && (stage === 1 || (s.challenge.hard[stage - 2] ?? 0) > 0);
};
var towerOpen = (rules, s) => (s.stageStars[rules.challenges.tower.afterStage - 1] ?? 0) > 0;
// src/core/game/hero-star.ts
/** Fragments spent on a hero with this many stars. */
var starSpent = (rules, star) => rules.heroStars.cost.slice(0, star - 1).reduce((a, b) => a + b, 0);
// src/core/game/story.ts
var NO_CHOICES = {
	rations: null,
	aid: null,
	rafts: null,
	shore: null,
	forge: null,
	gong: null,
	path: null,
	wood: null
};
// src/core/game/finale.ts
var endingFor = (rules, allies) => allies >= rules.finale.allies.consensus ? "consensus" : allies >= rules.finale.allies.arms ? "arms" : "council";
var councilOpen = (rules, s) => (s.stageStars[rules.finale.afterStage - 1] ?? 0) > 0;
var SaveValidationError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "SaveValidationError";
	}
};
var RES = [
	"palay",
	"kahoy",
	"bakal",
	"ginto",
	"dangal"
];
var BLD = [
	"bahayHari",
	"palayan",
	"kahuyan",
	"minahan",
	"pantalan",
	"bulwagan",
	"tahanan",
	"kamalig"
];
var isRec = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Strict structural validation of untrusted JSON. Throws SaveValidationError. */
function parseSaveDocument(raw, rules) {
	const fail = (m) => {
		throw new SaveValidationError(m);
	};
	if (!isRec(raw)) return fail("document is not an object");
	const { schemaVersion, lastSavedUtcMs, clockChangeFlag, settleRemainderMs, economy } = raw;
	if (schemaVersion !== 42) fail("unexpected schemaVersion");
	if (!Number.isInteger(lastSavedUtcMs)) fail("lastSavedUtcMs");
	if (typeof clockChangeFlag !== "boolean") fail("clockChangeFlag");
	if (!Number.isInteger(settleRemainderMs) || settleRemainderMs < 0 || settleRemainderMs >= rules.economy.stepMs) fail("settleRemainderMs out of range");
	if (!isRec(economy) || !isRec(economy.resources) || !isRec(economy.buildings)) fail("economy");
	const e = economy;
	const resources = e.resources;
	const buildings = e.buildings;
	for (const k of RES) if (typeof resources[k] !== "number") fail(`resource ${k}`);
	for (const k of BLD) if (typeof buildings[k] !== "number") fail(`building ${k}`);
	if (typeof e.population !== "number" || typeof e.troops !== "number" || typeof e.starving !== "boolean") fail("economy scalars");
	const state = economy;
	try {
		assertValidEconomyState(state);
	} catch (err) {
		fail(err.message);
	}
	parseGame(raw, rules, state, fail);
	return raw;
}
var isCount = (v) => Number.isSafeInteger(v) && v >= 0;
var isTime = (v) => Number.isSafeInteger(v);
function parseGame(raw, rules, economy, fail) {
	const { facilities, builder, builder2, ruler, feats, training, army, inventory, stageStars, choices, ending, flags, battleSeed, court, posts, consorts, family, visits, mail, weapons, outfits, challenge, festival, banner, heirs, successor, border, leader, squads, heroXp, sweep, summon, heroStars, heroSkills, missions, week, login, gear, sea, ties, trade, lastSavedUtcMs } = raw;
	const isLevel = (v) => isCount(v) && v <= rules.maxBuildingLevel;
	const isTroops = (v) => isRec(v) && TROOP_TYPES.every((t) => isCount(v[t]));
	const isRanks = (v, of) => Array.isArray(v) && v.length === 2 && v.every(isTroops) && isRec(of) && TROOP_TYPES.every((t) => v[0][t] + v[1][t] <= of[t]);
	if (!isRec(facilities) || !isLevel(facilities.sanayan) || !isLevel(facilities.pandayan)) return fail("facilities");
	if (!isRec(ruler) || !isCount(ruler.xp) || !isCount(ruler.gifts) || ruler.gifts < 1 || ruler.gifts > rulerLevelAt(rules, ruler.xp)) return fail("ruler");
	if (builder2 !== null && (!isRec(builder) || !isRec(builder2) || builder2.building === builder.building || rulerLevelAt(rules, ruler.xp) < rules.ruler.secondBuilder)) return fail("second builder");
	for (const o of [builder, builder2]) {
		if (o === null) continue;
		if (!isRec(o) || typeof o.building !== "string" || !Object.hasOwn(rules.buildings, o.building) || !isLevel(o.toLevel) || !isTime(o.startUtcMs) || !isTime(o.endUtcMs) || !isRec(o.paid)) return fail("builder");
		const b = o.building;
		const level = b === "sanayan" || b === "pandayan" ? facilities[b] : economy.buildings[b];
		if (o.toLevel !== level + 1) return fail("builder level");
		if (o.helped !== void 0 && (!isCount(o.helped) || o.helped < 1 || o.helped > rules.samahan.help.max)) return fail("builder help");
		for (const [k, v] of Object.entries(o.paid)) if (!RES.includes(k) || !isCount(v)) return fail("builder cost");
	}
	if (training !== null && (!isRec(training) || !isTroops(training.troops) || ![
		1,
		2,
		3
	].includes(training.rank) || ![
		0,
		1,
		2
	].includes(training.from) || training.from >= training.rank || !isTime(training.startUtcMs) || !isTime(training.endUtcMs))) return fail("training");
	if (!isRec(army) || !isTroops(army.available) || !isRanks(army.ranks, army.available) || !Array.isArray(army.wounded) || !army.wounded.every((w) => isRec(w) && isTroops(w.troops) && isRanks(w.ranks, w.troops) && isTime(w.readyUtcMs))) return fail("army");
	const g = raw;
	if (troopTotal(g.army.available) + troopTotal(woundedTotal(g)) !== economy.troops) return fail("troop total");
	if (!isRec(inventory) || ![
		"panawagan",
		"aralSmall",
		"aralMedium",
		"aralLarge",
		"husay",
		"perlas",
		"bituin"
	].every((k) => isCount(inventory[k])) || inventory.panawagan > rules.rewards.panawaganCap) return fail("inventory");
	if (!Array.isArray(stageStars) || stageStars.length !== rules.battle.stages.length || !stageStars.every((v, i) => isCount(v) && v <= 3 && (v === 0 || i === 0 || stageStars[i - 1] > 0))) return fail("stageStars");
	if (!isRec(flags) || typeof flags.founderSalvageGranted !== "boolean" || typeof flags.firstMusterUsed !== "boolean") return fail("flags");
	if (!isCount(battleSeed) || battleSeed > 0xffffffff) return fail("battleSeed");
	const { axisLimit, maxWaiting } = rules.court;
	if (!isRec(court) || !Number.isSafeInteger(court.habag) || Math.abs(court.habag) > axisLimit || !isCount(court.judged) || !isCount(court.waiting) || court.waiting > maxWaiting || court.nextPetitionUtcMs !== null && !isTime(court.nextPetitionUtcMs) || court.waiting === maxWaiting && court.nextPetitionUtcMs !== null) return fail("court");
	if (!isRec(sea) || !isCount(sea.nextId) || !isCount(sea.seed) || sea.seed > 0xffffffff || !isCount(sea.fragments) || !Array.isArray(sea.ships) || sea.ships.length > rules.sea.maxShips || sea.ships.length > 0 && economy.buildings.pantalan < 1 || new Set(sea.ships.map((x) => isRec(x) ? x.id : null)).size !== sea.ships.length || !sea.ships.every((x) => isRec(x) && isCount(x.id) && x.id < sea.nextId && typeof x.kind === "string" && Object.hasOwn(rules.sea.ships, x.kind) && isCount(x.durability) && x.durability <= rules.sea.durability && isTime(x.readyUtcMs) && (x.voyage === null || isRec(x.voyage) && x.durability >= rules.sea.minDurability && typeof x.voyage.to === "string" && Object.hasOwn(rules.sea.places, x.voyage.to) && typeof x.voyage.captain === "string" && Object.hasOwn(rules.heroes.roster, x.voyage.captain) && isTime(x.voyage.startUtcMs) && isTime(x.voyage.endUtcMs) && typeof x.voyage.chance === "number" && x.voyage.chance >= 0 && x.voyage.chance <= 1 && isCount(x.voyage.seed) && x.voyage.seed <= 0xffffffff && (x.voyage.feast === void 0 || x.voyage.feast === true)))) return fail("sea");
	const dip = rules.diplomacy;
	const isDay = (v) => v === null || Number.isInteger(v);
	if (!isRec(ties) || Object.keys(ties).length !== factionIds(rules).length || !factionIds(rules).every((f) => {
		const t = ties[f];
		return isRec(t) && Number.isInteger(t.ugnayan) && Math.abs(t.ugnayan) <= dip.limit && isCount(t.gained) && t.gained <= dip.dailyGain && isCount(t.gifted) && t.gifted <= Math.min(t.gained, dip.gift.perDay) && isDay(t.requestDay) && isCount(t.answered) && typeof t.pact === "boolean" && Array.isArray(t.trials) && new Set(t.trials).size === t.trials.length && t.trials.every((x) => dip.trials[f].list.some((y) => y.id === x)) && (!t.pact || t.trials.length >= dip.trials[f].needed) && (t.guest === null || t.pact && typeof t.guest === "string" && Object.hasOwn(dip.homes, t.guest) && dip.homes[t.guest] === f && rules.heroes.roster[t.guest].joinsAfterStage === null && !(isRec(summon) && Array.isArray(summon.called) && summon.called.includes(t.guest))) && isDay(t.envoyDay) && isDay(t.festivalDay) && isDay(t.contactDay) && (t.envoy === null || isRec(t.envoy) && typeof t.envoy.hero === "string" && Object.hasOwn(rules.heroes.roster, t.envoy.hero) && isTime(t.envoy.startUtcMs) && isTime(t.envoy.endUtcMs) && isCount(t.envoy.worth) && t.envoy.worth <= dip.limit);
	})) return fail("ties");
	if (!isRec(trade) || !Array.isArray(trade.slots) || trade.slots.length !== rules.trade.slotLevels.length || !trade.slots.every((x) => isRec(x) && isTime(x.readyUtcMs) && typeof x.sent === "number" && x.sent >= 0 && x.sent <= rules.trade.dailyUnits)) return fail("trade");
	const u = rules.summon;
	const ids = Object.keys(rules.heroes.roster);
	if (!isRec(heroStars) || Object.keys(heroStars).length !== ids.length || !ids.every((id) => {
		const v = heroStars[id];
		return isCount(v) && v >= 1 && v <= rules.heroStars.cost.length + 1;
	})) return fail("heroStars");
	const spent = ids.reduce((sum, id) => sum + starSpent(rules, heroStars[id]), 0);
	if (!isRec(summon) || !Array.isArray(summon.called) || new Set(summon.called).size !== summon.called.length || !summon.called.every((h) => typeof h === "string" && Object.hasOwn(rules.heroes.roster, h) && rules.heroes.roster[h].joinsAfterStage === null) || !isCount(summon.total) || !isCount(summon.sinceDakila) || summon.sinceDakila >= u.dakilaPity || !isCount(summon.sinceAlamat) || summon.sinceAlamat >= u.alamatPity || summon.sinceDakila > summon.sinceAlamat || summon.sinceAlamat > summon.total || typeof summon.choiceUsed !== "boolean" || summon.choiceUsed && summon.total < u.choiceAfter || !isCount(summon.fragments) || summon.fragments + spent !== sea.fragments + (summon.total + (summon.choiceUsed ? 1 : 0) - summon.called.length) * u.duplicateFragments || !isCount(summon.seed) || summon.seed > 0xffffffff) return fail("summon");
	if (!ids.every((id) => heroStars[id] === 1 || heroJoined(rules.heroes, g, id))) return fail("heroStars");
	if (!isRec(heroSkills) || Object.keys(heroSkills).length !== ids.length || !ids.every((id) => {
		const k = heroSkills[id];
		return isRec(k) && Object.keys(k).length === SKILL_SLOTS.length && SKILL_SLOTS.every((slot) => isCount(k[slot]) && k[slot] >= 1 && k[slot] <= rules.battle.maxSkillLevel && (k[slot] === 1 || heroJoined(rules.heroes, g, id) && rules.heroes[slot][rules.heroes.roster[id].heroClass] !== void 0));
	})) return fail("heroSkills");
	const e = rules.gear;
	if (!isRec(gear) || !isCount(gear.nextId) || !isCount(gear.seed) || gear.seed > 0xffffffff || !Array.isArray(gear.items) || gear.items.length > e.limit || !gear.items.every((i) => isRec(i) && isCount(i.id) && i.id < gear.nextId && typeof i.slot === "string" && Object.hasOwn(e.slots, i.slot) && typeof i.rarity === "string" && Object.hasOwn(e.rarity, i.rarity) && isCount(i.level) && i.level <= e.maxLevel && [
		"lakas",
		"tatag",
		"liksi",
		"talino",
		"pamumuno"
	].includes(i.minor) && i.minor !== e.slots[i.slot] && (i.hero === null || typeof i.hero === "string" && Object.hasOwn(rules.heroes.roster, i.hero) && heroJoined(rules.heroes, g, i.hero)))) return fail("gear");
	const heroes = Object.keys(rules.heroes.roster);
	if (!isRec(weapons) || Object.keys(weapons).length !== heroes.length || !heroes.every((id) => isCount(weapons[id]) && weapons[id] <= rules.weapons.metal.length && (weapons[id] === 0 || heroJoined(rules.heroes, g, id)))) return fail("weapons");
	if (!isRec(outfits) || !Object.entries(outfits).every(([id, on]) => typeof on === "boolean" && Object.hasOwn(rules.outfits, id) && heroJoined(rules.heroes, g, id))) return fail("outfits");
	const wornAt = g.gear.items.filter((i) => i.hero !== null).map((i) => `${i.hero} ${i.slot}`);
	if (new Set(wornAt).size !== wornAt.length || new Set(g.gear.items.map((i) => i.id)).size !== g.gear.items.length) return fail("gear");
	const { pool, perDay, chests, pointsEach } = rules.missions;
	if (!isRec(missions) || !Array.isArray(missions.list) || !Array.isArray(missions.chests) || !isCount(missions.seed) || missions.seed > 0xffffffff || ![0, perDay].includes(missions.list.length) || !missions.list.every((m) => isRec(m) && typeof m.id === "string" && Object.hasOwn(pool, m.id) && typeof m.progress === "number" && m.progress >= 0 && m.progress <= pool[m.id].target && typeof m.claimed === "boolean" && (!m.claimed || m.progress === pool[m.id].target)) || new Set(missions.list.map((m) => m.id)).size !== missions.list.length) return fail("missions");
	const points = missions.list.filter((m) => m.claimed).length * pointsEach;
	if (new Set(missions.chests).size !== missions.chests.length || !missions.chests.every((c) => chests.some((x) => x.at === c) && c <= points)) return fail("missions");
	const { weekly, login: gifts } = rules.missions;
	if (!isRec(week) || !isCount(week.wins) || !isCount(week.voyages) || !isRec(week.bonds) || !Array.isArray(week.claimed) || new Set(week.claimed).size !== week.claimed.length || !Object.entries(week.bonds).every(([f, n]) => factionIds(rules).includes(f) && typeof n === "number" && Number.isFinite(n) && n > 0) || !week.claimed.every((id) => typeof id === "string" && Object.hasOwn(weekly.pool, id) && weeklyProgress(g.week, id) >= weekly.pool[id].target)) return fail("week");
	if (!isRec(feats) || !isCount(feats.wins) || !isCount(feats.voyages) || feats.wins < week.wins || feats.voyages < week.voyages || !Array.isArray(feats.claimed) || new Set(feats.claimed).size !== feats.claimed.length || ruler.xp < feats.claimed.length * rules.feats.xp || !feats.claimed.every((id) => typeof id === "string" && Object.hasOwn(rules.feats.all, id))) return fail("achievements");
	if (!isRec(login) || !isCount(login.day) || login.day >= gifts.length || !(login.last === null ? login.day === 0 : Number.isInteger(login.last) && login.last <= g.sweep.dayIndex)) return fail("login");
	const captains = g.sea.ships.flatMap((x) => x.voyage ? [x.voyage.captain] : []);
	if (captains.length > voyageSlots(rules, g) || new Set(captains).size !== captains.length || !captains.every((h) => heroJoined(rules.heroes, g, h))) return fail("sea");
	const envoys = Object.values(g.ties).flatMap((t) => t.envoy ? [t.envoy.hero] : []);
	const abroad = [...captains, ...envoys];
	if (new Set(abroad).size !== abroad.length || !envoys.every((h) => heroJoined(rules.heroes, g, h))) return fail("envoys");
	if (!isRec(posts) || !isRec(posts.seats) || posts.lastFreeUtcMs !== null && !isTime(posts.lastFreeUtcMs)) return fail("posts");
	const seated = Object.entries(posts.seats);
	if (seated.length > seatCount(rules.heroes, g) || new Set(seated.map(([, h]) => h)).size !== seated.length || !seated.every(([b, h]) => Object.hasOwn(rules.heroes.posts, b) && buildingLevel(g, b) > 0 && typeof h === "string" && Object.hasOwn(rules.heroes.roster, h) && heroJoined(rules.heroes, g, h) && !abroad.includes(h))) return fail("posts");
	if (typeof leader !== "string" || !Object.hasOwn(rules.heroes.roster, leader) || !heroJoined(rules.heroes, g, leader)) return fail("leader");
	const front = isRec(squads) ? Object.values(squads).filter((h) => h !== null) : [];
	if (!isRec(squads) || Object.keys(squads).length !== TROOP_TYPES.length || !TROOP_TYPES.every((t) => Object.hasOwn(squads, t)) || front.length > squadPlaces(rules, g) || (/* @__PURE__ */ new Set([leader, ...front])).size !== front.length + 1 || !front.every((h) => typeof h === "string" && Object.hasOwn(rules.heroes.roster, h) && heroJoined(rules.heroes, g, h))) return fail("squads");
	const roster = Object.keys(rules.heroes.roster);
	if (!isRec(heroXp) || Object.keys(heroXp).length !== roster.length || !roster.every((id) => typeof heroXp[id] === "number" && isCount(heroXp[id] / rules.repeat.heroXp) && (heroXp[id] === 0 || heroJoined(rules.heroes, g, id)))) return fail("heroXp");
	if (!isRec(sweep) || !isCount(sweep.bank) || sweep.bank > rules.repeat.bankMax || !Number.isSafeInteger(sweep.dayIndex) || !Number.isSafeInteger(sweep.anchorOffsetMin) || Math.abs(sweep.anchorOffsetMin) > 1440) return fail("sweep");
	if (!isRec(consorts) || Object.keys(consorts).length !== Object.keys(rules.consorts.people).length) return fail("consorts");
	for (const id of Object.keys(rules.consorts.people)) {
		const b = consorts[id];
		const total = rules.consorts.people[id].scenes.length;
		if (!isRec(b) || !isCount(b.trust) || b.trust > rules.consorts.maxTrust || !isCount(b.scenes) || b.scenes > total || !isCount(b.meals) || b.lastMetUtcMs !== null && !isTime(b.lastMetUtcMs) || ![
			"guest",
			"friend",
			"consort"
		].includes(b.status) || b.status === "consort" !== (b.scenes === total) || !isCount(b.street) || b.street > (rules.consorts.people[id].town?.talks.length ?? 0) || b.street > 0 && isRec(visits) && visits.fullAtUtcMs === null || typeof b.room !== "boolean" || typeof b.title !== "boolean" || b.hero !== null && !(typeof b.hero === "string" && Object.hasOwn(rules.heroes.roster, b.hero)) || !arrived(rules, g, id) && (b.trust !== 0 && b.street === 0 || b.scenes !== 0 || b.meals !== 0 || b.lastMetUtcMs !== null || b.status !== "guest" || b.bond !== 0 || b.lastGiftUtcMs !== null)) return fail("consorts");
		const { gifts } = b;
		if (!isCount(b.bond) || !isCount(b.dates) || !isCount(b.talks) || typeof b.festival !== "boolean" || b.lastDateUtcMs !== null && !isTime(b.lastDateUtcMs) || b.lastGiftUtcMs !== null && !isTime(b.lastGiftUtcMs) || b.lastDateUtcMs === null !== (b.dates === 0) || b.dates > 0 && b.scenes < rules.family.datesAfterScenes || !Array.isArray(gifts) || new Set(gifts).size !== gifts.length || !gifts.every((x) => typeof x === "string" && Object.hasOwn(rules.family.gifts, x)) || b.lastGiftUtcMs === null !== (gifts.length === 0) || b.talks > rules.family.talksAt.filter((n) => bondLevel(rules, b.bond) >= n).length || b.festival && bondLevel(rules, b.bond) < rules.family.festivalDressLevel || b.room && bondLevel(rules, b.bond) < rules.family.room.level || b.title && bondLevel(rules, b.bond) < rules.family.title.level || b.status === "guest" && (b.room || b.title || b.hero !== null)) return fail("bond");
		if (b.hero !== null && (!heroJoined(rules.heroes, g, b.hero) || supporterOf(g, b.hero) !== id)) return fail("support");
	}
	if (!isRec(family) || !isCount(family.moments) || family.lastUtcMs !== null && !isTime(family.lastUtcMs) || family.lastUtcMs === null !== (family.moments === 0)) return fail("family");
	if (!isRec(mail) || !Array.isArray(mail.read) || new Set(mail.read).size !== mail.read.length || !mail.read.every((id) => typeof id === "string" && Object.hasOwn(rules.mail.letters, id)) || !(mail.day === null || Number.isInteger(mail.day) && isRec(sweep) && mail.day <= sweep.dayIndex)) return fail("mail");
	const people = rules.visits.people;
	if (!isRec(visits) || !isRec(visits.met) || Object.keys(visits.met).length !== Object.keys(people).length || !Object.keys(people).every((id) => isCount(visits.met[id])) || visits.fullAtUtcMs !== null && !isTime(visits.fullAtUtcMs) || visits.fullAtUtcMs === null !== (Object.values(visits.met).every((n) => n === 0) && Object.values(g.consorts).every((b) => b.street === 0))) return fail("visits");
	const r = rules.heirs;
	const inRange = (v, max) => isRec(v) && APTITUDES.every((a) => isCount(v[a]) && v[a] <= max);
	if (ending !== null && !(isRec(ending) && councilOpen(rules, raw) && Array.isArray(ending.allies) && new Set(ending.allies).size === ending.allies.length && ending.allies.every((f) => factionIds(rules).includes(f)) && ending.id === endingFor(rules, ending.allies.length))) return fail("ending");
	if (!isRec(choices) || Object.keys(rules.story).some((id) => choices[id] !== null && !(isCount(choices[id]) && choices[id] < rules.story[id].options.length && (stageStars[rules.story[id].afterStage - 1] ?? 0) > 0))) return fail("choices");
	const { tower, rematch } = rules.challenges;
	const bosses = bossStages(rules);
	const flag = (x) => typeof x === "boolean";
	if (!isRec(challenge) || !Array.isArray(challenge.hard) || challenge.hard.length !== stageStars.length || !challenge.hard.every((v, i) => isCount(v) && v <= 3 && (v === 0 || hardOpen(rules, g, i + 1))) || !isCount(challenge.floor) || challenge.floor > tower.top || challenge.floor > 0 && !towerOpen(rules, g) || !isCount(challenge.tries) || challenge.tries > tower.tries || !Array.isArray(challenge.power) || challenge.power.length !== bosses.length || !challenge.power.every((v, i) => isCount(v) && v <= rematch.maxPower && (v === 0 || (stageStars[bosses[i] - 1] ?? 0) > 0)) || !Array.isArray(challenge.beaten) || challenge.beaten.length !== bosses.length || !challenge.beaten.every((v, i) => flag(v) && (!v || challenge.power[i] > 0))) return fail("challenge");
	if (!isRec(festival) || festival.week !== null && !Number.isSafeInteger(festival.week) || !isCount(festival.marks) || !isCount(festival.earned) || !Number.isSafeInteger(festival.day) || typeof festival.grain !== "number" || !Number.isFinite(festival.grain) || festival.grain < 0 || !flag(festival.decree) || festival.decree && festival.earned < rules.festival.decreeAt || !isRec(festival.bought) || !Object.entries(festival.bought).every(([k, n]) => Object.hasOwn(rules.festival.shop, k) && isCount(n) && n <= rules.festival.shop[k].limit) || festival.marks + Object.entries(festival.bought).reduce((n, [k, v]) => n + rules.festival.shop[k].price * v, 0) !== festival.earned) return fail("festival");
	if (!isRec(banner) || !flag(banner.owned) || !flag(banner.hung) || banner.hung && !banner.owned) return fail("banner");
	if (stageStars.some((v, i) => v > 0 && kingdomLevel(g) < stageKL(rules, i + 1))) return fail("stageStars");
	if (g.isles !== void 0 && !isIsles(rules, g, g.isles)) return fail("isles");
	if (g.looks !== void 0 && !isLooks(rules, g, g.looks)) return fail("looks");
	if (g.store !== void 0 && !isStore(rules, g.store)) return fail("store");
	if (g.companions !== void 0 && !isCompanions(rules, g, g.companions)) return fail("companions");
	if (g.lastWar !== void 0 && (!isCount(g.lastWar) || g.lastWar < 1)) return fail("last war");
	if (g.habagat !== void 0 && !isHabagat(rules, g.habagat)) return fail("habagat");
	if (g.tradition !== void 0 && (typeof g.tradition !== "string" || !Object.hasOwn(rules.tradition.raises, g.tradition))) return fail("tradition");
	if (g.contest !== void 0 && !isContest(rules, g.contest)) return fail("contest");
	if (g.giants !== void 0 && !isGiants(rules, g.giants)) return fail("giants");
	if (!Array.isArray(heirs) || heirs.length > r.birthKL.filter((kl) => kingdomLevel(g) >= kl).length) return fail("heirs");
	for (const h of heirs) {
		if (!isRec(h) || h.name !== null && !r.names.includes(h.name) || !isTime(h.bornUtcMs) || !inRange(h.born, 100) || h.parent !== null && !(typeof h.parent === "string" && Object.hasOwn(rules.consorts.people, h.parent)) || !inRange(h.taughtMs, r.maxTaught * r.lessonMs) || h.role !== null && !(typeof h.role === "string" && Object.hasOwn(r.roles, h.role))) return fail("heir");
		if (h.role !== null && heirStage(rules, h, lastSavedUtcMs) !== "adult") return fail("heir role");
		const age = heirStage(rules, h, lastSavedUtcMs);
		if (!isCount(h.renown) || !isCount(h.journeys) || h.lastBattleUtcMs !== null && !(isTime(h.lastBattleUtcMs) && age === "adult") || h.name === null && (h.renown > 0 || h.journey !== null)) return fail("heir deeds");
		if (h.spouse !== void 0 && (!isSpouse(rules, h.spouse) || h.name === null || age !== "adult")) return fail("heir marriage");
		if (h.journey !== null) {
			const j = h.journey;
			if (!isRec(j) || typeof j.to !== "string" || !Object.hasOwn(rules.deeds.journeys, j.to) || !isTime(j.startUtcMs) || !isTime(j.endUtcMs) || j.endUtcMs - j.startUtcMs !== rules.deeds.journeys[j.to].ms || h.tutor !== null || age !== "adult" && age !== rules.deeds.journeys[j.to].from) return fail("heir journey");
		}
		if (h.tutor !== null) {
			const id = isRec(h.tutor) && isTime(h.tutor.sinceUtcMs) ? h.tutor.hero : null;
			if (typeof id !== "string" || !Object.hasOwn(rules.heroes.roster, id) || !heroJoined(rules.heroes, g, id) || !tutorSubject(rules, id) || postOf(g, id) || abroad.includes(id)) return fail("heir tutor");
		}
	}
	if (!isCount(border) || border > rules.deeds.border.top || border > 0 && !g.heirs.some((h) => h.lastBattleUtcMs !== null)) return fail("border");
	if (successor !== null) {
		const h = isCount(successor) ? g.heirs[successor] : void 0;
		if (!h?.name || heirStage(rules, h, lastSavedUtcMs) !== "adult" || titleOf(rules, h) < 1) return fail("successor");
	}
	const unique = (list) => new Set(list).size === list.length;
	if (![
		g.heirs.map((h) => h.name),
		g.heirs.map((h) => h.role),
		g.heirs.map((h) => h.tutor?.hero ?? null)
	].every((l) => unique(l.filter((x) => x !== null)))) return fail("heirs");
}
// src/infrastructure/migrations/v1-to-v2.ts
/** v1 held only time + economy. It had no way to obtain troops, so the troop total restarts at the (empty) army. */
var migrateV1ToV2 = (rules) => (raw) => {
	const v1 = raw;
	return {
		...v1,
		schemaVersion: 2,
		...createInitialGameState(rules, {
			...v1.economy,
			troops: 0
		}, v1.lastSavedUtcMs)
	};
};
// src/infrastructure/migrations/v2-to-v3.ts
/** v3 adds the court. Petitions begin at the next settlement if the kingdom level already allows them. */
var migrateV2ToV3 = (raw) => ({
	...raw,
	schemaVersion: 3,
	court: NEW_COURT
});
// src/infrastructure/migrations/v3-to-v4.ts
/** v4 adds court posts; every seat starts empty. */
var migrateV3ToV4 = (raw) => ({
	...raw,
	schemaVersion: 4,
	posts: NO_POSTS
});
// src/infrastructure/migrations/v4-to-v5.ts
/** v5 adds saved relationships. Earlier talks were never saved, so they begin again. */
var migrateV4ToV5 = (raw) => ({
	...raw,
	schemaVersion: 5,
	consorts: NEW_CONSORTS
});
// src/infrastructure/migrations/v5-to-v6.ts
/** v6 adds heirs. Any the Kingdom Level already allows arrive at the next settlement. */
var migrateV5ToV6 = (raw) => ({
	...raw,
	schemaVersion: 6,
	heirs: []
});
// src/infrastructure/migrations/v6-to-v7.ts
/** v7 lets the player choose who leads the army. Until then it was always Bagwis. */
var migrateV6ToV7 = (raw) => ({
	...raw,
	schemaVersion: 7,
	leader: "bagwis"
});
// src/infrastructure/migrations/v7-to-v8.ts
/**
* v8 gives heroes XP. Stages won before then paid none and cannot be won for the first time again,
* so the present leader receives it: 50 + 20 x stage for each (PROVISIONAL - NOT CANON).
*/
var migrateV7ToV8 = (raw) => {
	const d = raw;
	const heroXp = {
		bagwis: 0,
		lapuLapu: 0,
		marikit: 0,
		habagat: 0
	};
	const stars = Array.isArray(d.stageStars) ? d.stageStars : [];
	if (typeof d.leader === "string" && Object.hasOwn(heroXp, d.leader)) heroXp[d.leader] = stars.reduce((sum, v, i) => typeof v === "number" && v > 0 ? sum + 50 + 20 * (i + 1) : sum, 0);
	return {
		...raw,
		schemaVersion: 8,
		heroXp
	};
};
// src/infrastructure/migrations/v8-to-v9.ts
/** v9 adds the daily repeat rewards. The game's start did not record a time zone, so the present one is fixed now. */
var migrateV8ToV9 = (rules, utcOffsetMin) => (raw) => ({
	...raw,
	schemaVersion: 9,
	sweep: newSweep(rules, utcOffsetMin, raw.lastSavedUtcMs)
});
// src/infrastructure/migrations/v9-to-v10.ts
/** v10 adds lieutenants. None had been chosen before. */
var migrateV9ToV10 = (raw) => ({
	...raw,
	schemaVersion: 10,
	lieutenants: []
});
// src/infrastructure/migrations/v10-to-v11.ts
/** v11 adds Ligaya. Relationships already begun are kept. */
var migrateV10ToV11 = (raw) => ({
	...raw,
	schemaVersion: 11,
	consorts: {
		...NEW_CONSORTS,
		...raw.consorts
	}
});
// src/infrastructure/migrations/v11-to-v12.ts
/** v12 adds Stage 5, not yet won. The oldest saves already got it from the v2 step. */
var migrateV11ToV12 = (raw) => {
	const stars = raw.stageStars;
	return {
		...raw,
		schemaVersion: 12,
		stageStars: Array.isArray(stars) && stars.length === 4 ? [...stars, 0] : stars
	};
};
// src/infrastructure/migrations/v12-to-v13.ts
/** v13 adds Chapter 2 (Stages 6-10), not yet won. The oldest saves already got it from the v2 step. */
var migrateV12ToV13 = (raw) => {
	const stars = raw.stageStars;
	return {
		...raw,
		schemaVersion: 13,
		stageStars: Array.isArray(stars) && stars.length === 5 ? [
			...stars,
			0,
			0,
			0,
			0,
			0
		] : stars
	};
};
// src/infrastructure/migrations/v13-to-v14.ts
/** v14 adds summoning and six heroes, none of them called yet. The oldest saves already got summoning from the v2 step. */
var migrateV13ToV14 = (raw) => {
	const d = raw;
	return {
		...raw,
		schemaVersion: 14,
		summon: d.summon ?? newSummon(typeof d.battleSeed === "number" ? d.battleSeed : 0),
		heroXp: {
			alon: 0,
			lagud: 0,
			sulayman: 0,
			lakandula: 0,
			gabriela: 0,
			kudarat: 0,
			...d.heroXp
		}
	};
};
// src/infrastructure/migrations/v14-to-v15.ts
/** v15 adds hero stars, daily missions and the items their chests give. Today's missions are drawn when the game opens. */
var migrateV14ToV15 = (rules) => (raw) => {
	const d = raw;
	return {
		...raw,
		schemaVersion: 15,
		inventory: {
			aralMedium: 0,
			aralLarge: 0,
			husay: 0,
			perlas: 0,
			...d.inventory
		},
		heroStars: {
			...Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, 1])),
			...d.heroStars
		},
		missions: d.missions ?? newMissions(typeof d.battleSeed === "number" ? d.battleSeed : 0)
	};
};
// src/infrastructure/migrations/v15-to-v16.ts
/** v16 adds skill levels; every skill begins at level 1. */
var migrateV15ToV16 = (rules) => (raw) => ({
	...raw,
	schemaVersion: 16,
	heroSkills: {
		...Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, FIRST_SKILLS])),
		...raw.heroSkills
	}
});
// src/infrastructure/migrations/v16-to-v17.ts
/** v17 adds equipment; the kingdom begins with none. */
var migrateV16ToV17 = (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 17,
		gear: d.gear ?? newGear(d.battleSeed)
	};
};
// src/infrastructure/migrations/v17-to-v18.ts
/** v18 adds ships and voyages; the harbor begins empty. */
var migrateV17ToV18 = (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 18,
		sea: d.sea ?? newSea(d.battleSeed)
	};
};
// src/infrastructure/migrations/v18-to-v19.ts
/** v19 adds ties with the five neighbors, and trade. Everyone begins as strangers. */
var migrateV18ToV19 = (rules) => (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 19,
		ties: d.ties ?? newTies(rules),
		trade: d.trade ?? newTrade(rules)
	};
};
// src/infrastructure/migrations/v19-to-v20.ts
/** v20 adds requests, pacts and guest heroes to each tie, and two heroes nobody has met yet. */
var migrateV19ToV20 = (rules) => (raw) => {
	const d = raw;
	const all = (v) => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, v]));
	return {
		...d,
		schemaVersion: 20,
		ties: Object.fromEntries(Object.entries(d.ties).map(([f, t]) => [f, {
			...STRANGER_TIE,
			...t
		}])),
		heroXp: {
			...all(0),
			...d.heroXp
		},
		heroStars: {
			...all(1),
			...d.heroStars
		},
		heroSkills: {
			...all(FIRST_SKILLS),
			...d.heroSkills
		}
	};
};
// src/infrastructure/migrations/v20-to-v21.ts
/** v21 adds Chapter 3 (Stages 11-15), not yet won, and its two choices. The oldest saves already got the stages from the v2 step. */
var migrateV20ToV21 = (raw) => {
	const d = raw;
	const stars = d.stageStars;
	return {
		...d,
		schemaVersion: 21,
		stageStars: Array.isArray(stars) && stars.length === 10 ? [
			...stars,
			0,
			0,
			0,
			0,
			0
		] : stars,
		choices: d.choices ?? NO_CHOICES
	};
};
// src/infrastructure/migrations/v21-to-v22.ts
/** v22 adds troop ranks; every troop so far is of rank 1. */
var migrateV21ToV22 = (raw) => {
	const d = raw;
	const w = d.army?.wounded;
	return {
		...d,
		schemaVersion: 22,
		training: d.training ? {
			rank: 1,
			from: 0,
			...d.training
		} : d.training,
		army: {
			ranks: NO_RANKS,
			...d.army,
			wounded: Array.isArray(w) ? w.map((x) => ({
				ranks: NO_RANKS,
				...x
			})) : w
		}
	};
};
// src/infrastructure/migrations/v22-to-v23.ts
/** v23 adds Chapter 4 (Stages 16-20), not yet won, and the ending. */
var migrateV22ToV23 = (raw) => {
	const d = raw;
	const stars = d.stageStars;
	return {
		...d,
		schemaVersion: 23,
		stageStars: Array.isArray(stars) && stars.length === 15 ? [
			...stars,
			0,
			0,
			0,
			0,
			0
		] : stars,
		ending: d.ending ?? null
	};
};
// src/infrastructure/migrations/v23-to-v24.ts
/** v24 adds the weekly missions and the login calendar, both at their start. */
var migrateV23ToV24 = (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 24,
		week: d.week ?? NEW_WEEK,
		login: d.login ?? NEW_LOGIN
	};
};
// src/infrastructure/migrations/v24-to-v25.ts
/** What a scene and a meal are worth in v25. Written here so that later rule changes do not alter old saves. */
var SCENE = 20;
var MEAL = 8;
/** v25 adds bonds (counted from the scenes and meals already shared), family moments, and Mayumi and Sinag. */
var migrateV24ToV25 = (raw) => {
	const d = raw;
	const consorts = Object.fromEntries([
		"hiyas",
		"ligaya",
		"mayumi",
		"sinag"
	].map((id) => {
		const b = d.consorts[id];
		return [id, b ? {
			...STRANGER,
			bond: b.scenes * SCENE + b.meals * MEAL,
			...b
		} : STRANGER];
	}));
	return {
		...d,
		schemaVersion: 25,
		consorts,
		family: d.family ?? NEW_FAMILY
	};
};
// src/infrastructure/migrations/v25-to-v26.ts
/** v26 adds hard mode, the watchtower, the weekly rematches and the harvest festival. */
var migrateV25ToV26 = (rules) => (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 26,
		challenge: d.challenge ?? newChallenge(rules),
		festival: d.festival ?? NEW_FESTIVAL,
		banner: d.banner ?? NO_BANNER
	};
};
// src/infrastructure/migrations/v26-to-v27.ts
/** v27 adds six heroes nobody has met yet. */
var migrateV26ToV27 = (rules) => (raw) => {
	const d = raw;
	const all = (v) => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, v]));
	return {
		...d,
		schemaVersion: 27,
		heroXp: {
			...all(0),
			...d.heroXp
		},
		heroStars: {
			...all(1),
			...d.heroStars
		},
		heroSkills: {
			...all(FIRST_SKILLS),
			...d.heroSkills
		}
	};
};
// src/infrastructure/migrations/v27-to-v28.ts
/** v28 adds what heirs do: respect, journeys, border battles and the successor. */
var migrateV27ToV28 = (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 28,
		successor: null,
		border: 0,
		heirs: (d.heirs ?? []).map((h) => ({
			renown: 0,
			journeys: 0,
			journey: null,
			lastBattleUtcMs: null,
			...h
		}))
	};
};
// src/infrastructure/migrations/v28-to-v29.ts
var KINDS = [
	"bantay",
	"talim",
	"mamamana",
	"sagwan"
];
/** The troops each hero of version 28 suits best; heroes who are not listed suit Talim. */
var SUITS = {
	marikit: "mamamana",
	lakandula: "mamamana",
	kudarat: "mamamana",
	salihah: "mamamana",
	humabon: "mamamana",
	lagud: "bantay",
	bernardo: "bantay",
	habagat: "sagwan",
	alon: "sagwan",
	agum: "sagwan",
	humadapnon: "sagwan"
};
/** v29: the two lieutenants each lead one kind of troops. Sagwan troops may not exist yet, so nobody is sent to them unless the army has some. */
var migrateV28ToV29 = (raw) => {
	const { lieutenants, ...d } = raw;
	const squads = {
		bantay: null,
		talim: null,
		mamamana: null,
		sagwan: null
	};
	for (const id of lieutenants ?? []) {
		const kinds = KINDS.filter((t) => squads[t] === null && (t !== "sagwan" || (d.army?.available?.sagwan ?? 0) > 0));
		const best = kinds.find((t) => t === (SUITS[id] ?? "talim")) ?? kinds[0];
		if (best) squads[best] = id;
	}
	return {
		...d,
		schemaVersion: 29,
		squads
	};
};
// src/infrastructure/migrations/v29-to-v30.ts
/** v30: the king can walk through his capital and meet its people. */
var migrateV29ToV30 = (rules) => (raw) => ({
	...raw,
	schemaVersion: 30,
	visits: newVisits(rules)
});
// src/infrastructure/migrations/v30-to-v31.ts
/** v31: letters. Everything already done sends its letter at once. */
var migrateV30ToV31 = (raw) => ({
	...raw,
	schemaVersion: 31,
	mail: NEW_MAIL
});
// src/infrastructure/migrations/v31-to-v32.ts
/** v32: each hero can have a weapon of their own, forged with star iron. */
var migrateV31ToV32 = (rules) => (raw) => ({
	...raw,
	schemaVersion: 32,
	inventory: {
		...raw.inventory,
		bituin: 0
	},
	weapons: noWeapons(rules)
});
// src/infrastructure/migrations/v32-to-v33.ts
/** v33: heroes can earn a second outfit. Nobody wears one yet. */
var migrateV32ToV33 = (raw) => ({
	...raw,
	schemaVersion: 33,
	outfits: {}
});
// src/infrastructure/migrations/v33-to-v34.ts
/** v34 adds six more heroes nobody has met yet. */
var migrateV33ToV34 = (rules) => (raw) => {
	const d = raw;
	const all = (v) => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, v]));
	return {
		...d,
		schemaVersion: 34,
		heroXp: {
			...all(0),
			...d.heroXp
		},
		heroStars: {
			...all(1),
			...d.heroStars
		},
		heroSkills: {
			...all(FIRST_SKILLS),
			...d.heroSkills
		},
		weapons: {
			...all(0),
			...d.weapons
		}
	};
};
// src/infrastructure/migrations/v34-to-v35.ts
/** v35 adds Himig and Sidlak, whom the king meets in town, and rooms, titles and a hero to stand behind for every woman at court. */
var migrateV34ToV35 = (raw) => {
	const d = raw;
	return {
		...d,
		schemaVersion: 35,
		consorts: Object.fromEntries(Object.keys(NEW_CONSORTS).map((id) => [id, {
			...STRANGER,
			...d.consorts[id]
		}]))
	};
};
// src/infrastructure/migrations/more-heroes.ts
/** New heroes whom nobody has met yet. */
var addHeroes = (rules, schemaVersion) => (raw) => {
	const d = raw;
	const all = (v) => Object.fromEntries(Object.keys(rules.heroes.roster).map((id) => [id, v]));
	return {
		...d,
		schemaVersion,
		heroXp: {
			...all(0),
			...d.heroXp
		},
		heroStars: {
			...all(1),
			...d.heroStars
		},
		heroSkills: {
			...all(FIRST_SKILLS),
			...d.heroSkills
		},
		weapons: {
			...all(0),
			...d.weapons
		}
	};
};
// src/infrastructure/migrations/v35-to-v36.ts
/** v36 adds six more heroes nobody has met yet. */
var migrateV35ToV36 = (rules) => addHeroes(rules, 36);
// src/infrastructure/migrations/more-stages.ts
/** A new chapter: its stages, its boss and its choices are all still to come. */
var addStages = (rules, schemaVersion) => (raw) => {
	const d = raw;
	const pad = (v, length, none) => Array.isArray(v) ? Array.from({ length: Math.max(length, v.length) }, (_, i) => i < v.length ? v[i] : none) : v;
	const stages = rules.battle.stages.length;
	const bosses = bossStages(rules).length;
	const c = d.challenge;
	return {
		...d,
		schemaVersion,
		stageStars: pad(d.stageStars, stages, 0),
		choices: {
			...NO_CHOICES,
			...d.choices
		},
		challenge: c && {
			...c,
			hard: pad(c.hard, stages, 0),
			power: pad(c.power, bosses, 0),
			beaten: pad(c.beaten, bosses, false)
		}
	};
};
// src/infrastructure/migrations/v36-to-v37.ts
/** v37 adds Chapter 5 (Stages 21-25) with its boss and its two choices. */
var migrateV36ToV37 = (rules) => addStages(rules, 37);
// src/infrastructure/migrations/v37-to-v38.ts
/** v38 adds Chapter 6 (Stages 26-30) with its boss and its two choices. */
var migrateV37ToV38 = (rules) => addStages(rules, 38);
// src/infrastructure/migrations/v38-to-v39.ts
/** v39 adds Sikatuna, Kalangitan, Palaris, Tuwaang, Agyu and Kuyag, whom nobody has met yet. */
var migrateV38ToV39 = (rules) => addHeroes(rules, 39);
// src/infrastructure/migrations/v39-to-v40.ts
/**
* v40 adds the Ruler Level and room for a second builder. An older kingdom gets the XP for what its save still shows: the levels
* of its buildings, the stages it won and its summons. Missions, repeat wins and voyages were not written down.
*/
var migrateV39ToV40 = (rules) => (raw) => {
	const s = raw;
	const start = { ...rules.economy.start.buildings };
	const built = Object.entries({
		...s.economy.buildings,
		...s.facilities
	}).reduce((sum, [id, level]) => {
		for (let l = (start[id] ?? 0) + 1; l <= level; l++) sum += buildXp(rules, l);
		return sum;
	}, 0);
	const won = s.stageStars.reduce((sum, stars, i) => sum + (stars > 0 ? firstWinXp(rules, i + 1) : 0), 0);
	return {
		...s,
		schemaVersion: 40,
		builder2: null,
		ruler: {
			xp: built + won + s.summon.total * rules.ruler.xp.summon,
			gifts: 1
		}
	};
};
// src/infrastructure/migrations/v40-to-v41.ts
/**
* v41 adds achievements. All but two count what the save already shows. Older wins and voyages were not written down, so an older
* kingdom begins with what is certain: a win for each stage and hard stage won, or this week's wins if they are more, and this week's voyages.
*/
function migrateV40ToV41(raw) {
	const s = raw;
	const won = [...s.stageStars, ...s.challenge.hard].filter((x) => x > 0).length;
	return {
		...s,
		schemaVersion: 41,
		feats: {
			wins: Math.max(won, s.week.wins),
			voyages: s.week.voyages,
			claimed: []
		}
	};
}
// src/infrastructure/migrations/v41-to-v42.ts
/** v42 adds Chapter 7 (Stages 31-35) with its boss and its two choices, and Marilag and Luningning, whom the king meets in town. */
var migrateV41ToV42 = (rules) => (raw) => {
	const d = addStages(rules, 42)(raw);
	return {
		...d,
		consorts: Object.fromEntries(Object.keys(NEW_CONSORTS).map((id) => [id, {
			...STRANGER,
			...d.consorts[id]
		}]))
	};
};
// src/infrastructure/migrations/all.ts
var migrationsFor = (rules, utcOffsetMin) => ({
	1: migrateV1ToV2(rules),
	2: migrateV2ToV3,
	3: migrateV3ToV4,
	4: migrateV4ToV5,
	5: migrateV5ToV6,
	6: migrateV6ToV7,
	7: migrateV7ToV8,
	8: migrateV8ToV9(rules, utcOffsetMin),
	9: migrateV9ToV10,
	10: migrateV10ToV11,
	11: migrateV11ToV12,
	12: migrateV12ToV13,
	13: migrateV13ToV14,
	14: migrateV14ToV15(rules),
	15: migrateV15ToV16(rules),
	16: migrateV16ToV17,
	17: migrateV17ToV18,
	18: migrateV18ToV19(rules),
	19: migrateV19ToV20(rules),
	20: migrateV20ToV21,
	21: migrateV21ToV22,
	22: migrateV22ToV23,
	23: migrateV23ToV24,
	24: migrateV24ToV25,
	25: migrateV25ToV26(rules),
	26: migrateV26ToV27(rules),
	27: migrateV27ToV28,
	28: migrateV28ToV29,
	29: migrateV29ToV30(rules),
	30: migrateV30ToV31,
	31: migrateV31ToV32(rules),
	32: migrateV32ToV33,
	33: migrateV33ToV34(rules),
	34: migrateV34ToV35,
	35: migrateV35ToV36(rules),
	36: migrateV36ToV37(rules),
	37: migrateV37ToV38(rules),
	38: migrateV38ToV39(rules),
	39: migrateV39ToV40(rules),
	40: migrateV40ToV41,
	41: migrateV41ToV42(rules)
});
// src/infrastructure/migrations/migrate.ts
function migrateDocument(doc, fromVersion, currentVersion, migrations) {
	let d = doc;
	for (let v = fromVersion; v < currentVersion; v++) {
		const step = migrations[v];
		if (!step) throw new Error(`Missing migration from schemaVersion ${v}`);
		d = step(d);
	}
	return d;
}
// src/infrastructure/persistence/save-generations.ts
var PREFIX = "save/g";
var PAD = 10;
var EXPORT_KIND = "hari-ng-kapuluan-save";
var MAX_ALLOCATION_ATTEMPTS = 32;
var keyOf = (g) => `${PREFIX}${String(g).padStart(PAD, "0")}`;
var genOf = (key) => Number(key.slice(6));
/**
* Versioned, SHA-256-verified, recoverable save generations. A new generation always gets a new key,
* so the last valid generation is never overwritten. No atomicity beyond the BlobStore's is claimed.
*/
var SaveGenerationStore = class {
	o;
	/** Serializes saves of this instance so generation allocation + write cannot interleave. */
	queue = Promise.resolve();
	constructor(o) {
		this.o = o;
	}
	async readValid(key) {
		const text = await this.o.store.get(key);
		if (text === void 0) return void 0;
		try {
			const e = JSON.parse(text);
			if (e.format !== 1 || e.generation !== genOf(key) || typeof e.payload !== "string" || !Number.isInteger(e.schemaVersion)) return void 0;
			return await this.o.hasher.sha256Hex(e.payload) === e.sha256 ? e : void 0;
		} catch {
			return;
		}
	}
	/**
	* Overlapping calls are queued in call order. Only one instance per store is assumed: separate
	* instances/tabs sharing one backing store are not coordinated here.
	*/
	save(document) {
		const run = this.queue.then(() => this.saveNow(document));
		this.queue = run.catch(() => void 0);
		return run;
	}
	async saveNow(document) {
		const payload = JSON.stringify(document);
		const sha256 = await this.o.hasher.sha256Hex(payload);
		let generation = 0;
		let key = "";
		for (let attempt = 0;; attempt++) {
			if (attempt >= MAX_ALLOCATION_ATTEMPTS) throw new Error("Could not allocate a save generation");
			const keys = await this.o.store.keys(PREFIX);
			generation = keys.length === 0 ? 1 : Math.max(...keys.map(genOf)) + 1;
			key = keyOf(generation);
			const envelope = {
				format: 1,
				generation,
				schemaVersion: this.o.currentSchemaVersion,
				sha256,
				payload
			};
			if (await this.o.store.putIfAbsent(key, JSON.stringify(envelope))) break;
		}
		if (!await this.readValid(key)) throw new Error("Save verification failed; previous generations kept");
		try {
			await this.prune();
		} catch (cleanupError) {
			return {
				generation,
				cleanupError
			};
		}
		return { generation };
	}
	/** Removes generations older than the oldest retained valid one; never touches the newest valid. */
	async prune() {
		const keys = (await this.o.store.keys(PREFIX)).sort().reverse();
		const valid = [];
		for (const k of keys) if (await this.readValid(k)) valid.push(k);
		if (valid.length <= 4) return;
		const oldestKept = valid[3];
		for (const k of keys) if (k < oldestKept) await this.o.store.delete(k);
	}
	async exportText(document) {
		const payload = JSON.stringify(document);
		return JSON.stringify({
			kind: EXPORT_KIND,
			schemaVersion: this.o.currentSchemaVersion,
			sha256: await this.o.hasher.sha256Hex(payload),
			payload
		});
	}
	async importText(text) {
		const e = JSON.parse(text);
		if (e?.kind !== EXPORT_KIND || typeof e.payload !== "string" || !Number.isInteger(e.schemaVersion)) throw new Error("Not a Hari ng Kapuluan save");
		if (await this.o.hasher.sha256Hex(e.payload) !== e.sha256) throw new Error("Save checksum does not match");
		const version = e.schemaVersion;
		if (version > this.o.currentSchemaVersion) throw new Error("Save is from a newer version");
		return this.o.validate(migrateDocument(JSON.parse(e.payload), version, this.o.currentSchemaVersion, this.o.migrations));
	}
	async load() {
		const keys = (await this.o.store.keys(PREFIX)).sort().reverse();
		if (keys.length === 0) return { status: "empty" };
		let invalid = 0;
		for (const k of keys) {
			const e = await this.readValid(k);
			if (!e) {
				invalid++;
				continue;
			}
			if (e.schemaVersion > this.o.currentSchemaVersion) return {
				status: "unsupported_version",
				schemaVersion: e.schemaVersion
			};
			try {
				const migrated = migrateDocument(JSON.parse(e.payload), e.schemaVersion, this.o.currentSchemaVersion, this.o.migrations);
				return {
					status: "loaded",
					document: this.o.validate(migrated),
					generation: e.generation,
					invalidSkipped: invalid
				};
			} catch {
				invalid++;
			}
		}
		return {
			status: "recovery_required",
			invalidGenerations: invalid
		};
	}
};
// src/infrastructure/persistence/sha256-hasher.ts
/** WebCrypto SHA-256 (error detection only, not anti-tamper; Decision 16F). */
var WebCryptoHasher = class {
	async sha256Hex(text) {
		const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
		return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
	}
};
// src/infrastructure/online/arena-server.ts
var CORS = {
	"access-control-allow-origin": "*",
	"access-control-allow-headers": "authorization, apikey, content-type",
	"access-control-allow-methods": "POST"
};
var reply = (status, body) => new Response(JSON.stringify(body), {
	status,
	headers: {
		...CORS,
		"content-type": "application/json"
	}
});
var Problem = class extends Error {
	code;
	constructor(code) {
		super(code);
		this.code = code;
	}
};
/** The server's part of the Arena. It takes both armies from what the server has stored, never from the request. */
function arenaServer(o) {
	const saves = new SaveGenerationStore({
		store: {
			get: async () => void 0,
			put: async () => void 0,
			putIfAbsent: async () => false,
			delete: async () => void 0,
			keys: async () => []
		},
		hasher: new WebCryptoHasher(),
		currentSchemaVersion: 42,
		migrations: migrationsFor(GAME_RULES, 0),
		validate: (raw) => parseSaveDocument(raw, GAME_RULES)
	});
	const ask = async (fn, args) => {
		const r = await fetch(`${o.url}/rest/v1/rpc/${fn}`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				...o.secret
			},
			body: JSON.stringify(args)
		});
		if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
		const b = await r.json();
		if (typeof b.problem === "string") throw new Problem(b.problem);
		return b;
	};
	/** Asks the sign-in service whose request this is. */
	const player = async (r) => {
		const authorization = r.headers.get("authorization") ?? "";
		const who = authorization ? await fetch(`${o.url}/auth/v1/user`, { headers: {
			authorization,
			apikey: r.headers.get("apikey") ?? ""
		} }) : null;
		const id = who?.ok ? (await who.json()).id : null;
		if (typeof id !== "string") throw new Problem("signed_out");
		return id;
	};
	const run = async (r) => {
		const id = await player(r);
		const { action, tag, order } = await r.json();
		if (action !== "defend" && action !== "fight" && action !== "giant" && action !== "war" || (action === "fight" || action === "war") && typeof tag !== "string" || typeof order?.troops !== "object" || order.troops === null) throw new Problem("refused");
		const got = action === "giant" ? await ask("giant_load", { p_user: id }) : action === "war" ? await ask("war_load", {
			p_user: id,
			p_tag: tag
		}) : await ask("arena_load", {
			p_user: id,
			p_tag: action === "fight" ? tag : null
		});
		let doc;
		try {
			doc = await saves.importText(String(got.save));
		} catch (e) {
			throw new Problem(String(e).includes("newer version") ? "server_old" : "refused");
		}
		const mine = arenaSide(GAME_RULES, doc, {
			troops: order.troops,
			formation: order.formation
		}, o.now());
		if (!mine.ok) throw new Problem("bad_army");
		if (action === "giant") {
			if (!GAME_RULES.samahan.giant.order.includes(got.giant)) throw new Problem("server_old");
			const report = strikeGiant(GAME_RULES, mine.side, mine.army, {
				id: got.giant,
				level: Number(got.level),
				hp: Number(got.hp),
				before: Number(got.done)
			}, o.seed());
			const { before, done } = await ask("giant_finish", {
				p_user: id,
				p_damage: report.giant.damage
			});
			return {
				done,
				report: {
					...report,
					giant: {
						...report.giant,
						before: Number(before)
					}
				}
			};
		}
		if (action === "defend") return ask("arena_defend", {
			p_user: id,
			p_side: mine.side,
			p_army: mine.army
		});
		const result = arenaBattle(GAME_RULES, mine.side, got.side, o.seed());
		if (action === "war") {
			const stars = warStars(GAME_RULES, result);
			await ask("war_finish", {
				p_user: id,
				p_tag: tag,
				p_stars: stars,
				p_share: stars > 0 ? Math.round(result.player.hpPct * 100) : 0
			});
			return { report: {
				...arenaReport(result, mine.army, {
					name: typeof got.name === "string" ? got.name : "A ruler",
					leader: got.army.leader,
					squads: got.army.squads ?? NO_SQUADS
				}),
				war: { stars }
			} };
		}
		const { change, points } = await ask("arena_finish", {
			p_user: id,
			p_tag: tag,
			p_won: result.winner === "player"
		});
		return {
			change,
			points,
			report: arenaReport(result, mine.army, {
				name: String(got.name),
				leader: got.army.leader,
				squads: got.army.squads ?? NO_SQUADS
			})
		};
	};
	return async (r) => {
		if (r.method === "OPTIONS") return new Response(null, {
			status: 204,
			headers: CORS
		});
		if (r.method !== "POST") return reply(405, {});
		try {
			return reply(200, await run(r));
		} catch (e) {
			if (e instanceof Problem) return reply(e.code === "signed_out" ? 401 : 200, { problem: e.code });
			console.error(e);
			return reply(500, {});
		}
	};
}
// supabase/functions/arena/entry.ts
/** Supabase gives every function these keys by itself: the newer secret keys, or the older service key. */
var newer = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default;
var older = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
Deno.serve(arenaServer({
	url: Deno.env.get("SUPABASE_URL") ?? "",
	secret: newer ? { apikey: newer } : {
		apikey: older,
		authorization: `Bearer ${older}`
	},
	now: Date.now,
	seed: () => crypto.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0] ?? 0
}));
