# HARI NG KAPULUAN — UI/UX BLUEPRINT
*Phase 1 · v0.1 · Planning only · No mockups or images generated.*

Names/lore: [GAME_BIBLE.md](GAME_BIBLE.md) · Rules/numbers: [SYSTEMS_SPECIFICATION.md](SYSTEMS_SPECIFICATION.md) (cited as **SYS §n**). This document does not repeat formulas; it says what the player sees and does.

---

## 0. Global Design Rules

| Topic | Rule |
|---|---|
| Orientation | **Portrait only** (reference 360×800 dp; supports 320–430 dp wide, 16:9 to 20:9, safe-area insets). |
| One-handed use | All primary actions in the **bottom 40%** (thumb zone). Top ~15% is read-only info. Sheets slide from the bottom; the close/back control is reachable at the bottom, never only a top-left "X". |
| Touch | Min target 48×48 dp, 8 dp spacing; no hover-dependent UI; long-press = optional info; swipe never the only path. |
| Type | Min 14 sp body, 12 sp captions only for non-critical; text scale 85–130% supported. |
| Accessibility | Resource/rarity use **icon shape + color**; reduced motion option; haptics toggle; contrast ≥ 4.5:1. |
| Language | English; Filipino/regional terms get a **tap-to-gloss** tooltip and Codex entry (evidence tag shown in the Codex: H/I/C/M/F). |
| Modality | Max one modal at a time; battle never interrupted by pop-ups. |
| Confirmations | Only for irreversible or costly actions (spend > 25% of stock, cancel, reset). |

### 0.1 Standard States (reused by every screen — defined once)

| State | Pattern |
|---|---|
| **Loading** | Skeleton cards (≤ 400 ms). If > 3 s, a woven-pattern spinner + "Still preparing…"; never a blocking full-screen spinner for local data. |
| **Empty** | Illustration slot + one sentence + **one** button leading to the fix (e.g., "No heroes yet → *Summon*"). |
| **Error (recoverable)** | Inline banner, plain language, **Retry**; state preserved. |
| **Error (blocking)** | Modal with cause, what is safe ("your save is untouched"), and 1–2 buttons. |
| **Insufficient resource** | Cost chip turns red; button stays enabled and opens a **"Get more"** sheet (shows production rate, time to afford, shortcuts to Trade/Expedition). |
| **Locked** | Greyed with the exact requirement ("Requires Kingdom Level 3"); tapping shows a "Go to Bahay-Hari" shortcut. |

In each screen table, "Empty/Loading/Error" list only **what is specific**; otherwise use these.

## 1. Main Navigation

**Bottom tab bar (5 tabs, 56 dp):** Kingdom · Heroes · Campaign · Council · More.
**Persistent top bar (non-interactive except bell & profile):** Ruler Level ring · Resource bar (§3) · Bell (Notifications).
**Floating bottom-right thumb button (FAB)** per tab: Kingdom = *Collect everything that's ready* (never required to receive production; production is credited automatically); Heroes = *Summon*; Campaign = *Continue* (next stage); Council = *Petitions*; More = none.

```mermaid
flowchart TD
  T[Bottom Tabs] --> K[Kingdom Dashboard]
  T --> H[Heroes]
  T --> C[Campaign Map]
  T --> CO[Council Hub]
  T --> M[More]
  K --> BM[Building Detail] --> BU[Upgrade Sheet]
  K --> AR[Army Management]
  H --> HC[Collection] --> HP[Hero Profile] --> HU[Hero Upgrade]
  H --> HR[Recruitment]
  C --> BP[Battle Prep] --> AR
  BP --> BT[Battle] --> BR[Battle Results]
  CO --> RC[Royal Council]
  CO --> DP[Diplomacy]
  CO --> TR[Trade]
  CO --> ME[Maritime Expedition]
  CO --> DY[Dynasty]
  M --> DM[Daily Missions]
  M --> EV[Event Center]
  M --> AC[Achievements]
  M --> ST[Settings]
  M --> CX[Codex]
  BELL[Bell] --> NT[Notifications]
```

