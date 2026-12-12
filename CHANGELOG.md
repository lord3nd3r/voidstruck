# Changelog

Changes made in this fork ([lord3nd3r/voidstruck](https://github.com/lord3nd3r/voidstruck)) on top of upstream Voidstruck 1.8 (`vitaminclaude/voidstruck` @ `9a1803b`). All changes ship in the single-file game at `play/index.html`, which since Tier 4 is built from the modules under `src/` by `node scripts/build.mjs`.

## Unreleased

### Engineering: final milestone checks and shader-lock review

**Why:** The last engineering item requires a rebuild, both checks and a Chrome/WebGPU smoke test for the milestone, with intentional shader changes reviewed before the lock is updated.

**Verification:**
- `node scripts/build.mjs` and `node scripts/build.mjs --check`: `play/index.html` is up to date (507,196 chars, 44 modules).
- `node scripts/verify.mjs`: all checks passed. `node scripts/regression.mjs`: all 10 tests passed.
- Muted headless Chrome with WebGPU on the integrated Radeon: all 24 shader modules compile with no warnings or errors, no validation errors, and the title screen renders. Chrome closed right after.

**Shader-lock review (`5de6261..HEAD`).** Every lock update matches the shader-carrying files changed in that commit, and every shader change was intentional:
- **Baseline:** all 7 locked parts were refreshed for the earlier uncommitted visual work (new climate and optics uniforms, skies, warp, bloom, surface and renderer lighting).
- **Sunset and highlight lighting:** `surface/shaders.js` (sea glint) and `post/shaders-bloom.js` (highlight roll-off toward white and the jump flash).
- **Dithering and edge smoothing:** `post/shaders-bloom.js` (triangular interleaved-gradient dither, F`AA-style edge smoothing).
- **Oceans:** `surface/shaders.js` (depth, surf, reflections, sea ice) and `space/shaders-bodies.js` (orbit water tint).
- **Terrain:** `space/shaders-bodies.js` (landforms in the surface bake) and `surface/shaders.js` (strata).
- **Cities:** `surface/renderer.js`, but JavaScript only: buildings use the graded pad height. No WGSL changed. The part is locked because it carries shader source.
- **Star surface:** `space/shaders-bodies.js` (fewer star-surface noise octaves).

`shaders-shapes.js` never changed. All changes ship in `play/index.html`; nothing was deployed.

### GPU profiling on an integrated Radeon, and a lighter star surface

**Why:** The checklist asked for measured frame times, memory, startup and quality switches in orbit, on approach, at ground level and in cities. A playtest also reported lag while refuelling beside a star.

**New tool:** `node scripts/profile.mjs` (zero dependencies) drives the built `play/index.html` in muted headless Chrome with WebGPU on Vulkan, with vsync and the frame cap turned off so it shows real cost. It records:
- startup and pipeline creation;
- per-scene frame times (avg, p50, p95, max), JS heap, and live GPU buffer and texture bytes;
- preset switches;
- non-black pixel checks from DevTools screenshots;
- every WebGPU compile message, validation error and device loss.

Options: `--only=sun` for a quick refuelling check, `--cold-driver-cache`, `--cpu-profile` and `--out=dir` for screenshots. The scenes are reached through the game's own rules: Continue, real atmospheric entry at Earth, then moving the descent to ground level and to an Earth city.

**Measured on SER** (AMD integrated Radeon, Vega/GCN-5, Mesa RADV, Chrome headless at 1366x768, High preset, smooth edges on). There is no discrete GPU on this machine, so discrete numbers are not available here.

| Scene | avg ms | p50 | p95 | Screen check (mean / lit share) |
|---|---|---|---|---|
| Title | 2.6 | 2.1 | 3.5 | 42 / 0.36 |
| Orbit (Sol, flight) | 2.4 | 2.1 | 4.1 | 14 (space) / 0.36 |
| Star refuelling, 1.35 star radii | 2.1 | 2.1 | 3.4 | 117 / 1.00 |
| Star refuelling, Low preset | 0.9 | 0.8 | 2.2 | 114 / 1.00 |
| Approach (entry, ~680 m) | 24.9 | 24.3 | 28.1 | 101 / 0.89 |
| Ground (~180 m) | 20.5 | 20.0 | 24.2 | 45 / 0.89 |
| Earth city (~210 m) | 20.6 | 20.3 | 26.1 | 121 / 0.89 |

- **Startup:** first rendered title frame at 202 to 246 ms with a warm driver cache and 428 ms with the Mesa shader cache disabled. All 24 shader modules and 24 pipelines are created in 0.2 to 1.3 s warm and 2.3 s cold.
- **Memory:** JS heap 5 to 6 MB in space and 39 to 55 MB on a surface. Live GPU buffers and textures are about 59 MB in space and about 100 MB on a surface (38 MB of it surface buffers).
- **Quality switches in the city:** Low, Medium, High, Ultra and back to High each settle within 10 frames in 0.24 to 0.29 s, with a worst single frame of 27 to 46 ms. GPU memory goes 92, 96, 100 and 100 MB and stays at 100 MB when switching back, so nothing leaks. There were no validation errors and no device loss.
- **Black screenshot:** not a render bug. Every scene captured through DevTools has real pixels (approach mean 101, 89% lit). The black frame seen earlier was Chrome's own screenshot path, which does not read the WebGPU canvas.
- **Approach is the heaviest view:** about 25 to 30 ms at altitude against about 20 ms at ground level. The cost barely changes between Low (62% scale) and Ultra, so it is not fill rate. The time is spent waiting on the GPU in `getCurrentTexture`, which points to geometry or pass cost rather than pixel shading; this needs a follow-up. One cold run also showed a single 3.7 s stall at the moment of entry that did not recur, even with the driver cache disabled.

**Star surface:** the star body shader evaluated 18 octaves of value noise per pixel (granulation, flow, filaments and spots), and close-up refuelling fills much of the screen with it. Flow now uses 2 octaves per axis instead of 3, and spots 2 instead of 3. Granulation and filaments scale with the quality tier and drop octaves that would be smaller than a pixel, using the screen-space footprint. That gives 15 octaves at High and Ultra and 11 at Low, with less shimmer when the star is small on screen. At 1366x768 on SER, refuelling already ran at 2.1 ms before and after (unchanged within noise), so the lag in the playtest is not explained by star fill rate at this resolution. The saving matters at higher internal resolutions. Shader lock refreshed for `shaders-bodies.js`. All 24 shader modules compile with no warnings or errors.

### Cities: graded foundations, ring highway, bridges and harbours

**Why:** On sloped ground, city blocks sat at the height of their centre point, so downhill corners floated and uphill doors sank into the hill. The city also had no road links between its districts beyond the street grid, and the coast had only the two east and west port causeways.

**What changed**
- **Graded sites and foundations:** a new `vsBlockSite()` samples each block's centre and four corners. Buildings and plinths now stand on the highest of them, so no door is buried, and the 8 m plinth carries the downhill side. Blocks with more than 6 m of fall also get a new `retain` mesh: a stepped stone retaining wall in three tiers reaching 34 m down. The surface renderer places every building tier (near, far and farthest) on the same graded pad.
- **Ring highway and bridges:** new `vsRingRoad()` builds an elevated highway around the city about 195 m out, passing through all four outer districts, plus ramps linking it to the street grid on all four sides. Deck heights are smoothed and held 3 to 28 m above the ground, so its 30 m piers always reach the ground; over water and valleys it becomes a bridge. It reuses the lit viaduct segments.
- **Harbours and coast:** every city block that meets water gets a `seawall` quay with promenade lamps and bollard lights. Some shoreline blocks get a four-segment pier with a blinking harbour beacon at the end (only where the water stays open along its length), and others get a dockside `crane` with warning beacons. Ruined Earth outcomes use weathered materials.
- **Fix:** the existing east and west port causeways no longer dip below rising ground.
- **New regression:** `PASS city pads, foundations, ring highway, bridges and coastal infrastructure grounded`. On a synthetic sloping coastline it checks that:
  - every placement is finite;
  - every pad is at or above all five sampled points;
  - any fall over 8 m has a retaining wall, and no pad's fall reaches 34 m;
  - every viaduct, highway, ramp, pier or causeway deck sits on or above the ground, with piers no longer than 30 m;
  - seawalls sit only on real shorelines;
  - Earth meshes are finite for both the living and ruined outcomes.
- No WGSL changed. The shader lock was refreshed only because `surface/renderer.js` (a shader-carrying part) changed in JavaScript. All 24 shader modules compile in Chrome/WebGPU with no warnings or validation errors.

### Terrain: richer landforms on one shared heightfield

**Why:** Outside Earth, most worlds only had warped fBm with mesas, rocky craters and a few canyon or cone accents, so mountains, valleys and volcanic worlds all looked much the same. The CPU height sampler used for collisions and placement was also a closure inside the renderer, so nothing tested that it matched the GPU ground.

**Single source of truth:** every planet's elevation comes from the GPU surface bake (`surfaceBake` in `shaders-bodies.js`, alpha = elevation, blue = detail). The orbit view colours from the same bake, the surface mesh and shader read it through `ground()`, and the CPU reads the same texture back. All new landforms are added in the bake, so orbit, terrain mesh, collisions, landing and placement change together.

**What changed**
- **Landforms in the bake** (all non-gas, non-Earth worlds):
  - Ridged multifractal mountains on high ground.
  - Carved valleys: V-shaped rivers, and U-shaped glacial troughs on ice worlds.
  - Erosion gullies on mountain flanks.
  - Rifts and canyons, except on ice worlds.
  - Wind-sculpted asymmetric dunes in desert lowlands.
  - Sparse old impact craters with raised rims on desert, lava, crystal and ice worlds; rocky worlds keep their dense craters.
  - Volcanic calderas (a cone with a collapsed summit pit) on lava and crystal worlds.
  - Small rocky outcrops.
  - The orbit colour height follows the same changes, so continents, mountains and coasts seen from orbit match the ground.
- **Strata:** cliffs and steep slopes now show sedimentary banding, softened under frost.
- **Arches:** new `vsArchSite()` in `habitat.js` samples five footprint points, stands each arch on its lowest foot so no leg floats, and skips ground rougher than 3 m so the span is never buried.
- **One CPU sampler:** the readback height function moved out of the renderer into a pure top-level `vsTerrainSampler()` in `render/space/renderer.js`. It is a cubic B-spline of the elevation plus land-masked detail, wrapping in U and mirroring in V like the GPU sampler. `readTerrain` uses it, and `xt()` (descent and on-foot collisions, landing), habitat props, city blocks, home pads and shard sites all go through it.
- **New regression:** `PASS terrain heights agree across GPU ground, collisions, placement and landing`. Across six biome profiles and sea levels (rocky, desert, ocean, ice, lava, living) it checks that:
  - the CPU sampler matches an independent JS port of the WGSL `ground()` (bilinear repeat or mirror-repeat taps and the 4-tap bicubic) to within 1 cm;
  - `xt()` equals sampler times height scale and wraps around the planet;
  - far coordinates stay finite;
  - every placed arch, log, spore cluster and plant sits on the ground and above sea level, with no floating or burying.
- Shader lock refreshed for `shaders-bodies.js` and `surface/shaders.js`. All 24 shader modules compile in Chrome/WebGPU with no warnings or validation errors.

### Oceans: depth absorption, shelves, surf, grazing reflections and sea ice

**Why:** Surface water used one flat tint with a light teal shelf overlay, a single foam term, and an ice edge that appeared only along ice-world shelves. Shallows, open ocean and abyss read as much the same colour, and grazing views reflected a plain sky.

**What changed (surface, High and Ultra water)**
- **Depth and shelves:** water colour now comes from per-channel absorption along the view path through the depth below sea level (red fades first, then green), so the seabed shows through clear turquoise shallows, the continental shelf turns teal, and deep water turns abyssal blue-indigo. Low sun angles and grazing views lengthen the path. Moonlit water follows the same absorption.
- **Coast foam:** two frequencies of animated surf bands follow the shoreline depth contours and roll toward the beach, plus a pulsing swash line at the water's edge and around shallow rocks and headlands. Foam is broken up by spray noise, the finer band fades out first, and all surf fades by 420 to 660 m so it can't alias from altitude.
- **Reflections:** Fresnel is capped at 0.86 so grazing water never turns into a pure mirror. At grazing angles the reflection picks up the horizon colour and a warm sunset glow in the sun's direction. This builds on the softened sun glint from the earlier lighting pass.
- **Sea ice:** ice worlds, and the cold polar seas of temperate and jungle worlds, now get pack ice. Two-scale floe noise sets the floes, with more ice near coasts and shelves. Floes have crisp but filtered edges and faint pressure ridges up close, and a fractured brash or slush band sits between pack ice and open water. This replaces the old flat ice-edge tint.
- **Low detail path:** shallow and deep tint by depth, and the reflection mix is capped the same way.
- **From orbit:** shallow seas brighten slightly and deep ocean darkens toward blue (`shaders-bodies.js`).
- Shader lock refreshed for `src/render/surface/shaders.js` and `src/render/space/shaders-bodies.js`. All 24 shader modules compile in Chrome/WebGPU with no warnings or validation errors.

### Lighting: interleaved-gradient dithering and edge-aware smoothing

**Why:** Smooth gradients, such as the sky and road in the local 09-city-street capture, showed faint horizontal banding. The final pass only added one hash-noise tap at plus or minus half a step, which does not decorrelate 8-bit rounding. The optional edge filter also blended with pixels along an edge instead of across it, and it judged edges on raw HDR values, so one very bright source could blur its surroundings.

**What changed**
- **Dithering:** the final composite now adds triangular-PDF noise, built from two interleaved gradient noise taps, right before 8-bit output (plus or minus 1 step, zero mean). The pattern is fixed in screen space with no time input, so it cannot swim or sparkle in motion, and smooth gradients lose their bands.
- **Smooth edges:** replaced the 4-tap cross blend with a single-pass FXAA-style filter. It finds edges on tone-mapped luma, ignores low-contrast areas (flat textures and gradients stay sharp), picks the edge direction from the local gradient and blends half a pixel across the edge, with a stronger blend for isolated bright or dark pixels. It uses only the current frame, so there is no temporal shimmer.
- **Wiring checked:** the `Smooth edges` checkbox (`settings.antialias`, default on) sets `gpu.smooth` in `main.js`, which feeds `G.optics.y`. It is independent of the graphics presets by design.
- Shader lock refreshed for `src/render/post/shaders-bloom.js`. All 24 shader modules compile in Chrome/WebGPU with no validation errors.

### Lighting: fixed-camera highlight, sunset, star and jump-flash pass

**Why:** At sunset the sea showed a hard, fully saturated orange-red smear under the sun (see the local 12-sunset capture). The microfacet sun glint could reach 14x the sun tint, and the hue-preserving highlight curve squeezed that into a flat orange block. The same curve also flattened star cores and other very bright coloured sources.

**What changed**
- **Sea glint (High/Ultra water):** the glint cap drops from 14 to 5, it fades to 40% as the sun reaches the horizon, its tint is 35% desaturated, and the wave roughness widens slightly at low sun. The sun path on the water now breaks up into a soft glitter trail instead of a solid smear.
- **Highlight roll-off (final composite):** after the existing knee, highlights brighter than 1.0 now blend toward white (`spill = 1 - exp(-(peak-1)*0.15)`, up to 85%). Sun disks, glints, star cores and jump flashes keep a warm or cool tint without clipping to a flat colour. Mild highlights keep their hue.
- **Jump flash:** now mixes toward warm white (clamped 0 to 1) instead of adding on top of the tone-mapped image, so it no longer clips harshly.
- Shader lock refreshed for `src/render/surface/shaders.js` and `src/render/post/shaders-bloom.js`. All 24 shader modules compile cleanly in Chrome/WebGPU (Vulkan, integrated Radeon), and the title scene renders.

### Presentation, lighting, exploration and reliability pass (baseline)

**Why:** A large batch of work from the development checklist (TODO.md) was sitting uncommitted. This entry records it as one baseline before the remaining checklist items land as separate commits.

**What changed**
- **Menus and HUD:** cinematic title screen with a live planet, drifting ship and left-aligned wordmark; Continue/New Journey/Ship Hangar/Settings/Credits; dedicated new-journey screen; large ship hangar previews with engine animation and class statistics; flight telemetry moved to the screen corners; cinematic HUD toggle and Photo Mode.
- **Graphics:** new `src/ui/graphics.js` with Auto, Low, Medium, High and Ultra presets, render scale, edge smoothing and reduced motion; reworked HDR highlight curve, bloom, exposure adaptation and vignette.
- **Space and planets:** layered skies, dust lanes and nebulae; ship lighting, navigation lights and exhaust signatures; black-hole lensing, photon ring and disk refinements; staged slingshots; atmosphere scattering, clouds, storms and nightside detail; terrain material blending and saturation tuning.
- **Living worlds and cities:** new `src/render/surface/habitat.js` (arches, nurse logs, spores, city viaducts, ports, relays and shuttles); vegetation clustering, wildlife behaviour and district lighting.
- **Navigation and story:** new `src/ui/exploration.js` with a multi-jump route planner (up to 128 jumps with fuel, refuels and hazards) and a redesigned Journey journal; galaxy map label, filter and inspector improvements; early shard pacing review.
- **Reliability:** backup restore no longer half-applies when the settings write fails; first-time slingshot rewards persist outside the 40-entry map history with a save migration.
- **Tooling:** sources reformatted for readability; new `scripts/regression.mjs` headless suite (saves, route previews, legacy migration, slingshot rewards, backup errors, shard pacing, endings and buffers); `scripts/shader-lock.json` refreshed for the reviewed shader changes; `TODO.md` checklist added.
- Numbered local captures in `screenshots/*.png` stay out of git (`.gitignore`); the published `screenshots/*.jpg` are unchanged.

### Modular source tree and build (Tier 4)

**Why:** The whole game lived in one minified 378 kB closure, so every renderer, audio or UI change meant editing one giant line by hand. That made graphics work, such as real black-hole lensing, risky to start.

**What changed**
- Split the inline script into **60 part files across 44 named modules** under `src/`, matching the bundled `next/src/gen/*` and `next/src/rules/*` modules:
  - `render/space`, `render/surface`, `render/post`
  - `render/gpu`
  - `audio/sfx`, `audio/music`, `audio/synth`, `audio/soundtrack`, `audio/controller`
  - `ui/hud`, `ui/title`, `ui/pause`, `ui/station`, `ui/journey`, `ui/galaxy-map`, `ui/system-map`, `ui/settings`, `ui/home`, `ui/input`
  - `sim/*`, `core/*`, `main`, `mods`, plus the existing `gen/*` and `rules/*`
- Moved CSS to `src/styles/main.css` and the page markup to `src/index.template.html`.
- Added `scripts/build.mjs` (zero dependencies), which joins the parts in the order set by `src/modules.json` into the same single-file `play/index.html`. It also generates a frozen `VS_MODULE_MAP` registry, exposed read-only as `window.VOIDSTRUCK.layout`.
- Added `scripts/verify.mjs` and `scripts/shader-lock.json`. They check that the build is deterministic and up to date, the HTML structure, the inline script parse, that every module is registered, and that no WGSL changed.
- Parts share one script scope, as the esbuild modules did, so no closure variables, GPU device, targets, uniforms or app state crossed a new boundary.

**Unchanged:** Gameplay and visuals are unchanged. Compared with `68ee871`, the inline script is byte-identical except for four additions: the generated module map, the `layout` field on `window.VOIDSTRUCK`, and four `var a=…,b=…` declarations split into separate `var` statements so the post-processing shaders could move into `render/post`. All 60 WGSL literals and all HTML and CSS outside the script are byte-identical. The Tier 1, 2 and 3 regression suites all pass against the rebuilt file.

### Custom galaxy seeds & modding hooks (`window.VOIDSTRUCK`)

**Why:** Every journey ran on galaxy seed `1`, so runs couldn't be shared or varied. Modders also had no supported way into the 12 bundled `gen/*` and `rules/*` modules.

**What changed: seeds**
- New helpers:
  - `vsParseSeed()`: blank gives `null` (random). Integer text from 0 to 4294967295 is used as is. Anything else is hashed by `vsHashSeed()` (FNV-1a 32 over UTF-8, so `"hello world"` gives `0xd58b3fa7`).
  - `vsRandomSeed()`: `crypto.getRandomValues`, falling back to `Math.random`.
  - `vsCopy()`: clipboard copy, with a manual fallback note.
- **Title screen:** `vsSeedInput()` adds a **GALAXY** row with a text box, **Random** and **Copy**. A live note shows the next galaxy and the current one. **New journey** now calls `E(T.vsSeed())`, and `p()` passes the seed to `Tl(seed, …)`. With no seed it still uses `ci` (1) for the title-screen background game.
- **Pause menu:** `vsSeedRow()` adds a **GALAXY** row with the active seed and **Copy seed**. The journey screen (`Q`) adds a **Galaxy seed** line, marked "classic" for seed 1.
- Key presses typed into text fields are now ignored by the game input (`vsTyping()` in the `mh` keydown handler), so typing a seed doesn't open maps or toggle mutes.
- The cached job-destination name (`nu`) is now keyed by seed and destination, so a new galaxy can't show an old name.
- **Saves and backups are unchanged.** `seed` was already saved and checked (`Number.isInteger`), and older saves load on seed 1.

**What changed: modding hooks**
- `vsInstallMods()` runs once, just before boot, and defines a frozen `window.VOIDSTRUCK`. It contains:
  - `modules` with the 12 modules under friendly names
  - `hooks`, `seed`, `state()`, `snapshot()` (a deep copy via `Eh`), `settings()` (a copy), `screen()`
  - `on`, `off` and `once` (with a `"*"` wildcard)
  - `override`, `vanilla`, `restoreAll` and `ready`
- **Overrides:** `VS_HOOKS` lists 14 generator and rule functions with getters and setters. `override()` really rebinds them inside the game's scope, so all internal callers (renderer, maps, save checks) see the change.
  - Overrides stack in order.
  - Every layer runs inside a try/catch that falls back to the layer below and warns once.
  - Bad factories are skipped.
  - Undo and `restoreAll()` rebuild the stack, or put the vanilla function back.
- **Events:** `vsEmit()` runs for every game event after the game's own handlers, and for `screen`, `newGame` and `ready`. A listener that throws is caught. With no listeners it returns at once.
- **Loading mods:** `window.VOIDSTRUCK_MODS` functions queued before load run when the game is ready (`vsModsAttach(u, s)` after the start screen shows). After that, `VOIDSTRUCK_MODS.push(fn)` still works.
- With no mods loaded, no game function is replaced and no listener runs.

**Verification:** `node --check` and a full parse pass, and the HTML structure checks pass. New Node tests run the whole game script in a sandbox with browser stubs. They check:
- seed parsing and hashing, including the FNV reference values, the bounds and trimming
- that the same seed gives identical stars and systems, and different seeds give different galaxies, for seeds 0, 1, 42, 2³²−1, text and random seeds
- new-game save/load round trips that come back byte-identical
- that old saves load and non-integer seeds are still rejected
- that the API and all 12 modules are frozen
- override stacking, fallback when an override throws, bad factories, undo and `restoreAll`
- that a name override reaches the star generator
- event delivery, the wildcard, `once` and isolation of throwing listeners
- the order of the `ready` and `VOIDSTRUCK_MODS` queue, and that `snapshot` and `settings` are copies
- that with no mods everything stays vanilla
- the typing guard

The Task 1 tests still pass.

### Audio controls, crossfades & accessibility

**Why:** Long sessions needed a way to see which piece is playing, smoother music changes, quick mutes, and readable text on any screen.

**What changed**
- **Now-playing readout:** `vsNowPlaying()` is a pure helper. It returns the playing written piece (when its `at()` is still within the piece length), the procedural star song (`cur === G0`), or `null` for silence or rest, muted music, zero volume, or no audio context. The audio manager (`Jh`) exposes it as `nowPlaying(settings)`. `vsNowPlayingUi()` draws a `.vsnp` tag (`aria-live="polite"`) at the top left. It fades in when the track changes (9 s for a piece, 5 s for the star song), stays visible while paused, and scales with `--z`.
- **Crossfades:** `vsRamp(param, ctx, target, seconds)` does `cancelScheduledValues`, then `setValueAtTime(current)`, then `linearRampToValueAtTime`. It replaces non-finite or negative targets and durations, and if the param throws it falls back to setting `.value`. Changes between star music and pieces now use `VS_XFADE = 3` s:
  - `hush(on, 3)` on the procedural music
  - `soundtrack.play(i, 0, 3, 3)` (3 s fade in, 3 s fade out of the old piece)
  - `soundtrack.stop(3)`

  Soundtrack stop and fade-in, and `hush`, used `setTargetAtTime` before; they now use `vsRamp`. Old pieces are disconnected after the ramp has finished.
- **Mute hotkeys:** `KeyU → vsMuteMusic` and `KeyO → vsMuteSfx` are added to the UI key map (`tf`). `M` (map), `N` (system map), `Shift` (boost) and every other bound key are unchanged. These actions run first in the `takeUi` loop on every screen, so they never close a map or menu. Each one flips `muteMusic` or `muteSfx`, saves, shows a 2.2 s toast, and sends a `vssettings` event that updates the menu checkboxes. `vsVol()` gives the volume sent to the buses (0 when muted). Moving a volume slider unmutes that channel. The controls list has a new **SOUND · VIEW** group.
- **Accessibility:** `vsA11yRows()` adds MUTE, TEXT (`VS_UI_SCALES` 85–150%) and VIEW (high contrast) rows to the title screen and the pause menu. `uiScale` multiplies the existing `--z` HUD zoom and caps the zoom of `.sheet.broad` menus, which still shrink to fit. `contrast` toggles `:root.vshc`, which overrides `--ink`, `--dim`, `--line` and `--panel` and strengthens HUD backgrounds and text shadows. The settings callback reapplies both straight away.
- **Settings (`voidstruck.play.settings.v1`):** `muteMusic`, `muteSfx`, `uiScale` and `contrast` are added to the defaults and to `loadSettings()`:
  - The booleans count only if they are strictly `true`.
  - `vsScaleOf` accepts a finite number from 0.85 to 1.5 and rounds it to steps of 0.05. Anything else becomes 1.
  - Older settings JSON loads unchanged with the new defaults. Imported backups are checked the same way.

**Verification:** `node --check` and a full parse pass. The HTML structure checks pass. Node tests cover old and new settings JSON, bounds on `uiScale`, that `U` and `O` clash with no other key, the ramp's event order and NaN guards, the now-playing states, and the mute and volume helpers.

### Biome-tied base payouts & city districts

**What changed: bases**
- Base payouts follow the base world's goods instead of the flat `pn = 40` cr per base per jump. The new tables are `VS_BASE_GOODS` and `VS_BASE_RATE`, and each rate is ⌊20 + 0.4 × the goods price⌉:

  | Goods (worlds) | Water (ocean, ice) | Food (living) | Ore (rocky, lava, moons) | Gas (none landable) | Chemicals (toxic, desert) | Crystal |
  |---|---|---|---|---|---|---|
  | cr per jump | 28 | 34 | 40 | 48 | 58 | 92 |

- A base record is now `[x, z, jumps, goods]`. The goods index comes from the same `ec()` mapping that mining uses, and it is set when the base is built.
- The jump payout (`p1`) uses `vsBasePay(bases, Hs)`, which sums the rates of up to five bases.
- **UI:**
  - The HUD credits line ("+N a jump") and the arrival message show the biome total.
  - The journey screen (`Q`) adds a per-base breakdown, for example "Crystal 92 · Water 28".
  - The build message names the goods and the rate.
  - The landBase and buildBase quest hints show a world's rate before you build.

**What changed: cities**
- Each block cell gets a district from `vsDistrict`: the core (within 2.3 cells of the centre), then four sectors at a seed-rotated angle: residential, commercial, old town and spire quarter.
- `vsDl` wraps the original `Dl`. It keeps the same occupancy and streets, and only changes each district's shape set, height band (core +1, residential −1) and footprint scale. Placement and walking collision both use it, so what you see and what you bump into always match.
- **Two new silhouettes** are added to `hr()` for every distance level (near `block`, `blockfar` and `blockfarthest`):
  - **Set-back spire** (shape 3): three tapering tiers with a needle crown.
  - **Twin tower** (shape 4): a podium, a main tower and a 72% height partner.
- The block meshes per level go from 4 heights × 3 shapes to 4 × 5. The mesh index is `v*5+shape`.
- **Window facades (`Mn = 2`):** spires get narrow vertical window strips (about 2.3 units per bay instead of 3.4). Twin towers get wide ribbon glazing: about 7 units per bay, tall openings and thin mullions. The other shapes keep their facades.

**Performance & shaders**
- The number of building instances is unchanged. Only the cell's mesh choice differs, and each distance level adds up to 8 small draw groups.
- City meshes are built once, when you land on Earth.
- No WGSL was touched. The new silhouettes are plain geometry for the existing `things3d` pipeline.

**Save compatibility**
- The save loader accepts base records with 2, 3 or 4 numbers.
- For older records, or a missing or invalid goods index, `vsBaseGoodOf` works out the goods from the base key (system id/planet/moon) through the galaxy generator. A moon, or a key that cannot be resolved, falls back to Ore (40 cr), the old flat rate, so no save fails to load. Older bases are re-rated from their world: a crystal base goes up to 92 cr, and an ocean base goes down to 28 cr.

**Why**
Every base paid the same 40 cr, so where you built did not matter. Earth's skyline repeated three silhouettes across the whole city. Now richer worlds are worth the trip, and the city reads as districts from orbit down to the street.

### Wormhole visual cues, slingshot log & bonus anomaly data

**What changed**
- **Warp warning before the 50% trigger in `H1()`.**
  - A new rules helper, `vsWormNear`, fires a one-shot `wormNear` event when the ship is inside a black hole's or pulsar's pull and its heat reaches 70% of the trigger (`VS_WARP_WARN` × `xo` = 35% heat). It re-arms when you leave the pull.
  - The event plays a new rising triple chime.
  - A new HUD overlay (`#vswarp`, drawn by `vsWarpCue`) shows a **WARP FIELD** charge bar (heat ÷ 50%), with a violet edge glow that grows with the charge. At 70% it switches to a pulsing pink **WARP IMMINENT** state.
  - The existing per-frame toast gains a third level: CAUTION, then WARNING, then **WARP IMMINENT · pull away now or ride it**.
- **Slingshot log.**
  - On a wormhole arrival (`G1`, `wormArrive`), `vsSling` records the origin and destination star ids and positions, the kind of star that threw you (stored on the jump as `wvia`), the distance and the reward in `log.slings`, keeping the newest 40.
  - The galaxy map draws each slingshot as a dashed violet arc with an arrowhead and an origin ring (`vsDrawSlings`). The newest arc is the brightest.
  - The map key has a "wormhole slingshot" entry, and the map title shows the count. Star info adds "reached by slingshot" or "slingshot origin".
  - The journey screen adds a "Wormhole slingshots" row with the longest throw.
- **Bonus anomaly data** (`vsSlingReward`). Each slingshot adds 1 + ⌊distance ÷ 30 ly⌋ common readings (at most 4) to the scans you can sell. The first slingshot out of each star adds 1 rare reading. Throwing yourself from the same star again pays only the common readings. The "Thrown clear" toast now shows the distance and the payout.

**Save compatibility**
- `log.slings` is a new, optional field in the save. Saves without it (all older saves and backups) load with an empty log. The journey validator does not require it.
- On load, `vsSlingsLoad` cleans each entry: non-finite coordinates, bad ids and non-object entries are dropped, `via` and the reward fields are clamped, and only the last 40 are kept. A damaged log can therefore never make a save fail to load.

**Why**
The wormhole throw came as a surprise teleport, and the old CAUTION/WARNING toast was easy to miss. Now it is easy to see coming, it leaves a record, and taking the risk pays off.

### Real mechanical stats for ship classes

**What changed**
- A new table, `VS_SHIP_STATS`, gives the five ships distinct baseline modifiers:

  | Ship | Role | Thrust | Hold | Heat taken | Jump range |
  |---|---|---|---|---|---|
  | Kestrel | Balanced | ×1.00 | ×1.00 | ×1.00 | ×1.00 |
  | Mule | Hauler | ×0.85 | ×1.50 | ×0.90 | ×0.95 |
  | Lantern | Sun-diver | ×0.95 | ×0.875 | ×0.75 | ×1.00 |
  | Moth | Racer | ×1.20 | ×0.75 | ×1.15 | ×1.05 |
  | Dawn | Pathfinder (after reaching Earth) | ×1.10 | ×1.00 | ×0.85 | ×1.15 |

- The modifiers sit on top of the existing upgrade tables (`y0`), at the same points the upgrades are read:
  - **Thrust:** the engine factor in the flight step (`z1`), so acceleration, strafing and top speed all scale.
  - **Heat:** the shield factor in the corona heat step (`_1`).
  - **Jump range:** `Q0`, which already drives jump checks, fuel cost, the galaxy map's range ring and the jump readout.
  - **Hold:** `J0` (rounded to whole units, at least 1), which already drives buying, mining, the station screen and the HUD.
- The current class (`vsShipClass`) follows the ship chosen in settings. It is set when the ship picker is built or changed and on every frame, next to the existing `setShip` call.
- **UI:** each ship button shows its role under its name and has a tooltip with its modifiers. A line under the picker describes the selected ship. The journey screen (`Q`) adds a "Ship: Name (Role)" row, and its jump range and hold rows now show the real figures, class bonus included.

**Save compatibility**
- The save format is unchanged. The ship index stays in settings, with the existing 0–3 clamp (0–4 once the game is won).
- The journey validator now accepts cargo up to the largest hold any class can have (base hold × 1.5). A Mule's full hold can therefore never make a save fail to load. Every save that loaded before still loads.
- Switching to a ship with a smaller hold keeps all the cargo you carry. You just can't load more until there is room.

**Why**
The ship picker was purely cosmetic. Now the choice is a real trade-off between hauling, sun-diving, speed and reach.

### Save export & import (backup / restore)

**What changed**
- The title screen and the pause menu (Esc) now have a **BACKUP** row with two buttons:
  - **Export save**: downloads `voidstruck-backup-YYYY-MM-DD.json`. It holds the raw `voidstruck.play.save.v1` journey and the `voidstruck.play.settings.v1` settings. From the pause menu, the current journey and settings are written to storage first, so the backup is up to date.
  - **Import save**: pick a backup `.json` file to restore it. On success the game shows "Backup restored. Reloading…" and reloads with the restored journey.
- The save store (`Ph`) has two new methods, `exportBackup()` and `importBackup(text)`.

**Safety**
- The journey is checked with the game's own save validator (`Rh`), the same one used on every load. A journey that fails the check is rejected, and nothing is written.
- Settings go through the existing field-by-field settings validator (`loadSettings`), so out-of-range or unknown values are clamped or dropped exactly as they are on load.
- Invalid JSON, files that are not Voidstruck backups, empty backups and files over 4 MB are refused with a clear message, and the current save is left untouched.
- A backup that holds only settings, or only a journey, restores just that part.
- After a successful import, saving is locked until the page reloads. This stops the `pagehide`/`visibilitychange` autosave from overwriting the restored journey with the one in memory.

**Why**
Progress lived only in browser `localStorage`. Clearing site data, switching browsers or moving to another computer used to wipe the whole journey.

### Async render-pipeline compilation & shader errors on screen

**What changed**
- All 24 render pipelines (7 surface/3D pipelines in `Kd`, 17 space/post/sprite pipelines in `ih`) now use `device.createRenderPipelineAsync` instead of the blocking `createRenderPipeline`.
- Pipelines with no dependencies on each other are compiled together with `Promise.all`: the 8 space pipelines plus the whole 3D surface set, then shapes/warp/composite, bright/blur, and shipBake/halve. The renderer factories `ih` and `Kd` are now `async`, and startup awaits them.
- A new helper, `vsPipe(device, descriptor, modules)`, wraps each compile. If a pipeline fails, it collects the shader's `getCompilationInfo()` error lines and throws a user-facing error. That error goes through the game's normal startup error path (`zr`) into the full-screen `#err` panel, for example *"Voidstruck could not build its graphics (descent): … · descent:123: …"*. The existing `console.error` shader logging is kept.

**Why**
Synchronous pipeline creation blocks the main thread while the driver compiles large WGSL shaders, which hurts startup. A broken shader or pipeline used to show only in the developer console and left a black canvas. Now the player sees what went wrong.

### Adaptive render quality during planetary descent

**What changed**
- A new descent quality governor, `vsDescentGov`, takes over the render-scale ladder (`gpu.quality` 2 → 1 → 0, which is a resolution scale of `1.0` → `0.8` → `0.62`) whenever the ship is descending to, or walking on, a surface (`game.descent`).
- It keeps an exponential moving average of frame time (α = 0.1) and uses hysteresis:
  - **Step down** one level when the average stays above **24 ms** (below about 42 fps) for 1.5 s.
  - **Step back up** one level when the average stays below **18.5 ms** for 6 s, but never above the level you had before the descent began.
  - After every change there is a 2 s cooldown with the average reset, so the scale cannot flicker.
  - If a step up has to be undone within 8 s, step-ups are locked for the rest of that descent.
- When you return to space, the pre-descent quality is restored exactly. The original one-way space governor (`kh`) then resumes as before; it no longer runs during descent.
- The level that worked for the last descent is remembered, so the next descent starts there and does not stutter while it finds its level again.
- There is no manual quality option in the game, so the baseline the governor respects is whatever level the game was already using.

**Why**
The full-resolution descent raymarch (up to 128 march steps, 7 bisection steps, a 16-step shadow march and cloud fbm) is the heaviest pass in the game. On integrated GPUs the old governor needed about 6 s of bad frames before it reacted, and it could only ever go down.

### Early terrain heightfield readback

**What changed**
- The CPU copy of a world's heightfield (a `1024×512×8 B` ≈ 4 MB `copyTextureToBuffer` + `mapAsync` readback that collision and landing use) now starts **while you approach a planet or moon**. It begins as soon as the ship is in surface-entry range (`near.touch` / `near.moonOf`, the same test the descent trigger `O1` uses, and only for bodies with a surface). It no longer waits for the `descend` event.
- Readbacks are now **deduplicated and cached per surface layer** (`vsTerrainCache`, an LRU of up to 4 layers). The approach prefetch, the `descend` handler and any repeat descents share one in-flight promise, so the same planet or moon is never read back twice in parallel. Landing again on a world you just left is instant.
- The cache is invalidated whenever a layer is re-baked (`Ff`) and fully cleared when the renderer switches systems (`setSystem`). While the next system is still being pre-baked during a jump charge (`r0` pending), readbacks bypass the cache and prefetching pauses. This means a heightfield can never be paired with the wrong surface texture, and collision stays exactly consistent with what is drawn.
- New renderer methods: `prefetchTerrain(target)` (fire-and-forget) and `vsReadTerrainNow(target)` (the original uncached readback). `readTerrain(target)` keeps its signature and now goes through the cache.

**Why**
The terrain only became available a few frames into the descent. Until it arrived, ground height fell back to a flat default, and the 4 MB GPU→CPU map plus the conversion of about 1M floats landed right at the start of the descent.
