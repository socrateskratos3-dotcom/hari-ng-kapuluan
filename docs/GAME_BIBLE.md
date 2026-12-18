# HARI NG KAPULUAN — GAME BIBLE
*Subtitle: Rise of the Archipelago · Phase 1 design foundation · v0.1 (planning only)*

Companion docs: [SYSTEMS_SPECIFICATION.md](SYSTEMS_SPECIFICATION.md) (rules, numbers, schemas) · [UI_UX_BLUEPRINT.md](UI_UX_BLUEPRINT.md) (screens).
This document is canonical for **names, lore, factions, classes, and historical standards**. Other docs reference it and do not repeat it.

---

## 0. Evidence Tags (used in all three documents)

| Tag | Meaning | Rule |
|---|---|---|
| **[H]** | Documented history (archaeology, primary source, scholarly consensus) | May be stated as fact, with source. |
| **[I]** | Historical inspiration — real cultural element adapted | Adaptation allowed; never presented as an exact record. |
| **[C]** | Contested / uncertain in scholarship | State uncertainty or avoid. |
| **[M]** | Mythology / folklore / belief | Presented as in-world belief, never as history. |
| **[F]** | Fictional invention (characters, polities, events, mechanics) | Free to design. |
| **[V]** | Needs verification before shipping | Tracked in the final report. |

---

## 1. Vision and Unique Selling Proposition

**Vision.** A mobile kingdom-builder in which the player founds an original port-kingdom in a fictional, precolonial-inspired archipelago and earns the right to be called *Hari ng Kapuluan* by **consent, trade, and arms** — not by conquest alone.

**USP**
1. **Plural archipelago.** Five distinct regional factions with different politics, economies, aesthetics, and music — explicitly *not* one "generic Filipino" culture.
2. **Sea-and-river kingdom play.** Harbor trade, monsoon-timed expeditions, and balangay/karakoa-era ships are central, not decoration.
3. **Diplomacy as a first-class path.** Reputation, marriage-alliance heirs, and trade matter as much as battle.
4. **Respectful mythology.** Folklore appears as in-world belief with cultural-consultation rules (§17).
5. **Fair monetization.** Single-player first; no pay-only power (SYSTEMS §28).

## 2. Core Gameplay Fantasy

*"I am a ruler of a small river-mouth port. By building wisely, gathering gifted people, trading honestly, and standing firm when I must, the rival powers of the archipelago come to the table — and call me Hari."*

Core loop: **Collect (resources) → Build (kingdom) → Recruit (heroes/troops) → Campaign & Expedition (earn) → Diplomacy & Dynasty (legitimacy) → Kingdom Level up** (details: SYSTEMS §1–4).

## 3. Target Audience

| Segment | Want | Design response |
|---|---|---|
| Mobile strategy fans (18–40; Game of Sultans / Rise of Kingdoms players) | Short sessions, collection, long-term growth | 5–10 min sessions, offline progress, clear goals |
| Filipino and diaspora players | Pride, authenticity, regional specificity | Distinct regions, consultation, glossary |
| History/culture-curious players | Learn through play | In-game codex tagged [H]/[I]/[M]/[F] |
| Students / educators (secondary) | Safe, accurate content | No gore, no slavery mechanics, labeled sources |

Content rating target: Teen (stylized, non-graphic conflict). **[F]**

## 4. Worldbuilding Premise

An **alternate-history, precolonial-inspired** archipelago, **the Liwayway Archipelago (Kapuluang Liwayway)** **[F]**. Names, polities, and events are invented; real place names (Luzon, Manila, Cebu, Sulu, etc.) are **never used**. Time period feel: roughly 10th–16th century Southeast Asian maritime trade world **[I]**; no European colonizers appear in the MVP.

**Historical grounding points used (all distilled; see §9–10 for sources)**
- Societies were **plural**: many languages, polities and beliefs; no single precolonial "Filipino nation" **[H]**.
- Plank-built, edge-pegged boats (*balangay*) were in use at Butuan by the first millennium CE **[H]**.
- Written records existed in the archipelago by 900 CE (Laguna Copperplate Inscription) **[H]**.
- Long-distance trade linked communities with China, Southeast Asia, and beyond **[H]**.

