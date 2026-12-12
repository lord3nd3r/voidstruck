/**
 * Voidstruck module: next/src/core/loop
 * Part: loop (inner scope, inside the game closure)
 * Fixed-timestep accumulator for the main loop.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Mt();var bh=5,Go={steps:0,acc:0,alpha:0};function xh(e,t){t>0||(t=0),e+=t;let n=0;for(;e>=Ze&&n<bh;)e-=Ze,n++;return e<Ze||(e=0),Go.steps=n,Go.acc=e,Go.alpha=e/Ze,Go}var wh=2e3,gh=22,Mh=3;