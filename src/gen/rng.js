/**
 * Voidstruck module: next/src/gen/rng
 * Part: rng (inner scope, inside the game closure)
 * Deterministic hashing and mulberry-style RNG.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function bt(e,t,n=0,o=0){let s=(e|0)^2654435769;return s=Math.imul(s^(t|0),2246822507),s^=s>>>15,s=Math.imul(s^(n|0),3266489909),s^=s>>>13,s=Math.imul(s^(o|0),668265263),s^=s>>>16,s=Math.imul(s,374761393),s^=s>>>15,s>>>0}function gt(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var m0=l0({"next/src/gen/rng.js"(){}});