## 5. Fictional Geography **[F]**

```mermaid
flowchart LR
  A[Amihan Coast<br/>north-east monsoon shore] --- B[Hagdanan Highlands<br/>terraced interior]
  A --- C[Ilaya Confederacy<br/>river-lake plains]
  C --- D[Dalisay<br/>PLAYER KINGDOM<br/>Limang Ilog river-mouth]
  D --- E[Dagat-Pulo League<br/>central island sea]
  D --- F[Tatlong Kasultanan<br/>southern sea, lake, river valley]
  E --- F
```

| Region | Terrain | Climate/Seasons (gameplay) |
|---|---|---|
| **Limang Ilog** (Five Rivers) — site of Dalisay | River-mouth delta, mangrove, harbor | Neutral hub; all trade routes touch it |
| Ilaya plains | Rivers, lake, rice plain, goldworking towns | Wet-season floods |
| Dagat-Pulo | 100+ small islands, reefs | Habagat (south-west monsoon) raises sea risk |
| Hagdanan | Mountain terraces, mist forest | Cool; landslide events |
| Tatlong Kasultanan | Open sea strait, large lake, river valley | Mixed |
| Amihan Coast | Dry windward shore, long beaches | Amihan (north-east monsoon) favors southbound sailing |

*Habagat/Amihan are real Filipino monsoon terms* **[H]**; their gameplay effects are **[F]** (SYSTEMS §22).

## 6. The Five Regional Factions **[F]** (each *inspired by* real, distinct culture groups **[I]**)

| # | Faction | Inspired by (not a replica) | Specialty resource | Political structure (in-game) |
|---|---|---|---|---|
| 1 | **Ilaya Confederacy** | Tagalog-speaking riverine/lakeside barangay polities | **Ginto** (goldwork, trade) | Allied barangay under *lakan/datu* rulers; consensus assemblies |
| 2 | **Dagat-Pulo League** | Visayan seafaring communities | **Kahoy** (shipwrights) | Rival *datu* houses; warrior class *timawa*; maritime raiding/trade leagues |
| 3 | **Hagdanan Highlands** | Cordillera communities (Ifugao-inspired terracing) | **Palay** (terrace rice) | No king: elder moots and wealth-and-merit leaders; village-based |
| 4 | **Tatlong Kasultanan** (Three Sultanates Compact) | Muslim polities of the south: Tausug (sea), Maranao (lake), Maguindanaon (river valley) | **Bakal** (metalwork, brass, blades) | Three houses *Tabid* (sea), *Lawa* (lake), *Ilog* (river) — **three separate cultures kept distinct**, bound by a compact |
| 5 | **Amihan Coast** | Ilocano-speaking coastal trading communities | **Dangal** (weaving, ceremonial exchange, prestige) | Coastal principal families; trade pacts with foreign merchants |

**Identity cards**

| Faction | Values | Palette / motifs | Troop flavor | Diplomatic style |
|---|---|---|---|---|
| Ilaya | Commerce, oaths, craftsmanship | Gold, river-blue; goldwork filigree | Bantay with *kalasag*; Mamamana | Pragmatic; respects ledgers and oaths |
| Dagat-Pulo | Valor, mobility, honor in raids | Sea teal, crimson; tattoo-pattern motifs [I] | Sagwan marines; Talim blades | Proud; respects demonstrated strength |
| Hagdanan | Ancestors, land stewardship, self-rule | Earth ochre, moss; carved guardian figures [I] | Bantay terrace-defenders, spear throwers | Suspicious of outsiders; rewards fairness |
| Tatlong Kasultanan | Lineage, scholarship, craft excellence, faith | Gold on deep green/red; okir-style curvilinear carving [I] | Talim with long blades; brass-cannon support | Formal, protocol-heavy; three houses may disagree |
| Amihan | Thrift, adaptability, weaving | Indigo, natural cotton; woven geometry | Mamamana, Bantay | Quiet bargaining; values reliability |

**Relations (starting Ugnayan, scale −100..+100; rules in SYSTEMS §19)** **[F]**