**Back behavior:** Android back = close top sheet → previous screen → (at tab root) "press again to exit" toast. Tabs keep their own stack; re-tapping a tab returns to its root.

## 2. Kingdom Dashboard (Tab 1)

| Field | Specification |
|---|---|
| **Purpose** | Home: see the kingdom, collect, build, jump to anything that is ready. |
| **Layout** | Top: top bar. Center (≈ 60%): scrollable/pannable stylized 3D isometric Dalisay with 10 building slots, tappable. Bottom-left: **Builder card** (queue, timer). Bottom-right: **Collect everything that's ready** (collects ready results/rewards; never controls production credit). Strip above tab bar: shortcut chips with badges (Missions, Event, Petitions, Expedition, Heir). |
| **Info shown** | Buildings with level badges, timers, "ready" bubbles (never mean uncredited production — production is credited automatically); population & food state (surplus/deficit chip); season icon (Habagat/Amihan); army wounded-timer chip. |
| **Buttons** | Collect everything that's ready · Building (tap) · Builder card · Chips · Food chip → Population sheet. |
| **Interactions** | Tap building → Building Detail; drag to pan, pinch to zoom (double-tap resets); long-press = quick info; swipe up on Builder card = queue. |
| **Navigation** | → Building Detail (§4), Army Mgmt (via Sanayan), Daily Missions, Event Center, Royal Council (Petitions), Expedition, Dynasty. |
| **Empty** | Day-1: tutorial arrow to Sanayan build slot; empty slots show "+" ghost with cost. |
| **Loading** | City silhouette + skeleton chips; assets stream in. |
| **Error** | Missing 3D asset → fallback 2D icon building; save-failure banner (non-blocking) "Not saved — Retry". |

## 3. Resource Bar (component)

| Field | Specification |
|---|---|
| **Purpose** | Always-visible stock and rates for the 5 resources. |
| **Layout** | Top bar: **Palay, Kahoy, Bakal, Ginto, Dangal** chips (icon + 4–5 digit abbreviated count, e.g., "12.4K"); Perlas and Panawagan Tokens in a collapsible second row ("pull-down"). |
| **Info** | Count, cap fill (ring), red tint at cap; ▼ if consumption > production (Palay). |
| **Buttons** | Tap a chip → **Resource sheet** (rate/h, cap, time to full, sources, sinks); long-press = tooltip. |
| **Interactions** | Count animates on change; cap-hit shows "Storage full — upgrade Kamalig". |
| **Navigation** | Resource sheet → Building Detail of the producer; → Trade. |
| **Empty** | N/A. **Loading:** "—" skeleton. **Error:** If data invalid, shows last known with ⚠ and "Syncing local save…". |

## 4. Building Management

| Field | Specification |
|---|---|
| **Purpose** | Inspect, upgrade, assign advisor to one building. |
| **Layout** | Bottom sheet (70% height): header (name, level, 3D preview); tabs *Overview · Advisor · Specials*; footer with primary button (Upgrade). |
| **Info** | Output/h now → next level, storage/housing values, advisor bonus A, ready/queued state; special panel per building (Sanayan: train troops; Pandayan: craft/enhance; Pantalan: trade & ships; Bulwagan: Council; Kamalig: caps). |
| **Buttons** | **Upgrade** · Advisor slot · Special action (Train/Craft/Ships/Council) · Info (ⓘ) · Close. |
| **Interactions** | Swipe between buildings (left/right) inside the sheet; drag down to close. |
| **Navigation** | Upgrade → §5; Train → Army Mgmt; Ships → Expedition; Craft → Hero equipment (§9); Council → §14. |
| **Empty** | Unbuilt slot: shows *Build* with L1 cost and unlock requirement. |
| **Loading** | Skeleton rows. |
| **Error** | Builder busy → "Builder busy, finishes in 4:32" + *Add to queue* (when 2nd builder at RL10). Locked → exact requirement. |

## 5. Building Upgrade Screen

