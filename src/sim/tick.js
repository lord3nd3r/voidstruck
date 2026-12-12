/**
 * Voidstruck module: next/src/sim/tick
 * Part: tick (inner scope, inside the game closure)
 * Per-tick simulation step (H1 heat/wormhole trigger, V1 tick).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
ms(),Yn(),vs(),Ht(),It(),m0();var xo=.5,mc=[2,3];function yc(e){for(const t of e.system.stars)if((t.type==="blackHole"||t.type==="neutron")&&Math.hypot(e.ship.x-t.x,e.ship.y-t.y)<t.coronaRadius)return t;return null}function N1(e,t){const n=e[$w],o=Q0(e),s=c=>Math.hypot(c.x-n.x,c.y-n.y),a=O0(e.seed,n.x,n.y,o*mc[1]).filter(c=>c.id!==n.id&&c.id!=="sol"&&c.scoopable),r=a.filter(c=>s(c)>=o*mc[0]);return r.length?r[t%r.length]:a.sort((c,i)=>s(i)-s(c))[0]||null}function H1(e){const{near:t,ship:n,jump:o,events:s}=e,a=e.story.opening||o.phase==="transit"?null:yc(e),r=a?1:0;if(r!==(t.worm|0)&&(t.worm=r,s.push(r?"wormWarn":"wormClear")),vsWormNear(t,r,n.heat,xo,s),!r||n.heat<xo)return!1;const c=N1(e,bt(e.seed,e.tick,14975)>>>0);return c?(t.worm=0,n.cruiseOn=!1,n.cruise=0,o.target=c,o.targetId=c.id,o.phase="transit",o.t=0,o.worm=1,o.wvia=a.type,t.wormHot=0,e.mode="transit",s.push("jumpGo","wormhole"),!0):!1}function V1(e,t){if(e.tick++,!(e.fate&&x1(e))){if(v1(e),e.mode==="descent"){L1(e,t)&&mo(e);return}if(!G1(e,t)){if(z1(e,t))mo(e);else if(_1(e),H1(e))return;O1(e,t)||R1(e,t)||(d1(e,t)&&mo(e),F1(e,t))}}}