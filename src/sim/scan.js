/**
 * Voidstruck module: next/src/sim/scan
 * Part: scan (inner scope, inside the game closure)
 * Planet scanning and logbook totals.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Jt(),Mt(),Ht();var uc=150,pc=Math.round(kl/Ze),Ka={x:0,y:0};function Xa(e){const{ship:t,system:n,tick:o,log:s}=e;let a=null,r=Ml;for(let c=0;c<n.planets.length;c++){const i=n.planets[c];if(s.scanned[i.id])continue;Ot(i,o,Ka);const l=Math.hypot(t.x-Ka.x,t.y-Ka.y)-i.radius;l<r&&(r=l,a=i)}return a}function F1(e,t){const n=e.scan,o=e.events,s=t.scan?Xa(e):null,a=s?s.id:t.scan&&Rl(e,uc)?"hole":null;if(a!==n.planetId){if(n.planetId!==null&&(n.planetId=null,n.t=0,o.push("scanAbort")),!a)return;n.planetId=a,n.t=0,o.push("scanStart")}if(a&&++n.t>=pc){if(n.planetId=null,n.t=0,!s){m1(e);return}e.log.scanned[s.id]=1,$s(e.system,s)&&!e.story.taken[s.id]&&(e.story.found[s.id]=1),o.push("scanDone"),s.rare?(e.data.rare++,e.log.rareFinds=(e.log.rareFinds||0)+1,o.push("rareFind")):e.data.common++}}function q1(e){return e.scan.planetId===null?0:e.scan.t/pc}function Ja(e){const t=e.log;return{systems:Object.keys(t.visited).length,planets:Object.keys(t.scanned).length,rare:t.rareFinds||0,jumps:t.jumps||0,years:Xn(e)}}