| Field | Specification |
|---|---|
| **Purpose** | Confirm and start a build/upgrade. |
| **Layout** | Bottom sheet: before→after stat rows (green deltas), cost chips, time, requirement checklist, big **Upgrade** button anchored bottom; below it a smaller *Cancel*. |
| **Info** | Costs vs stock, requirement ticks (KL, other buildings), time, XP gain, "Pays back in ~18 h" hint. |
| **Buttons** | Upgrade · Get more (if short) · Cancel. |
| **Interactions** | Tap-hold on a red cost chip → see how to obtain; Upgrade → timer animation & "Queued" toast. |
| **Navigation** | → Dashboard (timer on building); → Get-more sheet (Trade/Expedition). |
| **Empty** | No next level (max level) → "Maximum level" + Bahay-Hari hint if capped by KL. |
| **Loading/Error** | Standard; error "Couldn't start upgrade — resources not spent" with retry. |

```mermaid
flowchart LR
  A[Tap building] --> B{Free builder?}
  B -- no --> Q[Show queue / wait]
  B -- yes --> C{Enough resources?}
  C -- no --> G[Get-more sheet] --> A
  C -- yes --> D{Requirements met?}
  D -- no --> R[Show requirement + shortcut]
  D -- yes --> E[Confirm Upgrade] --> F[Timer on building] --> DONE[Completion toast + XP]
```

## 6. Hero Collection

| Field | Specification |
|---|---|
| **Purpose** | Browse, filter and select heroes. |
| **Layout** | Top: filters (Class, Faction, Rarity) as a horizontally scrollable chip row; grid 3×N portrait cards; bottom: sort button + **Summon** FAB. |
| **Info** | Card: portrait, rarity frame, class icon, level, ★, state badge (Army/Advisor/Expedition/Tutor). Unowned heroes appear as silhouettes (with fragment progress, e.g., "3/10", shown only once fragments exist). Counter "Heroes 12/20". |
| **Buttons** | Card (tap) · Filter chips · Sort (Power/Level/Rarity/New) · Summon. |
| **Interactions** | Tap → Hero Profile; long-press → quick compare; swipe between filtered heroes inside profile. |
| **Navigation** | → Profile (§8); → Recruitment (§7). |
| **Empty** | Not possible after tutorial (H01 owned); filtered-empty: "No heroes match — Clear filters". |
| **Loading/Error** | Skeleton grid; portraits lazy-load with class-colored placeholder. |

## 7. Hero Recruitment (Panawagan)

| Field | Specification |
|---|---|
| **Purpose** | Summon heroes with Panawagan Tokens. |
| **Layout** | Top: rarity odds link and **pity meters** (Dakila n/20, Alamat n/80, Choice n/120). Center: ritual-style summon scene (skippable). Bottom: **Summon ×1** and **×10** buttons with token cost; token balance. |
| **Info** | Rates always visible via "Rates" button (60/28/10/2); duplicate rule; list of obtainable heroes (all 20). |
| **Buttons** | Summon ×1 · ×10 · Rates · Skip animation · Choice (appears at 120). |
| **Interactions** | Result reveal: card flip one by one (tap to skip all); NEW/duplicate badges; duplicate → fragments added. |
| **Navigation** | → Hero Profile of new hero; → Collection. |
| **Empty** | 0 tokens: buttons show cost in red + "Earn tokens: Missions · Campaign · Events". |
| **Loading** | Deterministic local result → < 300 ms; no network spinner in MVP. |
| **Error** | Save failure after summon → result is *not* lost: held in "pending" and retried; message "Your summon is safe." |
| **Ethics** | No countdown timers, no "limited!" language; pity and odds one tap away; no real-money prompts in MVP. |

## 8. Hero Profile

