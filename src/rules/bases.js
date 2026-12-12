/**
 * Voidstruck module: next/src/rules/bases
 * Part: bases (outer scope, top of the script)
 * Tier 2 biome-tied base payouts (goods-based cr/jump rates, legacy re-rating).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
const VS_BASE_GOODS=Object.freeze(["Water","Food","Ore","Gas","Chemicals","Crystal"]),VS_BASE_RATE=Object.freeze([28,34,40,48,58,92]),VS_BASE_DEFAULT=2;function vsBaseRate(e){const t=Array.isArray(e)?e[3]:e;return Number.isInteger(t)&&t>=0&&t<VS_BASE_RATE.length?VS_BASE_RATE[t]:VS_BASE_RATE[VS_BASE_DEFAULT]}function vsBaseGood(e){const t=Array.isArray(e)?e[3]:e;return Number.isInteger(t)&&t>=0&&t<VS_BASE_GOODS.length?VS_BASE_GOODS[t]:VS_BASE_GOODS[VS_BASE_DEFAULT]}function vsBasePay(e,t){let n=0,o=0;for(const s of Object.keys(e||{})){if(o++>=t)break;n+=vsBaseRate(e[s])}return n}function vsBaseMix(e,t){return Object.keys(e||{}).slice(0,t).map(n=>vsBaseGood(e[n])+" "+vsBaseRate(e[n])).join(" · ")}function vsBaseGoodOf(e,t,n,o){if(Number.isInteger(t)&&t>=0&&t<VS_BASE_RATE.length)return t;try{const s=/^(.+)\/(\d+)(\/m\d+)?$/.exec(e);if(!s||s[3])return VS_BASE_DEFAULT;const a=n(s[1]).planets[+s[2]];return a?o(a.type):VS_BASE_DEFAULT}catch{return VS_BASE_DEFAULT}}