| | Ilaya | Dagat-Pulo | Hagdanan | Kasultanan | Amihan |
|---|---|---|---|---|---|
| Ilaya | — | +10 trade partners | 0 | +5 | +20 gold-for-cloth trade |
| Dagat-Pulo | +10 | — | −5 | −15 sea-lane rivalry | 0 |
| Hagdanan | 0 | −5 | — | 0 | +15 gold/rice upland-coast trade |
| Kasultanan | +5 | −15 | 0 | — | 0 |

## 7. Dalisay — The Player Kingdom **[F]**

Founded at a river-mouth where five waters meet, deliberately **cosmopolitan** (like real Southeast Asian entrepôt ports **[I]**). At the start, the player picks a **Founding Tradition** (one of the five factions) — a small bonus and a starting advisor, **not** a locked identity (SYSTEMS §3). Dalisay's own architecture is a *mix* shown by district, never a single "Filipino style." **Founders' Salvage [F]:** Dalisay's founders arrive in boats and strip their iron fittings and tools to equip the first guards — the in-world source of the one-time starting Bakal grant (SYSTEMS §4).

## 8. Political Structures — Terminology Guardrails

| Term | Status | Use in game |
|---|---|---|
| *Datu* | Widespread leader title (Visayan, Tagalog, Mindanao groups, Malay world) **[H]** | Local chiefs, house heads |
| *Lakan* | Tagalog-area high-status title **[H][V]** | Ilaya paramount chiefs |
| *Rajah* | Indic-derived title in some coastal polities **[H][V]** | Optional flavor title; never used for highlanders |
| *Sultan* | Title of Islamic polities (Sulu, Maguindanao, Lanao lake) **[H]** | Tatlong Kasultanan only |
| *Timawa*, *tumao*, *oripun* | Visayan social categories reported in colonial-era sources **[C]** (details disputed) | Flavor/codex only; no slavery mechanic |
| *Maginoo / maharlika / alipin* | Tagalog-area social categories in colonial-era sources; *maharlika*'s precolonial meaning is **[C]** | Flavor only; *maharlika* not used as "royalty" |
| *Hari* | Modern Filipino word for "king" | Player's fictional style *Hari ng Kapuluan* **[F]**: *not* a claimed precolonial paramount title |
| *Alipin/oripun* (dependents) | Existed **[H]** | Mentioned in lore only; **no slave mechanics** (design choice) |

**Design decision:** no player "conquest by destroying cultures." The *quality* of the ending depends on how many factions consent as allies (§19; SYSTEMS §19).

## 9. Historical Inspiration and Research Standards