| Field | Specification |
|---|---|
| **Purpose** | Full hero view and entry to upgrades. |
| **Layout** | Top 45%: 2D portrait (swipe to 3D chibi turntable). Middle: 5 attributes bars, Power number, ★ row. Bottom: tabs **Skills · Gear · Story**; primary button **Level up** (opens §9). |
| **Info** | Class, faction, evidence note ("Fictional character; inspired by …"), attributes (base + gear), skills with levels, equipment slots, advisor affinity, lore. |
| **Buttons** | Level up · Promote ★ · Assign (Army / Advisor / Tutor) · Gear slots · Back. |
| **Interactions** | Tap skill → description/next level; tap slot → gear picker; swipe left/right → next hero. |
| **Navigation** | → Hero Upgrade (§9); → Army (assign); → Bulwagan (advisor). |
| **Empty** | Unowned (via Codex): silhouette + "Recruit via Summon / Guest hero (Allied)". |
| **Loading/Error** | Standard; unavailable art → placeholder portrait with class color. |

## 9. Hero Upgrade

| Field | Specification |
|---|---|
| **Purpose** | Spend Aral, Husay Tokens, Fragments, gear materials on one hero. |
| **Layout** | Bottom sheet with 3 tabs: **Level** (Aral picker + XP bar), **Skills** (3 cards with + buttons), **Star** (fragment progress). Gear enhance opens from the Gear slot. |
| **Info** | XP needed, level cap (`min(50, 5×KL)`), resulting Power delta preview (green), costs. |
| **Buttons** | Use Aral S/M/L (+1/+10 hold-to-repeat) · Upgrade skill · Promote ★ · Enhance/Craft gear. |
| **Interactions** | Hold button repeats; "Max" fills to the cap; confirmation only for ★ promotion. |
| **Navigation** | → Profile; → Pandayan (craft). |
| **Empty** | No Aral → "Get Aral: Missions · Expeditions · Campaign". |
| **Loading/Error** | Standard; at cap → "Level cap reached — upgrade Bahay-Hari" with shortcut. |

## 10. Army Management

| Field | Specification |
|---|---|
| **Purpose** | Configure commander, lieutenants, troops, formation; train and heal troops. |
| **Layout** | Top: Power & capacity bar (`troops/ArmyCap`). Middle: 3 hero slots (1 large commander + 2 small) ; below, 4 troop rows (Bantay, Talim, Mamamana, Sagwan) with stepper. Bottom: formation selector (Hanay/Pader/Sibat) and **Save Army** / **Train** buttons. |
| **Info** | Troop counts by tier; wounded timer; counter-cycle icon (Bantay>Talim>Mamamana>Sagwan>Bantay); food upkeep delta. |
| **Buttons** | Pick hero · +/- troops · Auto-fill · Train troops · Heal info · Formation. |
| **Interactions** | Tap hero slot → picker (excludes stationed advisors); drag troop slider; "Auto-fill" picks best by Power while respecting cap. |
| **Navigation** | From Kingdom (Sanayan) or Battle Prep; → Hero Profile; → Train sheet. |
| **Empty** | No troops: "Train your first Bantay at the Sanayan" + Train. |
| **Loading/Error** | Standard; "Army over capacity" inline red; training blocked by food → "Palay low" warning. |

## 11. Campaign Map

| Field | Specification |
|---|---|
| **Purpose** | Select stages and follow the story. |
| **Layout** | Vertical scrolling illustrated map of Liwayway Archipelago (current chapter), nodes in a winding path from bottom (start) to top; chapter tabs at top; **Continue** FAB (bottom-right); stage count/stars summary. |
| **Info** | Stage number/name, recommended level & KL, stars (★★★), **Sweep attempts today n/10 (bank max 20) with reset time**, boss crest on stages 5/10/15/20, locked chapters with KL requirement. |
| **Buttons** | Stage node · Chapter tabs · Continue · Sweep (on ★★★ nodes; disabled at 0 attempts) · Story recap. |
| **Interactions** | Tap node → Battle Prep sheet; pan/scroll; map zooms between chapters. |
| **Navigation** | → Battle Prep (§12); → Story dialog. |
| **Empty** | N/A (stage 1 always open). |
| **Loading/Error** | Map tiles skeleton; locked → requirement + Bahay-Hari shortcut. |

## 12. Battle Preparation

