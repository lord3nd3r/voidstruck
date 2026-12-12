/**
 * Voidstruck module: next/src/core/runtime
 * Part: runtime (inner scope, inside the game closure)
 * esbuild-style lazy module registry (l0) that the gen/* and rules/* modules register through.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
var t1=Object.getOwnPropertyNames,l0=(e,t,n)=>function(){if(n)throw n[0];try{return e&&(t=(0,e[t1(e)[0]])(e=0)),t}catch(s){throw n=[s],s}};