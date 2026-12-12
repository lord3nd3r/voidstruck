# Voidstruck

**A whole galaxy in one HTML file.** A space exploration game you fly, land on and walk, in 299 kB: no downloads, no installs, no images or sound files. Everything you see and hear is made by code as you play.

A test flight of a new jump drive goes wrong and throws you some 2,500 light years from home. The way back is one jump at a time, and every jump costs years on Earth. Then messages start to arrive.

![Close to a black hole](screenshots/black-hole.jpg)

https://github.com/user-attachments/assets/af506332-e2ef-4373-8d2d-085b77eb8bd4

## Play

**[Play Voidstruck in your browser](https://voidstruck.com/)**

Best in a current **Chrome** or **Edge** on a desktop computer, full screen (F11), with the sound on. It needs WebGPU, a mouse and a keyboard. Your journey is saved in the browser.

There are two versions, side by side at [voidstruck.com](https://voidstruck.com/):

| | | |
|---|---|---|
| **[The original](https://voidstruck.com/original/)** | v1.0 · 299 kB | The game as it launched: one HTML file, under 300 kB. It is frozen, and only changes to fix a bug or a line of text. |
| **[The new version](https://voidstruck.com/play/)** | v1.8 · single file | The same journey, still growing: improved look and updated story, no size limit. It picks up the journey you began in the original. |

Each keeps its own saved journey, so playing one never changes the other.

You can also download [`original/index.html`](original/index.html) and open it: the whole original game is in that one file, and it works offline.

## Screenshots

| | |
|---|---|
| ![Beside Saturn and its rings](screenshots/saturn.jpg) | ![A pulsar and its beams](screenshots/pulsar.jpg) |
| ![Refuelling at a white giant](screenshots/white-giant.jpg) | ![A living world from orbit](screenshots/from-orbit.jpg) |
| ![Sunrise over a living world](screenshots/living-world.jpg) | ![Low over the sea at sunset](screenshots/sea-at-sunset.jpg) |
| ![Lantern trees at night](screenshots/lantern-trees.jpg) | ![A city on Earth at dusk](screenshots/city-at-dusk.jpg) |

Every picture is the game as it runs: nothing is drawn by hand.

## What is in it

- **A procedural galaxy.** Every star, planet, moon and name is worked out from a seed as you arrive. Yellow suns, red dwarfs, pulsars, white dwarfs and black holes, each with its own look and its own music.
- **Space flight.** Steer with the mouse, refuel in the glow of a star without burning up, cruise between worlds, and jump from system to system on a galaxy map.
- **Planets you can land on.** Fly down through the clouds of rocky, desert, ocean, ice, lava, toxic, crystal and living worlds, set the ship down, step out and walk. Plants, animals, weather, day and night.
- **Something to do there.** Scan worlds, mine deposits, build bases that earn while you travel (more on richer worlds), and trade at stations for a longer jump, a bigger tank, a tougher hull and more hold. Some systems hold raiders: fight, or run.
- **A story with three endings.** Messages from home catch up with you on the way, and three tasks (time shards kept by pulsars, black holes to measure, bases to leave behind) decide what you find when you land on Earth.
- **Sol as it is.** The planets in their real colours, and Earth with her continents and city lights.
- **A written soundtrack.** Ten pieces and every sound effect are synthesised in the browser.
- **Four ships** to choose from (a fifth once you reach Earth), each with its own strengths, and a hardcore mode with one life.

## Ship classes (this fork)

In the new version (`play/`) the ships are no longer only a look. Each class changes four baseline stats, and the station upgrades stack on top of them:

| Ship | Role | Thrust | Hold | Heat taken | Jump range | Base hold / range |
|---|---|---|---|---|---|---|
| **Kestrel** | Balanced | ±0% | ±0% | ±0% | ±0% | 8 units / 32 ly |
| **Mule** | Hauler | −15% | +50% | −10% | −5% | 12 units / 30.4 ly |
| **Lantern** | Sun-diver | −5% | −12.5% | −25% | ±0% | 7 units / 32 ly |
| **Moth** | Racer | +20% | −25% | +15% | +5% | 6 units / 33.6 ly |
| **Dawn** | Pathfinder (unlocked by reaching Earth) | +10% | ±0% | −15% | +15% | 8 units / 36.8 ly |

- **Thrust** scales acceleration, strafing and top speed.
- **Hold** scales cargo space, rounded to whole units.
- **Heat taken** scales how fast a star's corona heats the hull while refuelling.
- **Jump range** scales the longest jump. Since a jump's fuel cost is its distance divided by four times the range, a longer range also makes each jump cheaper.

The ship picker in **Ship hangar**, **New journey** and the pause menu shows each class's role under its name, a tooltip with its numbers, and a line describing the selected ship. The journey screen (`Q`) shows your ship class, and its jump range and hold figures include the class bonus. You can switch ships from the menu at any time, and the stats follow the ship you fly. Saves are unchanged: the class is part of your settings, as before. Cargo already in the hold is never lost when you switch to a smaller hold; you just can't load more until there is room.

## Wormhole slingshots (this fork)

Fly into the corona of a black hole or a pulsar and its pull can throw you across space. The throw comes when the ship's heat reaches **50%**. In the new version you can see it coming, and it pays:

- **Warp warning.** Inside the pull, a **WARP FIELD** gauge appears on the HUD, showing how close you are to the slingshot (heat ÷ 50%), and the screen edges glow violet as it fills. At **70% charge** (35% heat) it turns pink and pulses, a triple chime plays, and the warning reads **WARP IMMINENT · pull away now or ride it**. The earlier CAUTION and WARNING lines still show before that.
- **Logged on the galaxy map.** Every slingshot is drawn as a dashed violet arc with an arrowhead, from the star that threw you to the star where you came out, with a ring at the origin. The newest arc is the brightest. The map key has a **wormhole slingshot** entry, the map title shows how many you have logged, and the star info reads "reached by slingshot" or "slingshot origin". The journey screen (`Q`) lists your slingshots and the longest one. The log is saved with your journey (the last 40).
- **Bonus anomaly data.** Each slingshot adds scans to sell: 1 common reading, plus 1 for every 30 ly thrown, up to 4 in all. The first slingshot out of any given star also gives **1 rare reading**. The "Thrown clear" message shows the distance and what you earned. Sell the data at any station, like other scans.

The map keeps the last 40 slingshots. A separate list remembers which origins already gave rare data. Older saves start with the origins still present in their map log. Earlier entries that have already rolled off cannot be recovered.

## Biome-tied bases and deeper cities (this fork)

**Bases pay by what they mine.** A mining base no longer earns a flat 40 cr a jump. It earns by the goods its world produces, the same goods table the stations trade:

| World | Goods | Per jump |
|---|---|---|
| Ocean, ice | Water | 28 cr |
| Living | Food | 34 cr |
| Rocky, lava, any moon | Ore | 40 cr |
| Toxic, desert | Chemicals | 58 cr |
| Crystal | Crystal | 92 cr |

The rate is ⌊20 + 0.4 × the goods price⌉, so Ore stays at the old 40 cr. Gas (48 cr) has no landable world. You can still have five bases, but where you build them now matters. The landing hint shows a world's rate before you build ("Press [B] to build a base here: Crystal, 92 cr a jump"). The build message names the goods and the rate, and the HUD, the journey screen (`Q`, with a per-base breakdown) and the arrival message all show the real total. Bases in older saves are read from their world when the save loads, so they pay their biome rate from then on.

**Earth's cities have districts.** Each city block now belongs to one of five districts, with its own silhouettes, heights and window patterns:

- **Core** (the centre): taller set-back spires, slab towers and twin towers.
- **Residential**: lower octagonal and stepped blocks.
- **Commercial**: twin towers on podiums, with wide ribbon windows.
- **Old town**: the original v1.8 mix.
- **Spire quarter**: needle spires with tight vertical window strips.

Two new tower shapes, the set-back spire and the twin tower, are built for all three distance levels (near, `blockfar` and `blockfarthest`), so a building keeps its shape from the horizon to the street. The number of buildings is the same, and the shaders are unchanged.

## Sound and accessibility (this fork)

**Now playing.** When one of the 10 written pieces starts, a small "♪ NOW PLAYING" tag fades in below the location display, shows the title for about 9 seconds, then fades out. When the game goes back to the procedural star music it says "Star song · procedural" for 5 seconds. It stays visible while the game is paused, and it shows nothing during the silent rest between plays, when music is muted, or when the music volume is 0. It does not show over the maps.

**Smooth crossfades.** Moving between the procedural star music and a written piece (or from one piece to another) is now a 3-second linear crossfade. Before, the old piece was cut off in about 0.3 s and the new one took about 5 s to come in. Every fade first holds the current gain, then ramps, so there are no clicks. Bad values are clamped, so a gain can never become NaN.

**Mute hotkeys.**

| Key | Does |
|---|---|
| `U` | Mute or unmute the music |
| `O` | Mute or unmute the sound effects |

`M` and `N` were already taken by the galaxy and system maps, and `Shift` is boost, so the mutes use `U` and `O`. No other control uses those two keys. Each press shows a short message ("Music muted · press U to unmute"). The keys work during flight, on foot, on the title screen and in the menus. Muting keeps your volume level, and moving a volume slider unmutes that channel. Both mutes are also checkboxes in the menu, and they stay in step with the keys.

**Text size and high contrast.** Open **Settings** on the main menu or pause during flight to adjust these options.

- **TEXT**: 85%, 100%, 115%, 130% or 150%. This scales the HUD (bars, target panel, messages, maps hint, now-playing tag) and the title and pause menus. Menu content wraps and scrolls to preserve the selected size in small windows.
- **VIEW · High contrast**: brighter text and borders, darker panels behind the HUD and menus, and stronger text shadows.

Changes apply as soon as you click. They are saved in your settings (`voidstruck.play.settings.v1`) as `muteMusic`, `muteSfx`, `uiScale` and `contrast`. Older settings load with the defaults (not muted, 100%, normal contrast). Bad values, for example a text size outside 85% to 150%, fall back to the defaults. Settings in imported backups go through the same check.

## Galaxy seeds and modding (this fork)

### Custom galaxy seeds

Every galaxy is built from one 32-bit number. The star field, the names, the systems, the stations, the raiders and the shard sites all come from it, through the game's integer hash `bt()` and its mulberry32-style generator `gt()`. Before this change every journey used seed `1`. Now you choose it.

- **New journey → GALAXY** lets you type a seed before pressing **Launch**.
  - **Whole numbers** from `0` to `4294967295` are used as they are. `1` is the classic galaxy.
  - **Any other text** ("my friends' run", "voidstruck") is hashed into a 32-bit seed with FNV-1a, so the same text always gives the same galaxy.
  - **Blank** gives a new random galaxy.
  - **Random** fills in a random seed, and **Copy** copies the seed in the box. With an empty box, it copies your current seed or generates one if you have no saved journey.
  - The note under the box shows which galaxy the next journey will use, and which one you're in now.
- **Journey screen (`Q`)** shows **Galaxy seed: N**. The **pause menu** has a **GALAXY** row with a **Copy seed** button.
- To share a run, send the number. Anyone who starts a new journey with it gets the same galaxy. You always start at Sol, which is the same in every galaxy.
- **Saves and backups:** the seed has always been part of the save (`seed`), so nothing changed. Older saves and backups load as they are, on seed `1`. Restarting from the menu sends you back to the title screen, where you pick the seed again.
- Typing in the seed box doesn't trigger game keys (`M`, `Q`, `U`, `O`, …).

### Modding hooks: `window.VOIDSTRUCK`

The game exposes a frozen API object, `window.VOIDSTRUCK`. With no mods loaded, nothing changes: no listeners run and no functions are replaced. Load a mod from the browser console, a bookmarklet, or a `<script>` placed after the game's script. You can also queue mods before the game loads:

```html
<script>
  window.VOIDSTRUCK_MODS = [api => console.log("galaxy", api.seed.current())];
</script>
```

Each queued function runs once the game is ready. `VOIDSTRUCK_MODS.push(fn)` keeps working after that.

**What it gives you**

| Member | What it does |
|---|---|
| `version` | `"1.8-fork.tier3"` |
| `modules` | The 12 source modules, frozen, under friendly names (table below) |
| `hooks` | The list of functions you can override |
| `seed` | `parse(text\|number)`, `hash(text)`, `random()`, `classic` (`1`), `current()` |
| `state()` | The live game object (`null` before the game starts). Treat it as read-only. |
| `snapshot()` | A deep copy of the game in save format, safe to inspect or change |
| `settings()` | A copy of the player's settings |
| `screen()` | The current screen: `"title"`, `"flight"`, `"pause"`, `"map"`, … |
| `on(name, fn)`, `off(name[, fn])`, `once(name, fn)` | Subscribe to events. `on` returns an unsubscribe function. |
| `override(hook, original => replacement)` | Wrap a generator or rule. Returns an undo function. |
| `vanilla(hook)`, `restoreAll()` | Get the untouched original, or remove every override |
| `ready(fn)` | Run `fn(api)` once the game has started |

**Modules**

| Module | Functions |
|---|---|
| `gen/rng` | `hash(a, b, c, d)` (`bt`), `rng(seed)` (`gt`, returns a 0–1 generator) |
| `gen/names` | `word(seed)`, `starName(seed, starId)`, `planetName(starName, index)`, `stationName(seed, index)` |
| `gen/galaxy` | `density(x, y)`, `region(seed, x, y)`, `cell(seed, cx, cy)`, `hasStation(seed, star)`, `starsNear(seed, x, y, radius)`, `star(seed, id)`, `sol()`, `startStar(seed, angle)` |
| `gen/system` | `system(seed, star)`, `solSystem(star)`, `orbit(body, tick)` |
| `rules/constants` | `GALAXY_SEED` / `CLASSIC_SEED` (1), `DT` (1/60 s), `SEED_MAX` |
| `rules/combat` | `raiderCount(seed, star)`, `raiderType(seed, star, i)` |
| `rules/state` | `newGame(seed, angle, opening)`, `serialize(game)`, `deserialize(json)` (returns `null` when the save is invalid) |
| `rules/story` | `progress(game)`: shards, black holes and bases done |
| `rules/trade` | `sellPrice(game, goods)`, `jobs(game)` |
| `rules/things` | `noise(seed, x, y)` |
| `rules/foot` | `groundHeight(game, x, z)` |
| `rules/descent` | `terrainHeight(game, x, z)` |

**Hooks you can override:** `gen/names.word`, `gen/names.starName`, `gen/names.planetName`, `gen/names.stationName`, `gen/galaxy.density`, `gen/galaxy.region`, `gen/galaxy.cell`, `gen/galaxy.hasStation`, `gen/system.system`, `rules/combat.raiderCount`, `rules/combat.raiderType`, `rules/state.newGame`, `rules/trade.sellPrice`, `rules/trade.jobs`.

An override replaces the function inside the game, so every internal caller uses it, including the renderer, the maps and save checking. Overrides stack in the order you add them, and each one gets the version below it as `original`.

Overrides are guarded:
- If your replacement throws, that call uses the version below it, and the console shows one warning.
- A factory that throws, or doesn't return a function, is skipped.
- `undo()` or `restoreAll()` puts things back.

Galaxy generators must stay deterministic: same inputs, same output. Save checking regenerates stars and systems, so a save made under a mod that changes generation may not load without that mod.

**Events:**
- Every game event: `arrive`, `jumpCharge`, `jumpGo`, `wormNear`, `wormhole`, `dock`, `scanDone`, `rareFind`, `raiderDown`, `descend`, `landed`, `stepOut`, `base`, `basePay`, `shard`, `holeScanned`, `stranded`, `journeyEnd`, `ascend`, …
  - These call `listener(game)`.
- The fork's own events:
  - `screen` → `listener(screenName)`
  - `newGame` → `listener(game)`
  - `ready` → `listener(api)`
- `"*"` receives everything as `listener(eventName, payload)`.
- A listener that throws is logged once and can't break the game loop.

```js
const V = window.VOIDSTRUCK;
V.on("arrive", g => console.log("Arrived at", g.systemRef.name, "in galaxy", g.seed));
// Rename every star (both maps and the HUD use this)
const undo = V.override("gen/names.starName", orig => (seed, id) => "✦ " + orig(seed, id));
// Twice as many raiders, capped at 4
V.override("rules/combat.raiderCount", orig => (seed, star) => Math.min(4, orig(seed, star) * 2));
// Look at a galaxy without starting it
const near = V.modules["gen/galaxy"].starsNear(V.seed.parse("my friends' run"), 0, 0, 60);
undo(); // or V.restoreAll()
```

## Source layout and building (this fork)

`play/index.html` is still one self-contained static file: no dependencies, no network fetches, no ES module imports, so it works from any static web server or straight off disk. Since Tier 4 it is **built** from named source modules under `src/`, laid out to match the `next/src/gen/*` and `next/src/rules/*` modules that were already bundled inside it.

### Module map

| Module (`next/src/…`) | Files | What lives there |
|---|---|---|
| `render/space` | `src/render/space/` `shaders-bodies.js` `shaders-sky.js` `shaders-shapes.js` `ships.js` `planets.js` `renderer.js` `camera.js` | Suns, planets, rings, nebula and starfield shaders, planet texture bakes, ship designs and ship bake, raiders/particles/shapes, the space camera and the per-frame space renderer (`ih`) |
| `render/surface` | `src/render/surface/` `districts.js` `habitat.js` `shaders.js` `meshes.js` `renderer.js` `governor.js` | Descent raymarch shaders, procedural surface/city meshes, the five city districts, the 3D surface renderer (`Kd`), and the adaptive descent quality governor |
| `render/post` | `src/render/post/` `shaders-bloom.js` `shaders-warp.js` | Bright pass, separable bloom blur, HDR composite, and the jump-warp lanes pass |
| `render/gpu` | `src/render/gpu/` `device.js` `prelude.js` | WebGPU bootstrap, the async pipeline helper `vsPipe`, and the shared WGSL prelude (`Globals` struct, fullscreen vertex shader) |
| `audio/*` | `src/audio/` `sfx.js` `music.js` `synth.js` `soundtrack.js` `controller.js` | Sound effects, procedural star music, synth voices and song renderer, the 10 written pieces, and the audio engine (bus, reverb, crossfades, now playing, mutes) |
| `ui/*` | `src/ui/` `graphics.js` `exploration.js` `hud.js` `title/` `pause.js` `station.js` `journey/` `galaxy-map.js` `system-map.js` `settings/` `home.js` `input.js` | HUD, title screen and ship picker, pause menu, station, logbook and journey, both maps, the settings/backup/seed/accessibility rows, the ending screen, and input |
| `gen/*`, `rules/*` | `src/gen/`, `src/rules/` | The original bundled generators and rules, plus this fork's `rules/ships`, `rules/wormholes`, `rules/bases` |
| `sim/*` | `src/sim/` | Flight physics, docking, jump drive, scanning and the per-tick step |
| `core/*`, `main`, `mods` | `src/core/`, `src/main.js`, `src/mods.js` | Module registry, aliases, fixed-step loop, save codec and store, boot/main loop, and the `window.VOIDSTRUCK` modding API |

Page markup and CSS live in `src/index.template.html` and `src/styles/main.css`. The order of every part is listed in `src/modules.json`.

**How the modules connect:** the parts are joined into one script scope, the same way esbuild already joined `gen/*` and `rules/*`. That means the GPU device, render targets, uniforms and app state are shared exactly as before. No runtime boundary was added, so WebGPU bindings and the timing of every pass are unchanged. The code is still the original minified code with its short names, now split by subsystem. Each file starts with a header comment saying what it holds. The build strips that comment.

### Rebuilding and verifying

```sh
node scripts/build.mjs           # rebuild play/index.html from src/ (deterministic)
node scripts/build.mjs --check   # fail if play/index.html is out of date
node scripts/verify.mjs          # bundle integrity and shader lock
node scripts/regression.mjs      # saves, routes, progression, endings and rendering data
node scripts/profile.mjs         # headless Chrome/WebGPU frame times, memory, startup and preset switches (muted)
```

These scripts need only Node 18 or later. `verify.mjs` checks that:
- the build is deterministic and matches the committed `play/index.html`
- there is exactly one `<style>`, one `<script>` and one `#err`, and the file ends in `</html>`
- there are no external scripts or imports, and the inline script parses with `vm.Script`
- every `src/**/*.js` file is listed exactly once
- the required modules are registered
- no WGSL source has changed, using sha256 of every shader-carrying part in `scripts/shader-lock.json`

If you change a shader on purpose, run `node scripts/verify.mjs --update-shader-lock`.

At runtime, the module map can be read through `window.VOIDSTRUCK.layout`. It is a frozen list of `{ id, files, bytes }`, one entry per module, for tools and mods.

### Renderer and test notes

The space renderer packs twelve aligned four-float blocks in `render/gpu/prelude.js`. The last five come from `vsPackView` in `render/space/renderer.js`. The sky and distant bodies share the lens mapping. The ship and HUD stay in the foreground. Planet bake alpha supplies elevation for both terrain readback and surface rendering. Habitat meshes reuse the instance buffers and terrain sampler.

The build compacts comments and whitespace in static WGSL templates marked `/*wgsl*/`. The lock covers the source files. The regression script runs the assembled game inside a local Node VM, before browser startup. Use a WebGPU browser for shader compilation and visual testing.

## How it was made

This is about the original. Voidstruck is one HTML file of 299 kB (about 114 kB compressed). It uses no game engine, no libraries and no asset files: there are no images, models or sound files to load, because there aren't any. Everything is computed while you play.

**No libraries at runtime.** The game talks to the browser directly: WebGPU for the picture, the Web Audio API for sound, plain HTML and CSS for menus and maps. The only tool in the project is esbuild, which bundles about 9,400 lines of JavaScript and WGSL shader code into the single file.

**The galaxy is a function, not data.** Every star is worked out from a seed and its coordinates, with an integer hash and a small random number generator (mulberry32). The disc is 14,400 light years in radius, cut into sectors of 4 light years, and nothing is stored: the same seed always gives the same stars, planets, moons and names.

**Space is drawn by shaders.** Stars, planets, rings, nebulae, the black hole and the jump tunnel are fragment shaders, not textures. Each planet's surface is baked once into a small map with a colour table when you arrive. A glow pass picks out the bright parts at quarter resolution, blurs them and adds them back.

**Planets are that same map, walked on.** Flying down, one full-screen pass marches each ray of sight over the planet's baked surface, so the ground you land on is the planet you saw from orbit. Close to the surface the ground becomes a real mesh of seven nested grids, each twice as coarse as the last, with shadows.

**Plants and animals are recipes.** A tree, a fern, a fungus or a spire is a family: a recipe with a handful of dials. Each planet rolls its own species from its seed, so no two worlds grow the same things, and the same world always grows the same ones. The cities of Earth are made the same way.

**All sound is synthesised.** There are two kinds of music. In space it is composed as it plays: each star system draws a key, a mode, a chord sequence and a short tune from its seed, and each kind of star has its own arrangement, so nothing loops. The ten written pieces are stored as text, melodies on a sixteenth-note grid (`E5:4` is E5 for four sixteenths) over chord symbols, and played by instruments built from oscillators: FM synthesis (one oscillator bending the pitch of another) for bells and electric pianos, detuned saw waves through filters for plucks and pads, and filtered noise for engines, fire and explosions. Even the reverb is synthetic: the room is a burst of generated noise that dies away.

**The rules are separate from the picture.** Flight, heat, fuel, jumps, trade, combat and the story are plain functions with no drawing in them, stepped at a fixed rate. That makes them testable outside the browser: 192 automated tests run through them, including whole journeys home.

**Staying small.** There was a budget of 300 kB from the start. The build strips the shaders of comments and spaces, shortens numbers (`1.0` becomes `1.`), and gives short names to long browser functions that are called hundreds of times. The title screen shows the file's real size.

**Who did what.** I didn't write the code. Claude wrote all of it in Claude Code, over about four days and 170 commits. My part was the idea, the story and the taste: I picked every look from mockups, sent the space stations back four times, and chose the music by ear from sketches, because the AI can't hear what it writes.

## Where the 299 kB go

Roughly, in the file as it ships:

| | |
|---|---|
| Drawing space: stars, planets, rings, the ship, the jump tunnel | 75 kB |
| Menus, maps, the flight display and every line of text | 60 kB |
| Planet surfaces: terrain, plants, animals, the cities of Earth | 50 kB |
| Music and sound: ten written pieces, the star music, every effect | 45 kB |
| The rules of the game and its story | 40 kB |
| Holding it together: input, saving, the main loop | 17 kB |
| Making the galaxy: stars, systems, planets and their names | 9 kB |

Sent compressed, as web servers do, the whole game is about 114 kB.

## Local play build

Open [play/index.html](play/index.html) in a WebGPU browser. The [screenshots](screenshots/) folder contains numbered captures of the local build. The size breakdown above describes the frozen original.

| Action | Control |
|---|---|
| Hide or restore flight instruments | `H` |
| Freeze the scene and adjust zoom or exposure | `P` opens photo mode. Save PNG captures only the scene. Press `P` or `Esc` to return. |
| Inspect a system | Press `M`, then click a star. Filter stations, hazards, objectives or visited systems. |
| Preview a route home | Choose **Plot Sol**. The preview estimates fuel, stops, hazards and Earth years. Only the first jump is targeted. |
| Review the trip | `Q` shows both clocks, the last 256 arrivals, scans by planet type, messages and upgrades. |

The planner searches up to 128 jumps, favors scoopable stars and assumes refuelling at indicated stops. It can miss routes through sparse regions. Travel time counts regular jumps. The ship clock estimates four minutes per regular jump plus elapsed simulation time. Old saves have no timestamps for earlier messages.

Settings and Pause include Auto, Low (62%), Medium (80%), High (100%) and Ultra (native), edge smoothing and reduced motion. The first three fixed presets scale the capped render size. Ultra uses the display pixel size up to the device limit. Auto adjusts detail during play. The operating system's reduced motion preference also applies.

## Controls

Open **Settings** or pause the game to see every key. The short version: mouse to steer, `W` `S` to thrust and brake, `Shift` to boost, `C` cruise drive, `F` scan and dock, `M` galaxy map, `N` system map, `J` jump, `Q` your journey, `Esc` menu, `U` mute music, `O` mute sound effects. Text size and high contrast are in the menu. The galaxy seed is under **New journey**, and modders can use `window.VOIDSTRUCK` (see "Galaxy seeds and modding").

## Licence

Voidstruck is **free to play** and **source available**: you may play it here in the browser, download `original/index.html` to play offline, and read how it is made. It is not open source: you may not copy it to other sites, change it, republish it or sell it.

The terms are the [PolyForm Strict License 1.0.0](LICENSE). © 2026 Vitamax. The Voidstruck name and logo are not licensed. To ask for anything else, write to the address below.

## Contact

Made with passion by Vitamax, powered by Claude.

voidstruck.game@gmail.com

If you enjoy it, you can [help fund multiplayer](https://ko-fi.com/vitamax).