| Field | Specification |
|---|---|
| **Purpose** | Preview enemy, confirm army, start battle. |
| **Layout** | Bottom sheet 85%: enemy panel (commander portrait, troop mix bars, S multiplier as "Strength ×1.24"), recommendation line ("Recommended Lv 6 · Power 540"), player army panel (compact), formation selector, rewards preview, big **Battle!** button; secondary *Edit Army*. |
| **Info** | Your Power vs enemy Power (with color: green/amber/red), counter hints ("Enemy: 40% Talim → bring Bantay"), expected outcome label (Likely win / Close / Risky), first-clear rewards, wounded/food warnings. |
| **Buttons** | **Battle!** · Edit Army · Formation · Sweep (★★★, shows attempts n/10) · Close. |
| **Interactions** | Tap enemy group → shows strengths; "Risky" shows confirm tooltip, not a modal. |
| **Navigation** | → Army Management; → Battle; → Campaign Map. |
| **Empty** | No army set → Battle! disabled, primary button becomes **Set up army**. |
| **Loading/Error** | Standard; starvation warning ("Troops −10% — Palay is 0"; one −10% combat effect, not stacked; population does not grow while Palay is 0). |

**Repeat-clear banner (Battle Prep and Results):** on a cleared stage the sheet shows "Repeat rewards: n attempts left today" (Sweep and manual replay share the counter) or, at 0, "Allowance used — replay gives no rewards; stars still count". Sweep is disabled at 0 with the reset time shown. Rules: SYS §17.

**Battle screen (cutscene-light):** 3D stage with chibi units clashing; HP-pool bars at top; round counter; skill banners at rounds 2 and 6; controls at bottom: **Skip**, **1×/2×/4×** speed. No input required. Pausing leaves via Skip.

## 13. Battle Results

| Field | Specification |
|---|---|
| **Purpose** | Show outcome and rewards; guide next step. |
| **Layout** | Full-screen: banner Victory/Defeat; ★ row; casualty summary (lost vs wounded vs survivors); rewards list; XP gains for heroes; bottom buttons. |
| **Info** | Rounds taken, HP remaining %, wounded return timer (20 min), drops, first-clear tokens, level-up flags. |
| **Buttons** | **Next Stage** (win) / **Retry** / **Improve Army** (defeat) · Replay report · Home. |
| **Interactions** | Tap rewards to collect; "Battle report" opens round-by-round log (counters, skill effects). |
| **Navigation** | → Campaign Map; → Battle Prep; → Army; → Kingdom. |
| **Empty** | N/A. |
| **Loading/Error** | If save fails: results held in memory, banner "Retry save"; rewards are credited once only (idempotent). |
| **Defeat tone** | Constructive tips (counter cycle, formation) — never shaming or purchase prompts. |

## 14. Royal Council (Bulwagan)

| Field | Specification |
|---|---|
| **Purpose** | Advisors, decrees, and Hatol (royal judgments). |
| **Layout** | Segmented tabs: **Hatol · Advisors · Decrees**. Hatol: card stack (swipe-less; big option buttons at bottom). Advisors: building list with seat cards (1–3). Decrees: 3 cards with Dangal cost/cooldown. |
| **Info** | Hatol text, options with *visible effect icons* (hidden axis shift is shown as ▲Habag/▲Higpit); advisor bonus preview; decree duration/cooldown. |
| **Buttons** | Option A/B/C · Assign advisor · Activate decree. |
| **Interactions** | Select option → preview of effects → Confirm; assign advisor via hero picker. |
| **Navigation** | From Council hub or Bulwagan; → Hero Profile. |
| **Empty** | No petitions: "The court is quiet. Next petition in 5:12:00" (timer). |
| **Loading/Error** | Standard; "Seat locked — Requires KL5". |

## 15. Diplomacy Interface