1. Prefer primary/archaeological evidence and Philippine institutions: [National Museum of the Philippines](https://www.nationalmuseum.gov.ph/), [National Historical Commission of the Philippines](https://nhcp.gov.ph/), [National Library of the Philippines](https://www.nlp.gov.ph/), and peer-reviewed scholarship (e.g., William Henry Scott, *Barangay: Sixteenth-Century Philippine Culture and Society*, Ateneo de Manila University Press, 1994 **[V]** for edition details).
2. Colonial-era sources (Pigafetta, Plasencia, Loarca, the Boxer Codex) reflect outsider views; treat as evidence with bias **[H]**.
3. Wikipedia and news pages are *pointers only*, never the sole citation.
4. Anything without a reliable source is tagged **[F]** or **[C]**, never silently "authentic."
5. Indigenous cultural material requires consultation, and under Philippine law (the Indigenous Peoples' Rights Act, RA 8371) use of indigenous knowledge may require Free, Prior and Informed Consent through the National Commission on Indigenous Peoples **[V]** — to be confirmed with counsel before release.
6. In-game **Codex** entries must carry an evidence tag and a source.

## 10. Historical Accuracy Classification — Claims Register

Sources marked ✔ were retrieved in this session's searches (secondary summaries; confirm primary/NMP before shipping).

| Claim used | Tag | Source / note |
|---|---|---|
| Laguna Copperplate Inscription dated Saka 822 = 21 April 900 CE; held by the National Museum; mixed Old Malay/Sanskrit/other elements; discovery year disputed (1987/1989) | **[H]** | ✔ https://en.wikipedia.org/wiki/Laguna_Copperplate_Inscription (secondary — **[V]** with NMP) |
| Butuan plank-built boats (balangay), found 1976, ~15 m long average, edge-pegged; count of boats cited as 8–10 depending on source; a dated specimen ~320 CE is cited | **[H]/[V]** | ✔ https://en.unesco.org/silkroad/knowledge-bank/butuan-archaeological-finds-profound-implications-philippines-and-southeast-asian ; counts/dates **[V]** with NMP |
| Tagalog/Visayan societies had leader-led communities (*barangay*) and hierarchical categories; details and terms disputed | **[H]/[C]** | ✔ pointers only (Wikipedia *Datu*, *Maginoo*, *Tumao*); verify via Scott (1994) |
| "*Maharlika*" popularized/reinterpreted in 20th-century politics; precolonial meaning uncertain | **[C]** | ✔ search summary; **[V]** |
| The **Code of Kalantiaw** is a 20th-century forgery — **excluded** from the game | **[H]** | Scott (1968) *A Critical Study of the Prehispanic Source Materials…* **[V]** |
| Rice Terraces of the Philippine Cordilleras are a UNESCO World Heritage Site; their *age* is debated — game never states "2,000 years" | **[H]/[C]** | UNESCO World Heritage List entry **[V]**; archaeology (e.g., S. Acabado) **[V]** |
| Visayan body tattooing ("*pintados*") appears in the Boxer Codex (c. 1590) | **[H]** | **[V]** — cite exact folio before use |
| Sulu and Maguindanao sultanates: traditional founding dates (c. 1405, early 1500s) | **[C]** | **[V]**; the game uses no dates |
| Princess Urduja (from Ibn Battuta's account; location unclear) | **[C]/[M]** | Not used in MVP; expansion note only |
| Habagat/Amihan = SW/NE monsoon | **[H]** | PAGASA terminology **[V]** |

## 11. Fictional Character Design Principles **[F]**

1. **Specific, not stereotyped.** Each hero has a faction, a trade, a flaw, and a want.
2. **Skill over species.** Heroes are defined by what they *do* (class), not by exotic traits.
3. **Gender balance.** Women as leaders, smiths, navigators, and scholars where evidence supports female social authority (e.g., the *babaylan* role **[H]**).
4. **No "tribal" shorthand.** No savage/noble-savage tropes; no headhunting depiction; no villain-by-ethnicity. The main antagonist is a **multi-origin opportunist coalition** (§19).
5. **Names.** MVP names are *coined placeholders* **[F][V]** — each must be reviewed by a speaker/consultant of the relevant language before final art/VO.
6. **Original designs only.** No lookalike of existing gacha/strategy characters.

## 12. Historical Character Inclusion Policy

| Tier | Policy |
|---|---|
| **MVP** | **Zero real persons as playable heroes.** Real people may appear only as Codex references. |
| Post-MVP "Historical Legends" pack | Requires: documented existence **[H]**, a consultant review, descendant/community sensitivity check, and a "Based on…" panel stating what is documented vs invented. |
| Excluded | Fabricated figures presented as real (e.g., Code of Kalantiaw), living persons, religious figures, and anyone whose representation would be a caricature. |
| Titles | A historical person's actual title only, never reassigned (e.g., no calling a Visayan *datu* "sultan"). |

## 13. Character Classes (canonical; 5)

| Class | Role | Primary attributes | Troop synergy | Faction flavor of the class |
|---|---|---|---|---|
| **Mandirigma** | Frontline commander | Lakas, Liksi | Talim | Warriors of every faction (weapons differ) |
| **Mandaragat** | Navigator/marine | Liksi, Pamumuno | Sagwan | Visayan & Sama-inspired seafarers; river-sailors |
| **Babaylan** | Healer/mystic (generic *class label* — see below) | Talino, Tatag | All (support) | *Katalonan* (Ilaya) **[V]**, *Babaylan* (Dagat-Pulo), *Mumbaki* (Hagdanan) **[V]**, *Pandita/scholar-healer* (Kasultanan) — **different roles, shown with different names and animations** |
| **Panday** | Smith/artisan | Lakas, Tatag | Bantay | Gold, iron, brass, weaving crafts by region |
| **Pantas** | Sage/envoy/strategist | Talino, Pamumuno | Mamamana | Law-speakers, ledger-keepers, scholars |

Attribute names (Lakas, Tatag, Liksi, Talino, Pamumuno) and numbers: SYSTEMS §9.

## 14. MVP Hero Roster (20) **[F]** — all names placeholders [V]

Rarity: Karaniwan (common) 8 · Bihira (rare) 6 · Dakila (epic) 4 · Alamat (legendary) 2.

| ID | Name | Faction | Class | Rarity | Concept |
|---|---|---|---|---|---|
| H01 | Bagwis | Ilaya | Mandirigma | Karaniwan | River-guard captain; starting hero |
| H02 | Marikit | Ilaya | Pantas | Bihira | Ledger-keeper and envoy; story advisor |
| H03 | Sinag | Ilaya | Panday | Dakila | Master goldsmith-armorer |
| H04 | Hiraya | Ilaya | Babaylan | Alamat | Dream-reader of the river spirits **[M]** |
| H05 | Alon | Dagat-Pulo | Mandaragat | Karaniwan | Young paddle-captain |
| H06 | Habagat | Dagat-Pulo | Mandaragat | Bihira | Storm-reader navigator |
| H07 | Tambuli | Dagat-Pulo | Mandirigma | Dakila | Horn-captain; tattooed war leader |
| H08 | Lawod | Dagat-Pulo | Babaylan | Karaniwan | Tide-healer |
| H09 | Lagud | Hagdanan | Panday | Karaniwan | Terrace wall-builder |
| H10 | Ulap | Hagdanan | Babaylan | Bihira | Ritual rice-keeper |
| H11 | Kuyag | Hagdanan | Mandirigma | Karaniwan | Ridge defender |
| H12 | Tungtong | Hagdanan | Pantas | Dakila | Elder-moot mediator |
| H13 | Kamal | Kasultanan (Tabid) | Mandirigma | Bihira | Sea-house blademaster |
| H14 | Salihah | Kasultanan (Lawa) | Pantas | Karaniwan | Lake-house scholar |
| H15 | Anwar | Kasultanan (Ilog) | Mandaragat | Karaniwan | River-valley boatman |
| H16 | Nurjana | Kasultanan (Lawa) | Panday | Alamat | Brass-caster of renowned craft |
| H17 | Agum | Amihan | Mandaragat | Karaniwan | Coastal trader-sailor |
| H18 | Taray | Amihan | Panday | Bihira | Master weaver-engineer |
| H19 | Naimas | Amihan | Pantas | Bihira | Quiet bargain-broker |
| H20 | Pagay | Amihan | Babaylan | Dakila | Seasons-reader of the wind |

Class counts: 4 each ✔. Starting heroes: H01 (free) and H02 (story, Stage 1).

## 15. Filipino Cultural Representation — Rules

1. **Region first.** Every asset/lore entry names its source culture; no pan-Filipino costume or house.
2. **Religion.** Indigenous belief is shown respectfully (spirits are not "monsters"); Islamic content follows Islamic norms (no depiction of prophets; no mockery; no music/wine tropes) and is reviewed by Muslim consultants **[V]**.
3. **Sacred objects.** Items like guardian figures (*bulul* **[I]**) are never loot or "gacha chase" items; they appear only as environmental/cultural elements.
4. **No conflation.** Never place Tausug, Maranao, and Maguindanaon traits on one character; the Kasultanan faction uses three houses.
5. **Living cultures.** Present cultures as continuing, not extinct; Codex includes "Today" notes.
6. **Consultation checklist** before art lock: National Museum curators, regional cultural workers, NCIP guidance where indigenous content is used **[V]**.

## 16. Architecture, Environment, Clothing, Weapons, Ships

**Architecture & environment (district-based; evidence tags)**

| District | Building language | Tag |
|---|---|---|
| Dalisay core | Stilted wood-and-nipa halls, bamboo pilings, open-air council hall | **[I]** (vernacular tradition; exact precolonial forms uncertain **[C]**) |
| Ilaya quarter | Riverside stilt houses, goldsmith shops | **[I]** |
| Hagdanan quarter | Raised pyramid-roofed houses, stone-walled terraces | **[I]** |
| Kasultanan quarter | Raised hall with carved *okir*-style panels (royal-house form of Lanao *torogan* **[I][V]**) | **[I]** |
| Pantalan (harbor) | Pier, boat sheds, cargo racks | **[I]** |
| Fortification | Wood-and-earth *kuta* palisades **[H]** | **[H][I]** |
| **Excluded** | *Bahay na bato*, churches, stone Spanish-style forts (colonial) | — |

**Clothing** *(all stylized; consultants must confirm each [V])*: Ilaya — woven wraps with gold ornaments; Dagat-Pulo — wrap garments, tattoo patterning (*pintados* **[I]**); Hagdanan — woven wraps, beads, wood/horn ornaments; Kasultanan — *malong* tubular cloth **[I]**, *pis siyabit*-style headcloth (Tausug) **[I][V]**; Amihan — handwoven cotton (*abel*/*inabel*-style) **[I]**.

**Weapons** — real forms **[I]**: *sibat* (spear), *kalasag* (shield), *bolo/itak*, *kampilan* (long blade, Mindanao/Visayas), *kris/kalis*, *barong* (Sulu), *sumpit* (blowpipe), bows. *Lantaka* (small bronze cannon) appears in Malay-world trade by the 16th c. **[H][V]**; keep as support unit only in late chapters. Armor: woven fiber/rattan, hide, quilted cloth; imported metal pieces as rare equipment **[I]**.

**Ships**

| Ship | Use | Tag |
|---|---|---|
| *Balangay* | Starting expedition vessel | **[H]** (archaeology at Butuan) |
| *Karakoa* | Late-game war/expedition ship (outriggers, raised platforms) | **[I][V]** (mostly colonial-era descriptions) |
| *Paraw* | Small fast coastal craft | **[I]** |
| *Lanong* / *vinta* | Post-MVP faction ships | **[I][V]** |

## 17. Mythology and Folklore Integration **[M]**

- Never presented as history; every appearance is framed as *"the people say…"*.
- Used for **omens, events, and optional "Alamat" encounters**, never to ridicule a belief system.
- Candidates (all consultation-gated [V]): *Bakunawa* eclipse serpent (Visayan) — drives the Chapter 3 "Eclipse Year" omen; *diwata*/nature-spirit shrines; *Sarimanok* as an ornament motif only, not a collectible.
- **No** *aswang*/horror content in the MVP. **No** deities as playable or purchasable.
- Spirits and ancestors (*anito* and equivalents) are shown with reverence: shrines as buildings-of-culture, not summoning mechanics.

## 18. Story Premise **[F]**

The old **Sanggunian ng Limang Daungan** (Council of Five Harbors) that kept sea-lanes safe has collapsed after a famine year and an eclipse that people read as an omen **[M]**. Raiders and rival tariffs choke trade. A modest ruler founds **Dalisay** at the five-river mouth. If sea-lanes can be restored, all five regions prosper — but who will keep the peace? Title: **Hari ng Kapuluan** — a *fictional* paramount office that exists only if enough powers consent.

## 19. Main Campaign Storyline **[F]** (20 stages = 4 chapters × 5; numbers: SYSTEMS §17)

| Ch | Title | Stages | Beats | Boss (stage) |
|---|---|---|---|---|
| 1 | **Paglalatag** (Foundation) | 1–5 | Found Dalisay; meet Marikit; river bandits; first trade | 5: *Flood-bandit chief* |
| 2 | **Limang Tubig** (Five Waters) | 6–10 | Meet all five factions; choose first alliance; strait raiders | 10: *Black-sail raider captain* |
| 3 | **Ang Dilim** (The Eclipse Year) | 11–15 | Famine and omen panic; moral choices on rationing and aid; sabotage traced to coalition | 15: *Coalition admiral* |
| 4 | **Hari ng Kapuluan** | 16–20 | Council at Limang Ilog; defend the Council; final confrontation | 20: **Tuklaw**, leader of the *Itim na Layag* (Black Sails) coalition |

**Antagonist.** Tuklaw — a former harbor-master turned warlord-merchant who profits from chaos; his coalition has members of **many** origins (no ethnic villainy). **Endings** (by Ugnayan state, SYSTEMS §19): *Consensus Hari* (≥3 factions allied), *Hari by Arms* (<3 allied but victorious — Dalisay is feared, Dangal penalty), *Council Restored* (no title taken). All endings leave the world open for expansions.

## 20. Future Historical Expansion Opportunities (post-MVP)

| Candidate | Why | Risk |
|---|---|---|
| **Butuan/Caraga** river-port polity | Strong archaeology (balangay, gold) **[H]** | Needs NMP consultation |
| **Kapampangan** river polities | Required cultural diversity; Pampanga delta | Source scarcity **[C]** |
| **Pangasinan/Samtoy/Chinese trade** (Ming-era trade) | Trade-based gameplay | Dating uncertainty **[V]** |
| **Sama-Bajau houseboat communities** | Sea-nomad culture | Strong sensitivity; consultation required |
| **Sulu/Maguindanao/Lanao deep dives** | Separate faction DLCs per people | Must keep separate |
| **Historical Legends pack** | Real figures | See §12 |
| Multiplayer (alliances, async PvP) | SYSTEMS §29 | Scope |

## 21. Visual Art Direction

- **3D:** Premium stylized, warm tropical light; handcrafted-miniature look; chibi proportions (~2.5 heads) on heroes/troops; readable silhouettes by class.
- **Portraits:** Detailed 2D painterly half-body, 1024×1280 source; each rarity gets a frame — Karaniwan (bamboo), Bihira (woven rattan), Dakila (carved wood with gold inlay), Alamat (gold filigree + pearl).
- **UI skin:** Woven-texture panels, carved-wood buttons, subtle geometric trim — *per-faction trims used only on that faction's content*.
- **Palette:** Base: deep teal, warm cream, terracotta, mango yellow; resource colors: Palay gold-yellow, Kahoy brown, Bakal slate-blue, Ginto bright gold, Dangal crimson-violet (also distinguished by icon shape for colorblind access).
- **Color rules:** Avoid a stereotypical "jungle-only" look; show cities, ports, and craftsmanship.
- **Assets are not generated in Phase 1.**

## 22. Audio Direction

| Context | Instrumentation (each tied to its culture) |
|---|---|
| Dalisay (neutral hub) | Layered, blending: *kubing* (jaw harp), bamboo percussion, light *kulintang* |
| Ilaya | *Kudyapi*-like plucked lute **[I]**, river ambience |
| Dagat-Pulo | Conch/horn (*tambuli*), drums, wave textures |
| Hagdanan | *Gangsa* flat gongs, *tongali* nose flute **[I]**, mountain ambience |
| Kasultanan | *Kulintang* gong ensemble, *agung*, *kudyapi* |
| Amihan | Bamboo flutes, wind and shore ambience |
| Battle | Rhythmic gong/drum, tempo scales with rounds |

Rules: use consultants/musicians for authenticity; no stock "tribal" loops; licensed recordings only. MVP is music + SFX, **no voice acting**.

## 23. Naming and Terminology Conventions

- **Language:** English UI; Filipino/regional nouns kept for in-world things and glossed on first use (tooltip).
- **Canonical names (all docs):**
  - Resources: **Palay, Kahoy, Bakal, Ginto, Dangal** (+ premium *Perlas*, summons *Panawagan Token*, hero XP *Aral*, skill upgrade *Husay Token*, hero duplicates *Alaala Fragments*).
  - Buildings: **Bahay-Hari, Palayan, Kahuyan, Minahan, Pandayan, Pantalan, Kamalig, Tahanan, Sanayan, Bulwagan.**
  - Troops: **Bantay, Talim, Mamamana, Sagwan.** Attributes: **Lakas, Tatag, Liksi, Talino, Pamumuno.**
  - Rarity: **Karaniwan, Bihira, Dakila, Alamat.** Formations: **Hanay, Pader, Sibat.**
  - Factions: Ilaya Confederacy, Dagat-Pulo League, Hagdanan Highlands, Tatlong Kasultanan, Amihan Coast. Player kingdom: **Dalisay.**
- **Style:** Faction/region terms capitalized; terms with no English equivalent italicized only in lore text, not UI.
- **IDs (data):** `snake_case`, e.g., `bldg_palayan`, `hero_h01_bagwis`.
- **Language review:** every Filipino/regional term in release builds passes native-speaker review **[V]**.
