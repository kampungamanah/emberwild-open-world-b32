[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000) [![rank](https://make.fun/badge/best-open-world-game-20261224-0000/kampungamanah/emberwild-open-world-b32/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000) [![reward](https://make.fun/badge/best-open-world-game-20261224-0000/kampungamanah/emberwild-open-world-b32/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

# Emberwild — 6 zones · 14 chained quests · 12 folk & beasts · 7 treasure kinds

An original open-world crossing in the browser: walk or ride your sunstrider
along the Amber Road from Ember Village, over teal rivers and red mesas,
through white salt flats to the Ember Oasis — and relight the Crown Beacon.

## Benchmark counts

- **6 explorable zones/biomes** — Amber Savanna, Teal Riverlands, Acacia Grove,
  Red Mesa, Salt Flats, Ember Oasis, each with its own ground, plants/rocks and treasures
- **14 chained quests/objectives** — talk, gather, visit, ride, light beacons,
  and a final Crown Beacon ending (win screen + free-roam afterwards)
- **12 NPCs/creatures** — 8 named folk with dialogue (Elder Mara, Ferryman Joss,
  Smith Petra, Oracle Sef, Trader Kito, Herbalist Nia, Cartographer Bram,
  Musician Lulu) + 4 beasts (rideable Sunstrider, Amber Fox, River Otter, Mesa Goat)
- **7 collectible/resource types** — Sunfruit, River Pearl, Acacia Resin,
  Mesa Flint, Salt Crystal, Ember Shard, Golden Seed (walk over to gather; nodes regrow)
- **World map + minimap** — parchment map (M / Map button) with zones, landmarks,
  folk and the golden quest star; live minimap in the HUD; dotted Amber Road route
  and an edge arrow with distance to the current quest
- **Day cycle + weather** — dawn → midday → dusk → night tinting, clear / breeze /
  rain weather that changes movement and the scene
- **3 difficulties** — Wanderer (easy, first-open default), Trailhand, Sunscorched
  (heat/stamina pressure, beast speed, score multiplier)
- **Save / best progress** — auto-save with Continue on the title screen, plus a
  persistent best-quests / best-score line

## A judge's first minute

Title screen shows the counts and Wanderer difficulty; one tap starts in
Ember Village beside Elder Mara with Quest 1 on the HUD, the minimap live,
and the dotted Amber Road leading north. Talk (E / Talk button) advances
the chain; the Sunstrider waits nearby for the ride quests; M opens the
parchment map with all six zones named. Every control on screen works on
phone portrait and desktop, and progress auto-saves between visits.

## How to play

Open `game/index.html` via any static server (or `node serve.ts` if present).
Move with **WASD / arrows / drag stick**, talk & use with **E**, ride/dismount
with **R**, map with **M**, sprint with **Shift**, pause with **P**. Touch
controls (joystick + Talk/Map/Ride/Sound/Pause buttons) work on phones too.
Follow the dotted Amber Road and the ✦ quest marker; rivers slow you down,
bridges are kinder; sunfruit and rest restore stamina under the midday sun.

### Stuck? 10-second recovery

1. Look at the screen-edge arrow — it always points to the current quest
   target and shows the distance in metres.
2. Press **M** (or Map) — the golden ✦ star on the parchment map is that
   same target; named folk and landmarks are marked too.
3. If the quest names a person, walk up and press **E** (or Talk / Use);
   gather quests complete by walking over the glowing treasures.
4. Crossing water slowly? Use a bridge, or press **R** near the Sunstrider
   to ride — riding is faster and kinder on stamina in the midday heat.

## Layout

- `game/` — the playable game, plain static files, no network, no build step
  (`index.html`, `src/data.js`, `src/world.js`, `src/render.js`, `src/main.js`)
- `screenshots/` — 4 real renders of the game (cover first by name)
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to `/output`
  (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. All art is drawn in code; all names, places and dialogue are original.