| Field | Specification |
|---|---|
| **Purpose** | Manage Ugnayan with the 5 factions. |
| **Layout** | Horizontal faction carousel (card per faction; swipe) with large crest; below: Ugnayan meter (−100…+100) & status; action list (Gift, Envoy, Festival, Request); bottom primary action. |
| **Info** | Faction name, culture note (evidence tag), specialty, status effects, daily limits remaining, active request countdown; for Tatlong Kasultanan: sub-tabs *Tabid · Lawa · Ilog* with separate chains. |
| **Buttons** | Gift (amount slider) · Send Envoy (pick hero) · Hold Festival · Accept/Decline Request · Sign Pact (when eligible) · Guest Hero (when Allied). |
| **Interactions** | Meter shows projected ΔUgnayan before confirm; envoy picker sorted by Talino/faction match. |
| **Navigation** | → Trade; → Hero Profile; → Dynasty (marriage pact). |
| **Empty** | Before KL3: locked panel "Unlock at Kingdom Level 3". |
| **Loading/Error** | Standard; "Daily limit reached (+15)". |

## 16. Trade Interface

| Field | Specification |
|---|---|
| **Purpose** | Convert resources via Pantalan trade slots. |
| **Layout** | Top: slot chips (1–3) with cooldown; middle: faction picker (carousel) → **Send** resource + amount slider → arrow → **Receive** preview; bottom **Trade** button. |
| **Info** | Efficiency breakdown (tariff, Ugnayan, specialty, cap), daily volume used, cooldown. |
| **Buttons** | Trade · Max · Swap · Change faction. |
| **Interactions** | Slider with quick 25/50/100%; live preview; tapping "Efficiency" opens breakdown tooltip. |
| **Navigation** | → Diplomacy; → Pantalan. |
| **Empty** | No Pantalan: "Build the Pantalan to trade". |
| **Loading/Error** | Standard; "Daily trade volume reached" with reset time; Hostile faction: "Trade closed". |

## 17. Maritime Expedition

| Field | Specification |
|---|---|
| **Purpose** | Send ships on timed voyages. |
| **Layout** | Top: season banner (Habagat/Amihan + risk modifier); center sea map with 3 destinations; bottom sheet: ship picker, captain picker, **Success %** gauge, rewards preview, **Set Sail**. Active voyages as cards with timers. |
| **Info** | Success probability and its breakdown, durability, time, rewards, failure rule ("30% salvage"). |
| **Buttons** | Set Sail · Collect · Repair · Build ship · Change captain. |
| **Interactions** | Tap destination → updates success gauge; Mandaragat captain highlighted with ★ bonus. |
| **Navigation** | → Pantalan; → Hero Profile. |
| **Empty** | No ship: "Build a Balangay (30 min)" + button. |
| **Loading/Error** | Standard; "Ship needs repair (durability 20)". Completed expedition → Notification + collect card. |

## 18. Dynasty Interface

| Field | Specification |
|---|---|
| **Purpose** | Manage consort, heirs, education, roles. |
| **Layout** | Family tree card (Ruler – Consort – up to 3 Heirs) at top; selected person panel below: portrait, stage (Infant→Adult), aptitude bars (Pamamahala, Digma, Kalakalan), tutor slot, role selector; bottom primary button. |
| **Info** | Stage timers, aptitude growth/day, role effect preview (e.g., "+3.2% production"), pact status. |
| **Buttons** | Assign Tutor · Choose Role (Regent/Marshal/Envoy) · Propose Pact (consent narrative) · View Epilogue (post-game). |
| **Interactions** | Tap node to select; tutor picker excludes busy heroes. |
| **Navigation** | → Diplomacy; → Hero Profile. |
| **Empty** | Before KL4: "Your line begins when the Bahay-Hari reaches L4." |
| **Loading/Error** | Standard. |
| **Cultural rule** | No romance mechanics, no forced marriage framing; consent shown in narrative text. |

## 19. Daily Missions

