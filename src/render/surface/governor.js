/**
 * Voidstruck module: next/src/render/surface
 * Part: governor (inner scope, inside the game closure)
 * Descent raymarch + 3D surface/city renderer (Kd), procedural surface meshes, city districts, terrain heightfield readback and the adaptive descent quality governor.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function vsDescentGov(e){let t=!1,n=2,o=2,s=0,a=0,r=0,c=!1,i=-1e9,l=0;return{frame(f,d){if(t||(t=!0,n=e.quality,e.quality=Math.min(n,o),s=0,a=0,r=1500,c=!1),!d||!(f>0)||f>=250)return;if(l+=f,s=s?s+(f-s)*.1:f,r>0){r-=f;return}s>vsDgSlow?a=a>0?a+f:f:s<vsDgFast?a=a<0?a-f:-f:a=0,a>=1500&&e.quality>0?(l-i<8e3&&(c=!0),e.quality--,o=e.quality,a=0,s=0,r=2e3):a<=-6e3&&!c&&e.quality<n&&(e.quality++,o=e.quality,i=l,a=0,s=0,r=2e3)},leave(){t&&(t=!1,e.quality=n,s=0,a=0)}}}var vsDgSlow=24,vsDgFast=18.5;function kh(){let e=0,t=0,n=0,o=0;return{frame(s,a){return!a||!(s>0)||s>=250||(e+=s,t++,s>gh&&n++,e<wh)||(o=n*2>t?o+1:0,e=0,t=0,n=0,o<Mh)?!1:(o=0,!0)}}}