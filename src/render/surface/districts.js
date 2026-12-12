/**
 * Voidstruck module: next/src/render/surface
 * Part: districts (outer scope, top of the script)
 * Descent raymarch + 3D surface/city renderer (Kd), procedural surface meshes, city districts, terrain heightfield readback and the adaptive descent quality governor.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
const VS_DISTRICTS=Object.freeze([{name:"core",shapes:[3,0,4],dv:1,big:1.06},{name:"residential",shapes:[1,2,1],dv:-1,big:.92},{name:"commercial",shapes:[4,0,4],dv:0,big:1.04},{name:"old town",shapes:[0,1,2],dv:0,big:1},{name:"spire quarter",shapes:[3,3,1],dv:0,big:.96}]);function vsDistrict(e,t,n){if(Math.hypot(t,n)<2.3)return 0;const o=(Math.atan2(n,t)/6.2831853+1+(e>>>0)%1e3/1e3)%1;return 1+(o*4|0)%4}