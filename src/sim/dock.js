/**
 * Voidstruck module: next/src/sim/dock
 * Part: dock (inner scope, inside the game closure)
 * Station approach and docking.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Mt(),It(),qs();function mo(e){const t=e.ship,n=e.log.lastStation;if(e.events.push("destroyed"),e.hardcore){e.over=!0;return}for(const s of e.cargo)s.n=0;e.credits-=Math.floor(e.credits*fl),n&&n!==e[$w].id&&(Fs(e,jt(e.seed,n)),e.arrival.fuel=Math.max(t.fuel,.25));const o=n?e.system.station:null;o&&(e.arrival.x=o.x-34,e.arrival.y=o.y),e.raiders.length=0,e.shots.length=0,t.x=e.arrival.x,t.y=e.arrival.y,t.vx=0,t.vy=0,t.cruise=0,t.cruiseOn=!1,t.fuel=e.arrival.fuel,t.heat=0,t.hull=1,t.assist=!0,e.near.scoop=0,e.near.scooping=!1,e.near.burnTicks=0}function _1(e){const{ship:t,system:n,near:o,events:s}=e;let a=0,r=0,c=0,i=!1;const l=t.up,f=y0.shield[l[2]]*vsShip().heat,d=y0.scoop[l[3]];for(let p=0;p<n.stars.length;p++){const u=n.stars[p],m=Math.hypot(t.x-u.x,t.y-u.y);if(m>=u.coronaRadius)continue;const b=Math.min(1,1-(m-u.radius)/(u.coronaRadius-u.radius)),v=Vi[u.type];a+=ji*v.heat*b*b*f,v.fuel>0&&(r+=zi*v.fuel*(_i+b)*d,i=!0),b>c&&(c=b)}i!==o.scooping&&(o.scooping=i,s.push(i?"scoopOn":"scoopOff")),o.scoop=c,r>0&&(t.fuel=Math.min(1,t.fuel+r*Ze));const h=t.heat;t.heat=Math.min(oa,Math.max(0,h+(a-Bi*h-(a>0?0:Gi))*Ze)),h<aa&&t.heat>=aa&&s.push("heatWarn"),h<1&&t.heat>=1&&s.push("overheat"),t.heat>=1?(t.hull-=Fi*y0.hull[l[5]]*Ze,o.burnTicks++%Hi===0&&s.push("hullHit"),t.hull<=0&&mo(e)):(o.burnTicks=0,t.heat<Ni&&t.hull<1&&(t.hull=Math.min(1,t.hull+qi*Ze)))}