/**
 * Voidstruck module: next/src/gen/names
 * Part: names (inner scope, inside the game closure)
 * Procedural star, planet and station names.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function Nr(e){const t=gt(e),n=t()<.6?2:3;let o="";for(let s=0;s<n;s++)o+=Yo[t()*Yo.length|0]+Uo[t()*Uo.length|0];return o+=Wo[t()*Wo.length|0],o[0].toUpperCase()+o.slice(1)}function s1(e,t){if(t==="sol")return"Sol";const[n,o,s]=t.split(":").map(Number),a=Math.floor(n/V0),r=Math.floor(o/V0),c=(n-a*V0)*V0+(o-r*V0);return Nr(bt(e,a,r,22434))+" "+(s*V0*V0+c+1)}function n1(e,t){return e+" "+String.fromCharCode(98+t)}function o1(e,t){const n=bt(e,t,32353);return Ko[n%Ko.length].replace("%s",Nr(bt(e,t,32354)))}var Yo,Uo,Wo,Ko,V0,Hr=l0({"next/src/gen/names.js"(){m0(),Yo=["v","k","s","t","r","m","n","l","d","z","th","sh","kh","br","tr","vr","h","q","y","g","p","f","dr",""],Uo=["a","e","i","o","u","ae","ia","ou"],Wo=["","","","n","r","s","l","th","x","k"],Ko=["The %s Reach","%s Drift","The %s Veil","%s Expanse","The %s Shoals","%s Deep","The %s Lantern","%s Hollow","The %s Verge","%s Tide"],V0=8}});