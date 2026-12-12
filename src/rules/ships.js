/**
 * Voidstruck module: next/src/rules/ships
 * Part: ships (outer scope, top of the script)
 * Tier 2 mechanical ship-class stats (thrust, hold, heat, jump range).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
var vsShipClass=0;const VS_SHIP_STATS=Object.freeze([{name:"Kestrel",role:"Balanced",thrust:1,hold:1,heat:1,range:1,why:"An even all-rounder: no strengths, no weaknesses."},{name:"Mule",role:"Hauler",thrust:.85,hold:1.5,heat:.9,range:.95,why:"A deep hold and a thick hull, but slow to push and a little short on jump range."},{name:"Lantern",role:"Sun-diver",thrust:.95,hold:.875,heat:.75,range:1,why:"Heavy heat shielding for refuelling deep in a corona, at the cost of hold space."},{name:"Moth",role:"Racer",thrust:1.2,hold:.75,heat:1.15,range:1.05,why:"Light and quick with a slightly longer jump, but a small hold and thin heat shielding."},{name:"Dawn",role:"Pathfinder",thrust:1.1,hold:1,heat:.85,range:1.15,why:"The reward for reaching Earth: the longest jump and good shielding."}]),VS_HOLD_MAX=Math.max(...VS_SHIP_STATS.map(e=>e.hold));function vsShip(){return VS_SHIP_STATS[vsShipClass]||VS_SHIP_STATS[0]}function vsSetShip(e){vsShipClass=Number.isInteger(e)&&e>=0&&e<VS_SHIP_STATS.length?e:0}function vsPct(e){const t=Math.round((e-1)*1000)/10;return t===0?"±0%":(t>0?"+":"−")+Math.abs(t)+"%"}function vsShipLine(e){const t=VS_SHIP_STATS[e]||VS_SHIP_STATS[0];return"Thrust "+vsPct(t.thrust)+" · Hold "+vsPct(t.hold)+" · Heat taken "+vsPct(t.heat)+" · Jump range "+vsPct(t.range)}function vsShipNote(e,t){const n=e.querySelector(".vsshipnote");if(!n)return;const o=VS_SHIP_STATS[t]||VS_SHIP_STATS[0];n.textContent=o.name+" · "+o.role+": "+vsShipLine(t)+". "+o.why}