| Field | Specification |
|---|---|
| **Purpose** | Daily goals and rewards. |
| **Layout** | Top: activity-points bar with 5 chest markers; list of 5 daily mission cards (progress bars); tabs *Daily · Weekly · Login*. |
| **Info** | Progress, reward, reset note "Daily reset: 04:00 in the time zone you started in. Changing your device's time zone doesn't move it." with countdown, activity points toward chests, login streak. Palay mission note: "Palay mission progress is recorded automatically when Palayan production is credited. Claiming mission rewards does not affect production progress." |
| **Buttons** | **Go** (jumps to the relevant screen) · Claim (20 points + 30 Ruler XP) · Claim chest · Claim all (missions, then chests). If a token reward would exceed the 999 cap: "Token limit is 999 — only N of M tokens will be added." |
| **Interactions** | Go → deep link with highlight; completion toast with haptic. |
| **Navigation** | → target screens; → Resource sheet. |
| **Empty** | Locked before KL2. All claimed → "Come back after reset" + countdown. |
| **Loading/Error** | Standard; after a day change completed-but-unclaimed rewards and earned chests are granted automatically and the new set appears; a clock change shows only the reset note above (no "refreshed" message). |

## 20. Event Center

| Field | Specification |
|---|---|
| **Purpose** | Limited-time events. |
| **Layout** | Banner carousel (active events); selected event page: story blurb, task list, milestone track, shop. |
| **Info** | Time left, event currency, rewards, cultural note (inspiration/evidence tag). |
| **Buttons** | Go · Claim · Shop buy · Info. |
| **Interactions** | Milestones claim in sequence; event currency converts to Ginto at end (shown up-front). |
| **Navigation** | → target screens. |
| **Empty** | "No event right now — next: *Habagat Voyage* in 2 days" (or "Check back soon"). |
| **Loading/Error** | Standard; expired event → read-only summary. |

## 21. Settings

| Field | Specification |
|---|---|
| **Purpose** | Preferences and save management. |
| **Layout** | Grouped list: Audio · Display · Notifications · Accessibility · Save & Data · Codex & Credits · About. |
| **Info** | Volume sliders (music, SFX), graphics quality (Low/Med/High), battery saver, text size, reduce motion, haptics, notification toggles + quiet hours, last save time, app version. |
| **Buttons** | Toggle/slider rows · **Save now** · Load backup · Export code · Reset game (double confirm) · Language (EN only; others "Coming soon"). |
| **Interactions** | Changes apply immediately; reset requires typing "RESET". |
| **Navigation** | → Codex; → Credits (incl. cultural consultants); → Tutorial replay. |
| **Empty** | N/A. **Loading:** n/a. |
| **Error** | Load backup fails → "Backup corrupted — try the next backup (2/3)". |

## 22. Tutorial

12 guided steps (≈ 6–8 min), skippable per step and replayable from Settings; story-integrated with Marikit (H02) as guide.

| # | Step | Gate |
|---|---|---|
| 1 | Welcome & choose Founding Tradition | Pick one |
| 2 | See your first Palay arrive (production is credited automatically) | — |
| 3 | Build Sanayan (completes instantly — tutorial only) | Tap build |
| 4 | Explain timers; **Founders' Salvage**: a card says "Your founders salvaged iron fittings from their boats: +150 Bakal" (one-time) | Tap Collect |
| 5 | Train **40 Bantay + 40 Talim** (completes instantly — tutorial only; cost shown: 480 Palay, 120 Kahoy, 200 Bakal, 40 Ginto) | Train |
| 6 | Meet Marikit; assign to Bulwagan (advisor) | KL2 not required (tutorial seat) |
| 7 | Set army (Bagwis + troops) | Save |
| 8 | Stage 1 battle (rigged-easy; ×0.5) | Win |
| 9 | Battle result & wounded explained | — |
| 10 | Upgrade Bahay-Hari | Start upgrade |
| 11 | Daily missions + Summon free tokens (3) | Summon once |
| 12 | Goals & free play | End |

**Founders' Salvage rules (UI):** granted on first Sanayan completion even if the tutorial is skipped (then shown as a Notification + welcome card). The Train sheet shows a **Bakal reserve warning** while Bahay-Hari is L1 and no Minahan exists: "Keep 30 Bakal for Bahay-Hari L2 (needed to unlock the Minahan)" — a warning, not a block.

