# Voidstruck development checklist

Work locally on the playable build in `src/` and `play/`. Keep the single-file offline build, procedural art and audio, deterministic galaxies, existing saves and mod hooks. Keep `original/` frozen.

## 1. Presentation

- [x] Open on a cinematic menu with a live rotating planet, drifting ship, layered stars, a left-aligned wordmark and music after interaction.
- [x] Offer Continue when a journey exists, New Journey, Ship Hangar, Settings and Credits. Preserve save warnings and replacement confirmation.
- [x] Give new journeys a dedicated ship, mode, guide and seed screen. Keep seed copy/random and backup import/export accessible.
- [x] Show the selected ship at large scale with comparable class statistics and the Dawn unlock.
- [x] Add animated engine previews and directional hull lighting in the hangar.
- [x] Honor text size at 1366×768, 1920×1080 and 2560×1440. Reflow and scroll menus, including pause, and check high contrast and keyboard access.
- [x] Simplify flight telemetry. Place location top left, objective top center, target top right, resources bottom left, actions bottom center and navigation bottom right. Reserve the center for flight and hazards.
- [x] Coordinate tips, music, messages and alerts to avoid competing with the ship or the horizon. Use compact icons and tabular numbers.
- [x] Use charcoal, midnight blue and warm white, with cyan navigation, amber attention, red hazards and violet anomalies. Pair colors with words or shapes.
- [x] Add a cinematic HUD toggle and photo mode.

## 2. Lighting and performance

- [x] Replace the reversing HDR highlight curve and check the brightness ramp.
- [x] Compare colored highlights, sunsets, stars and jump flashes in-game with fixed camera positions.
- [x] Tune multiscale bloom, exposure adaptation near stars, local star color grading, dark detail and vignette.
- [x] Add gradient dithering and optional anti-aliasing. Check temporal stability in motion.
- [ ] Profile integrated and discrete GPUs in orbit, on approach, at ground level and in cities. Measure frame time, memory, startup and quality transitions.
- [x] Offer Auto plus Low, Medium, High and Ultra presets. Benchmark 62%, 80%, 100% and native rendering. Tune bloom, scattering, vegetation, shadows, clouds, lensing, reflections and particles per tier.

## 3. Space and exceptional encounters

- [x] Layer distant stars, clusters, galaxies, sparse diffraction spikes, dust lanes and region-specific nebulae with stretches of dark sky.
- [x] Refine cruise trails and velocity particles, keeping brightness stable as motion begins.
- [x] Light ships from their local stars. Add navigation lights, engine spill, reactive exhaust, maneuvering jets, hull damage and heat tint. Give each class a distinct exhaust signature.
- [x] Lens background stars, nebulae and distant planets around black holes while preserving foreground silhouettes.
- [x] Refine the photon ring and far disk, plasma filaments, rotating hot knots, temperature gradients and asymmetric brightness.
- [x] Stage slingshots with progressive distortion, vibration, instrument interference, a tunnel, arrival flash and stabilization. Respect reduced motion.

## 4. Planets and terrain

- [x] Add atmosphere-dependent scattering, thin rims, warm terminators and smoother nightside falloff.
- [x] Layer moving clouds, polar weather, vortices, storms, lightning and cloud shadows.
- [x] Improve ocean reflections, shelves, coast foam, deep water, shallows and ice boundaries.
- [x] Distinguish nightsides with Earth settlements, lava fissures, luminous crystal and living biomes, toxic and gas giant storms, and ice auroras.
- [x] Generate ridged mountains, valleys, erosion, craters, canyons, dunes, strata, outcrops, arches and calderas. Verify orbit, terrain, collisions, placement and landing agree.
- [x] Blend materials by height, slope, moisture, temperature, latitude and geology. Improve contact shadows and distant silhouettes.
- [x] Tune terrain saturation. Try moss and slate for temperate worlds, deep teal and indigo for jungles, sandstone and rose for deserts, steel blue and white for ice, charcoal and orange for lava, olive and sulfur for toxic terrain, obsidian and amethyst for crystals.

## 5. Living worlds and cities

- [x] Cluster vegetation around water and clearings. Add understory, fallen growth, wind, seasons, pollen, spores and nighttime luminescence.
- [x] Add grazing, herds, drinking, nocturnal behavior, varied movement, landing reactions and footprints.
- [x] Coordinate weather, moving shadows, vegetation, wildlife and ambient sound.
- [x] Ground buildings with foundations, retaining walls and graded sites. Connect districts with roads, highways, bridges, ports and coastal infrastructure.
- [x] Add housing, parks, industry, antennas, roof details and spaceports. Animate vehicle lights, beacons and airborne traffic.
- [x] Differentiate district lighting with warm homes, bright downtown towers, industrial amber, commercial signage and softer old town windows.
- [x] Reflect each Earth outcome in roads, vegetation, infrastructure, traffic, spaceports and city activity.

## 6. Navigation and story

- [x] Improve galaxy map label collisions, zoom transitions, region names, dust, visited markers and station, hazard and objective filters.
- [x] Add a system inspector with planet previews and a multi-jump route preview showing fuel, stops, hazards and elapsed Earth years.
- [x] Give Journey a view of Earth, Earth and ship clocks, route history, message timeline, discovery records, planet collection and a rotating ship with upgrades.
- [x] Revisit early pacing. Compare the first shard request after 17–18 stock jumps on sampled routes with upgraded routes. Show time passing in communications and Earth imagery.

## Engineering and reliability

- [x] Prevent a partial backup restore if the settings write fails. Verify recovery with simulated storage failures.
- [x] Persist first-time slingshot rewards independently of the 40-entry map history. Migrate old saves and test revisits.
- [x] Progressively format sources, name functions and variables, document rendering uniforms, clarify dependencies and move compression to build time. Keep shader sources readable.
- [x] Add regression coverage for save compatibility, seeded generation, progression, rendering and journey completion.
- [x] Refresh stale build sizes and controls in player-facing documentation as menus evolve.
- [ ] For each milestone, rebuild, run `node scripts/build.mjs --check` and `node scripts/verify.mjs`, and smoke-test Chrome/WebGPU. Review intentional shader changes before updating the lock.