| State | Specification |
|---|---|
| Overlays | Dimmed screen with highlighted target + arrow; non-target taps ignored (except Skip). |
| Skip | "Skip tutorial" in the top-right of the overlay with a confirm; skipped steps stay in a "Tips" list. |
| Empty/Loading | N/A. |
| Error | If an action fails during tutorial, the step repeats with a hint; the tutorial never blocks the game permanently. |

## 23. Notifications

| Field | Specification |
|---|---|
| **Purpose** | Inform of completed timers and important events. |
| **Layout** | Bell → full-screen list (newest first), grouped Today/Earlier; swipe-left dismiss; "Mark all read". |
| **Types** | Building complete · Training complete · Wounded healed · Expedition complete · Petition arrived · Storage full · Heir milestone · Event started/ending · Daily reset. |
| **Buttons** | Tap item → deep link to the relevant screen · Mark all read · Settings. |
| **OS push (Android):** opt-in at first relevant moment (after first upgrade), quiet hours 22:00–07:00 default, per-type toggles, max 5 pushes/day, no marketing in MVP. |
| **Empty** | "Nothing new. The kingdom is calm." |
| **Loading/Error** | Standard; permission denied → in-app banner explaining how to enable (once). |

## 24. Error and Empty States Catalog

| Situation | Message (plain) | Primary action |
|---|---|---|
| Save failed | "We couldn't save. Your progress is safe in memory." | Retry · Export code |
| Corrupted save | "Your save looks damaged. Restore a backup?" | Restore backup (3 listed) |
| Not enough resource | "You need 120 more Kahoy." | Get more |
| Builder busy | "Builder is busy for 4:32." | Queue / Wait |
| Requirement missing | "Requires Bahay-Hari Lv 3." | Go to Bahay-Hari |
| Over cap | "Storage full." | Upgrade Kamalig |
| Army over capacity | "Army can hold 635 troops." | Auto-fill |
| Starvation | "Palay is 0 — troops −10%." | Go to Palayan / Trade |
| Token limit | "Token limit is 999 — only N of M tokens will be added." / "Token limit reached — N tokens were lost." | OK |
| Clock changed | "Device time changed; timers adjusted." (backward clock: no offline credit until real time catches up) | OK |
| Newer save version | "This save is from a newer version." | Update app |
| Asset load fail | (silent fallback) | — |
| No heroes in filter | "No heroes match." | Clear filters |
| Offline | (game is offline-first; no message) | — |
| Daily limit | "You've reached today's limit." | See reset time |
| Sweep allowance used | "No repeat rewards left today. Resets at 04:00." | Replay anyway · See reset time |
| Time unverified (offline) | "Can't confirm the date. Sweep attempts refresh once we can." | OK |

Tone: calm, specific, never blaming; each error offers exactly one next step.

## 25. Offline-Return Flow

On resume after ≥ 5 min: **Welcome-back sheet** showing resources gained (capped, with the cap noted), completed timers, healed troops, expeditions ready → one **Collect everything that's ready** button (production is already credited); tokens lost to the 999 cap are listed: "Token limit reached — N tokens were lost." Text clarification (Decision 13, offline rule Option C): production gained and food/upkeep consumed are both counted for the **credited** hours only, and the sheet states the credited limit (e.g. "Harvest and feeding counted for 10 h; the kingdom rested after that"); construction, expeditions, training and wounded recovery are shown as completed in real time; if Palay reached 0 inside the credited window, the sheet lists the starvation event (hours inside the credited window, Pop change); starvation is never counted after the credited window, and while Palay is 0 population does not grow and troops have −10% (single effect, Decision 14 §13). This sheet is the first screen after launch and never blocks critical state.

## 26. Open UI Decisions (to resolve in Phase 2)

- Exact art style of the isometric Kingdom (camera angle, zoom limits).
- Whether Battle needs a pause (currently: Skip only).
- Final Filipino-language gloss strategy for tooltips (pronunciation audio?).
- Controller/tablet layout (out of scope; portrait phones only).
